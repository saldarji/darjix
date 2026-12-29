#!/usr/bin/env python3
"""
Ingest and normalize City of Quincy MSRB EMMA bond & note issue captures
along with Official Statement PDFs and City Debt Overview disclosures from
quincy-finances-src/data/raw/ into:
  1. quincy-finances-src/data/quincy_emma_compendium.json
  2. quincy-finances-src/data/quincy_emma_issues.csv
  3. quincy-finances-src/src/data/quincyEmmaData.ts

Usage:
  .venv/bin/python3.14 quincy-finances-src/scripts/ingest_quincy_emma.py
"""

from __future__ import annotations

import csv
import json
import logging
import re
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

logging.getLogger("pypdf").setLevel(logging.ERROR)

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "data" / "raw"
OUT_JSON = BASE_DIR / "data" / "quincy_emma_compendium.json"
OUT_CSV = BASE_DIR / "data" / "quincy_emma_issues.csv"
OUT_TS = BASE_DIR / "src" / "data" / "quincyEmmaData.ts"

ISSUER_ID = "E5C52B375BFD42B94F4682406FBF4A9F"
ISSUER_NAME = "City of Quincy, Massachusetts"
EMMA_ISSUER_URL = f"https://emma.msrb.org/IssuerHomePage/Issuer?id={ISSUER_ID}&type=G"

# The note covers specify 5% coupons and 30/360 terms. Round the aggregate to dollars.
NOTE_INTEREST = round((361_780_739 * 380 + 200_222_182 * 374) * 0.05 / 360)

# Official Direct Debt Summary from Sept 10, 2026 Official Statement (Page 44 & Page 46)
OFFICIAL_DEBT_SUMMARY = {
    "source_document": "Official Statement Dated September 10, 2026 ($200,222,182 GO BANs, Issue P3408283)",
    "source_pdf_url": "https://emma.msrb.org/P31466302-P31137596-P31551109.pdf",
    "as_of_date": "2026-09-28",
    "bonded_debt_as_of_date": "2026-06-30",
    "long_term_bonds_principal": 984_303_173,
    "long_term_bonds_interest": 296_448_234,
    "long_term_bonds_total_debt_service": 1_280_751_407,
    "short_term_bans_principal": 562_002_921,
    "short_term_bans_dif": 326_500_000,
    "short_term_bans_non_dif": 235_502_921,
    "short_term_bans_est_interest": NOTE_INTEREST,
    "total_direct_debt_principal": 1_546_306_094,
    "authorized_unissued_total": 691_500_000,
    "may_2025_reported_bans_principal": 230_896_416,  # Last City-published FY26 Debt Overview (5/12/2025)
    "long_term_breakdown": {
        "pension_pob": 432_900_000,
        "general_non_dif": 323_462_200,
        "school": 82_114_379,
        "water": 40_270_000,
        "cpa": 29_927_800,
        "general_dif": 29_037_000,
        "mcwt": 27_918_280,
        "mwra": 14_638_514,
        "other_sewer": 4_035_000,
    },
    "other_liabilities": {
        "net_opeb_liability_fy25": 664_837_708,  # $649.8M City + $15.04M Quincy College (OS pp. 52-53)
        "unfunded_pension_uaal_2025_proj": 82_100_000,  # Projected 7/1/2025 UAAL despite 2021 POB (OS p. 50)
        "fy25_certified_free_cash": 2_055_909,
        "fy26_stabilization_fund": 10_543_751,
    },
}
OFFICIAL_DEBT_SUMMARY["total_direct_debt_with_interest"] = (
    OFFICIAL_DEBT_SUMMARY["long_term_bonds_total_debt_service"]
    + OFFICIAL_DEBT_SUMMARY["short_term_bans_principal"]
    + OFFICIAL_DEBT_SUMMARY["short_term_bans_est_interest"]
)

# Secondary insured sub-CUSIPs mapped to their primary parent EMMA Issue ID
SECONDARY_SUB_CUSIPS: dict[str, tuple[str, str]] = {
    "B7CAC36745207387182C22D5BC3FF8C5": (
        "P2410976",
        "Secondary-market insured sub-CUSIP of the Oct 19, 2021 Municipal Purpose Loan (P2410976). Principal is included in P2410976 to avoid double-counting.",
    ),
    "B08FAA9F4AB3719D651C4056D724B48F": (
        "P2407859",
        "Secondary-market insured sub-CUSIP of the June 10, 2021 Municipal Purpose Loan (P2407859). Principal is included in P2407859 to avoid double-counting.",
    ),
    "960D2E312A644409E0874A6BBF1609C5": (
        "ER395682",
        "Secondary-market insured sub-CUSIP of the Dec 12, 2019 Municipal Purpose Loan (ER395682). Principal is included in ER395682 to avoid double-counting.",
    ),
}

# Historical series confirmed refunded/retired per FY26 Debt Overview & Sept 2026 OS (p. 47)
REFUNDED_SERIES: dict[str, dict[str, Any]] = {
    "EA348360": {
        "refunded_by": "P2429998",
        "note": "Current refunded on June 6, 2024 by Series 2024A Bonds ($5,548,500 middle school refunding tranches). $0 remaining on original series.",
    },
    "EP355107": {
        "refunded_by": "P2414315",
        "note": "Current refunded on March 15, 2022 by Series 2022A Bonds ($11,200,000 school refunding). Per Sept 2026 Official Statement p. 47, Quincy has $0 State Qualified debt outstanding.",
    },
    "ER347564": {
        "refunded_by": "P2410976",
        "note": "Current refunded on October 19, 2021 ($5,425,000 school refunding). Per Sept 2026 Official Statement p. 47, Quincy has $0 State Qualified debt outstanding.",
    },
    "ER340600": {
        "refunded_by": "P1404226",
        "note": "Current refunded on September 24, 2020 ($9,290,000 High School + $515,000 Remodeling). Per Sept 2026 Official Statement p. 47, Quincy has $0 State Qualified debt outstanding.",
    },
    "MS140456": {
        "refunded_by": "2015 Refunding Bonds",
        "note": "Advance refunded on March 12, 2015 (Drainage, Sewer & Remodeling refunding). $0 remaining on original 2008 series.",
    },
}

# Exact 2025-2026 Official Statement issue data extracted from uploaded EMMA PDFs
POST_FY24_OS_ISSUES: dict[str, dict[str, Any]] = {
    "P3408283": {
        "par_amount": 200_222_182,
        "outstanding_amount": 200_222_182,
        "amount_basis": "Official Statement (9/28/2026)",
        "coupon_range": "5.00% (3.20% yield)",
        "official_statement_pdf_url": "https://emma.msrb.org/P31466302-P31137596-P31551109.pdf",
        "notes": "Includes $170,222,182 BAN rollover + $30,000,000 new money ($103.55M Quincy Center DIF IV/V + $96.67M Non-DIF including $40M Squantum School and $32.13M Public Safety HQ). CUSIP 7485082Q0.",
        "projects": [
            {"purpose": "DIF V (Quincy Center Redevelopment, Ch. 40Q)", "amount": 100_000_000, "category": "DIF"},
            {"purpose": "Squantum Elementary School Design & Construction (MSBA)", "amount": 40_000_000, "category": "Schools"},
            {"purpose": "Public Safety Headquarters", "amount": 32_130_000, "category": "Public Safety"},
            {"purpose": "Multi-year Neighborhood & Main Roadways and Sidewalk Repair", "amount": 13_290_371, "category": "Horizontal Infrastructure"},
            {"purpose": "DIF IV (Quincy Center Redevelopment, Ch. 40Q)", "amount": 3_551_811, "category": "DIF"},
            {"purpose": "Capital Improvement Plan (CIP VI)", "amount": 3_000_000, "category": "Multipurpose Capital"},
            {"purpose": "Citywide Building Remodeling / Asbestos Abatement & City Hall Elevator", "amount": 2_200_000, "category": "Public Buildings"},
            {"purpose": "Fire Department Vehicles & Equipment (2 Fire Engines)", "amount": 2_000_000, "category": "Public Safety"},
            {"purpose": "Police Department Vehicles & Equipment", "amount": 800_000, "category": "Public Safety"},
            {"purpose": "Playground & Open Space Equipment", "amount": 750_000, "category": "Parks"},
            {"purpose": "Education Department Vehicles (4 School Buses)", "amount": 750_000, "category": "Schools"},
            {"purpose": "Crane Public Library Remodeling", "amount": 500_000, "category": "Public Buildings"},
            {"purpose": "Heavy Equipment", "amount": 500_000, "category": "Horizontal Infrastructure"},
            {"purpose": "Lincoln-Hancock Elementary Elevator", "amount": 400_000, "category": "Schools"},
            {"purpose": "Recreation Vehicles & Utility Equipment", "amount": 200_000, "category": "Parks"},
            {"purpose": "Light Equipment & Groundskeeping Tools", "amount": 150_000, "category": "Parks"},
        ],
    },
    "P2446117": {
        "par_amount": 361_780_739,
        "outstanding_amount": 361_780_739,
        "amount_basis": "Official Statement (7/23/2026)",
        "coupon_range": "5.00% (2.82% yield)",
        "official_statement_pdf_url": "https://emma.msrb.org/P22065352-P21570220-P22030451.pdf",
        "notes": "Largest single short-term note series: $222,948,189 Quincy Center DIF + $138,832,550 Non-DIF ($41.73M Squantum Elementary School, $30M Public Safety HQ, $20M Sewer, $17M Capital Purchases). CUSIP 7485082P2.",
        "projects": [
            {"purpose": "DIF (Order 2017-73, Ch. 40Q)", "amount": 80_000_000, "category": "DIF"},
            {"purpose": "DIF (Order 2019-040, Ch. 40Q)", "amount": 53_700_000, "category": "DIF"},
            {"purpose": "DIF (Order 2022-059, Ch. 40Q)", "amount": 49_448_189, "category": "DIF"},
            {"purpose": "Squantum Elementary School Design & Construction", "amount": 34_700_000, "category": "Schools"},
            {"purpose": "DIF (Order 2024-038, Ch. 40Q)", "amount": 33_000_000, "category": "DIF"},
            {"purpose": "Public Safety Headquarters", "amount": 30_000_000, "category": "Public Safety"},
            {"purpose": "Sewer Infrastructure, Sewer Vehicle & Washdown Facility", "amount": 20_000_000, "category": "Water/Sewer"},
            {"purpose": "Various Capital Purchases (Order 2024-030)", "amount": 17_000_000, "category": "Multipurpose Capital"},
            {"purpose": "Roadway, Sidewalk, Parking, Traffic & Horizontal Infrastructure", "amount": 7_600_000, "category": "Horizontal Infrastructure"},
            {"purpose": "DIF (Order 2018-185, Ch. 40Q)", "amount": 6_800_000, "category": "DIF"},
            {"purpose": "Squantum Elementary Electrical & Communication Improvements", "amount": 4_500_000, "category": "Schools"},
            {"purpose": "South West Middle School (f.k.a. Sterling Middle School)", "amount": 4_340_360, "category": "Schools"},
            {"purpose": "Various Capital Projects (Order 2024-031)", "amount": 4_000_000, "category": "Multipurpose Capital"},
            {"purpose": "Water Infrastructure Improvements", "amount": 3_500_000, "category": "Water/Sewer"},
            {"purpose": "Fire Department Equipment & Safety Gear", "amount": 2_646_730, "category": "Public Safety"},
            {"purpose": "Montclair School Roof", "amount": 1_998_108, "category": "Schools"},
            {"purpose": "Fire Department Equipment (Order 2024-019)", "amount": 1_820_000, "category": "Public Safety"},
            {"purpose": "Parker School Boiler", "amount": 1_689_995, "category": "Schools"},
            {"purpose": "Wollaston School Roof", "amount": 1_371_892, "category": "Schools"},
            {"purpose": "Squantum Elementary Feasibility Study & Design", "amount": 1_000_000, "category": "Schools"},
            {"purpose": "Beechwood Knoll & Merrymount Schools: Roof, Windows & Doors", "amount": 834_297, "category": "Schools"},
            {"purpose": "Additional Squantum Elementary Design & Construction", "amount": 800_000, "category": "Schools"},
            {"purpose": "Squantum Elementary Feasibility Study (Order 2022-021)", "amount": 727_309, "category": "Schools"},
            {"purpose": "Sewer System Infiltration/Inflow Improvements", "amount": 189_063, "category": "Water/Sewer"},
            {"purpose": "North Quincy High School Roof Replacement", "amount": 114_796, "category": "Schools"},
        ],
    },
    "P1433322": {
        "par_amount": 23_160_000,
        "outstanding_amount": 22_555_000,
        "amount_basis": "Official Statement (net of 7/15/2026 $605k maturity)",
        "coupon_range": "5.00% (2.62%–4.62% yield)",
        "official_statement_pdf_url": "https://emma.msrb.org/P11872150-P11432356-P11877283.pdf",
        "notes": "20-year serial bonds (July 15, 2026–2045) permanently financing $18.28M Main Roadways/Sidewalks, $3.747M DIF, and $1.133M Central Middle School.",
        "projects": [
            {"purpose": "Main Roadways and Sidewalk Repair (Order 2021-031)", "amount": 18_280_000, "category": "Horizontal Infrastructure"},
            {"purpose": "DIF (Order 2005-245, Ch. 40Q)", "amount": 2_747_000, "category": "DIF"},
            {"purpose": "School Construction — Central Middle School (Order 2011-062)", "amount": 1_133_000, "category": "Schools"},
            {"purpose": "DIF (Order 2016-155, Ch. 40Q)", "amount": 1_000_000, "category": "DIF"},
        ],
    },
}

# Historical Official Statement project details for series that only show "(I)" in FY26_Debt_Overview.pdf
HISTORICAL_OS_DETAILS: dict[str, dict[str, Any]] = {
    "EA353194": {
        "official_statement_pdf_url": "https://emma.msrb.org/EA642121-EA502188-EA898495.pdf",
        "purpose": "City Hall & Coddington School Renovations (Order 2012-050)",
        "category": "Public Buildings",
        "notes": (
            "Issued Sept 11, 2014 ($18,000,000 original par; $14,080,000 remaining per FY26 Debt Book). "
            "Authorized 6/21/2012 under Order 2012-050 for City Hall & Coddington School Renovations "
            "(retired $18,000,000 in BANs)."
        ),
    },
    "EP356609": {
        "official_statement_pdf_url": "https://emma.msrb.org/ER620969-ER481499-ER884414.pdf",
        "purpose": "Middle School Land Acquisition (Order 2011-004)",
        "category": "Schools",
        "notes": (
            "Issued Sept 13, 2012 ($7,465,000 original par; $5,265,000 remaining per FY26 Debt Book). "
            "Authorized 2/15/2011 under Order 2011-004 for Middle School Land Acquisition "
            "(retired $9,000,000 in BANs with $7,465,000 bond proceeds and $1,535,000 unspent BAN proceeds)."
        ),
    },
}


def parse_fy26_debt_overview_projects() -> dict[str, list[dict[str, Any]]]:
    """
    Extracts every dated-date project allocation from FY26_Debt_Overview.pdf
    (pages 15, 17, 18, 23, 25, 26-29), verified to sum to $1,004,930,862.06
    (+ $20,779,004.73 MCWT + $19,661,294.04 MWRA = $1,045,371,160.83).
    """
    pdf_path = RAW_DIR / "FY26_Debt_Overview.pdf"
    if not pdf_path.exists():
        raise SystemExit(f"Missing {pdf_path}. Stopping to preserve existing project allocations.")

    from pypdf import PdfReader

    reader = PdfReader(str(pdf_path))
    page_configs = [
        (14, "Schools (MSBA)"),
        (16, "Water Enterprise"),
        (17, "Sewer Enterprise"),
        (22, "Pension Obligation"),
        (24, "Community Preservation (CPA)"),
        (25, "General Debt"),
        (26, "General Debt"),
        (27, "General Debt"),
        (28, "General Debt"),
    ]

    months = "January|February|March|April|May|June|July|August|September|October|November|December"
    pattern = re.compile(rf"({months})\s+(\d{{1,2}})\s+(\d{{4}})\s+([^\$\n]+?)\s+\$?([\d,]+\.\d{{2}})")

    items_by_date: dict[str, list[dict[str, Any]]] = {}
    for page_idx, default_cat in page_configs:
        txt = reader.pages[page_idx].extract_text() or ""
        flat = re.sub(
            r"\n(?!(?:" + months + r")\s+\d{1,2}\s+\d{4}|TOTAL|FY2026|Debt Overview|Issuance|Par Amounts)",
            " ",
            txt,
        )
        for m in pattern.finditer(flat):
            dt_str = f"{m.group(1)} {m.group(2)} {m.group(3)}"
            iso = datetime.strptime(dt_str, "%B %d %Y").date().isoformat()
            purpose = re.sub(r"\s+", " ", m.group(4)).strip(" -")
            amt = round(float(m.group(5).replace(",", "")), 2)
            items_by_date.setdefault(iso, []).append(
                {
                    "purpose": purpose,
                    "amount": amt,
                    "category": default_cat,
                }
            )
    return items_by_date


def parse_mmddyyyy(raw: str) -> str:
    raw = (raw or "").strip()
    if not raw:
        return ""
    for fmt in ("%m/%d/%Y", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(raw, fmt).date().isoformat()
        except ValueError:
            continue
    return raw


def parse_iso_datetime_to_date(raw: str) -> str:
    raw = (raw or "").strip()
    if not raw:
        return ""
    if "T" in raw:
        raw = raw.split("T", 1)[0]
    return parse_mmddyyyy(raw)


def classify_issue(iid: str, description: str) -> tuple[str, str, str]:
    upper = description.upper()

    if iid in SECONDARY_SUB_CUSIPS:
        return ("long-term-go", "Long-Term GO Bond", "Secondary Insured Sub-CUSIP")

    if "BOND ANTICIPATION" in upper or re.search(r"\bBANS?\b", upper):
        return ("short-term-ban", "Short-Term BAN", "Bond Anticipation Notes")

    if "PENSION" in upper:
        return ("pob", "Pension Obligation Bond", "Taxable Pension Bonds")

    if "DISTRICT IMPROVEMENT" in upper or re.search(r"\bDIF\b", upper):
        return ("dif", "District Improvement (DIF)", "Quincy Center / DIF Bonds")

    if "STATE QUALIFIED" in upper and "SCHOOL" in upper:
        return ("long-term-go", "Long-Term GO Bond", "State Qualified School Bonds")

    if "STATE QUALIFIED" in upper:
        return ("long-term-go", "Long-Term GO Bond", "State Qualified Municipal Loan")

    if "SCHOOL" in upper:
        return ("long-term-go", "Long-Term GO Bond", "School Bonds")

    if "PUBLIC SAFETY" in upper:
        return ("long-term-go", "Long-Term GO Bond", "Public Safety Facility Bonds")

    if "ROADWAY" in upper or "SIDEWALK" in upper:
        return ("long-term-go", "Long-Term GO Bond", "Roadway & Sidewalk Bonds")

    if "LAND ACQUISITION" in upper:
        return ("long-term-go", "Long-Term GO Bond", "Land Acquisition Bonds")

    return ("long-term-go", "Long-Term GO Bond", "General Municipal Purpose Bonds")


def clean_description(iid: str, desc: str) -> str:
    cleaned = re.sub(r"\s+", " ", (desc or "").strip())
    if iid in SECONDARY_SUB_CUSIPS:
        parent_id = SECONDARY_SUB_CUSIPS[iid][0]
        return f"MUNICIPAL PURPOSE LOAN — INSURED SUB-CUSIP (PARENT {parent_id})"
    return cleaned


def compute_tenor_years(dated_iso: str, final_iso: str) -> float | None:
    try:
        d0 = date.fromisoformat(dated_iso)
        d1 = date.fromisoformat(final_iso)
        return round((d1 - d0).days / 365.25, 1)
    except ValueError:
        return None


def extract_from_capture_json(path: Path) -> tuple[list[dict[str, Any]], dict[str, str], str]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    captured_at = payload.get("capturedAt") or ""
    raw_rows: list[dict[str, Any]] = []
    dom_links_by_id: dict[str, str] = {}

    for dom_tbl in payload.get("domTables", []):
        for row in dom_tbl.get("rows", []):
            for lnk in row.get("links", []):
                href = lnk.get("href") or ""
                if "/IssueView/Details/" in href:
                    iid = href.rsplit("/IssueView/Details/", 1)[-1].split("?")[0].strip()
                    if iid:
                        dom_links_by_id[iid] = href

    for dt in payload.get("dataTables", []):
        if dt.get("id") == "lvIssues" or any(isinstance(r, dict) and "IID" in r for r in dt.get("rows", [])):
            for r in dt.get("rows", []):
                if isinstance(r, dict) and r.get("IID"):
                    raw_rows.append(r)

    return raw_rows, dom_links_by_id, captured_at


def main() -> int:
    raw_by_id: dict[str, dict[str, Any]] = {}
    dom_links_by_id: dict[str, str] = {}
    latest_captured_at = ""

    for json_file in sorted(RAW_DIR.glob("*.json")):
        rows, links, cap_at = extract_from_capture_json(json_file)
        for r in rows:
            raw_by_id[r["IID"]] = r
        dom_links_by_id.update(links)
        if cap_at > latest_captured_at:
            latest_captured_at = cap_at

    if not raw_by_id:
        raise SystemExit(f"No EMMA issue rows found in {RAW_DIR}")

    overview_projects_by_date = parse_fy26_debt_overview_projects()
    normalized_issues: list[dict[str, Any]] = []

    for iid, r in raw_by_id.items():
        raw_desc = (r.get("IDES") or "").strip()
        series_description = clean_description(iid, raw_desc)
        dated_date = parse_mmddyyyy(r.get("DDT", ""))
        first_maturity = parse_iso_datetime_to_date(r.get("MINMD", ""))
        final_maturity = parse_iso_datetime_to_date(r.get("MAXMD", ""))
        maturity_display = (r.get("MDR") or "").strip()

        dated_year = int(dated_date[:4]) if len(dated_date) >= 4 and dated_date[:4].isdigit() else None
        final_maturity_year = (
            int(final_maturity[:4]) if len(final_maturity) >= 4 and final_maturity[:4].isdigit() else None
        )

        debt_bucket, bucket_label, sub_category = classify_issue(iid, raw_desc)
        upper_desc = raw_desc.upper()
        tax_status = (
            "Taxable (Federal & MA)"
            if ("TAXATION" in upper_desc or "TAXABLE" in upper_desc)
            else "Tax-Exempt"
        )
        state_qualified = "STATE QUALIFIED" in upper_desc
        tenor_years = compute_tenor_years(dated_date, final_maturity)
        emma_issue_url = dom_links_by_id.get(iid) or f"https://emma.msrb.org/IssueView/Details/{iid}"

        par_amount: float | None = None
        outstanding_amount: float | None = None
        amount_basis = ""
        issue_status: str = "active"  # 'active' | 'refunded' | 'sub-cusip'
        parent_issue_id: str | None = None
        pdf_url = ""
        coupon_range = ""
        notes = ""
        projects: list[dict[str, Any]] = []

        if iid in SECONDARY_SUB_CUSIPS:
            issue_status = "sub-cusip"
            parent_issue_id, notes = SECONDARY_SUB_CUSIPS[iid]
            par_amount = None
            outstanding_amount = 0
            amount_basis = f"Included in {parent_issue_id}"
        elif iid in REFUNDED_SERIES:
            issue_status = "refunded"
            outstanding_amount = 0
            amount_basis = "Refunded / $0 Remaining"
            notes = REFUNDED_SERIES[iid]["note"]
        elif iid in POST_FY24_OS_ISSUES:
            os_info = POST_FY24_OS_ISSUES[iid]
            par_amount = os_info["par_amount"]
            outstanding_amount = os_info["outstanding_amount"]
            amount_basis = os_info["amount_basis"]
            coupon_range = os_info["coupon_range"]
            pdf_url = os_info["official_statement_pdf_url"]
            notes = os_info["notes"]
            projects = os_info["projects"]
        elif dated_date in overview_projects_by_date:
            projects = overview_projects_by_date[dated_date]
            fy26_sum = round(sum(p["amount"] for p in projects), 2)

            if iid == "P2412896":
                # 2021 Pension Obligation Bonds: $475M original par, $432.9M remaining as of 6/30/2026 (Sept 2026 OS p. 44)
                par_amount = 475_000_000
                outstanding_amount = 432_900_000
                amount_basis = "Sept 2026 OS (6/30/2026)"
                coupon_range = "0.60%–3.00% Taxable"
                notes = (
                    "Issued Dec 22, 2021 ($475,000,000 original par; $465,285,000 as of 6/30/2024; $432,900,000 principal remaining as of 6/30/2026 per Sept 2026 Official Statement p. 44). Annual P+I debt service is ~$37.17M/yr through FY2040."
                )
            elif iid == "P2429998":
                par_amount = 51_895_000
                outstanding_amount = 49_480_000
                amount_basis = "FY25 Audited Note 7"
                coupon_range = "5.00%"
                notes = "Issued June 6, 2024 ($51,895,000 original par across General, Cemetery, DIF, School refunding, Water & Sewer; $49,480,000 remaining at 6/30/2025 per Audited Note 7)."
            elif iid == "P2428918":
                par_amount = 9_615_000
                outstanding_amount = 8_435_000
                amount_basis = "FY25 Audited Note 7"
                coupon_range = "5.00%"
                notes = "Blockchain-settled Digital Debt Service roadway & sidewalk issue ($9,615,000 original par; $8,435,000 remaining at 6/30/2025 per Audited Note 7)."
            elif iid == "P1424377":
                par_amount = 26_975_000
                outstanding_amount = 26_650_000
                amount_basis = "FY25 Audited Note 7"
                coupon_range = "5.00%"
                notes = "Issued Dec 20, 2023 ($26,975,000 original par; $26,650,000 remaining at 6/30/2025 per Audited Note 7)."
            else:
                par_amount = fy26_sum
                outstanding_amount = fy26_sum
                amount_basis = "Quincy Debt Book (FY26)"
                if iid in HISTORICAL_OS_DETAILS:
                    hist = HISTORICAL_OS_DETAILS[iid]
                    pdf_url = hist["official_statement_pdf_url"]
                    notes = hist["notes"]
                    projects = [
                        {
                            "purpose": hist["purpose"],
                            "amount": fy26_sum,
                            "category": hist["category"],
                        }
                    ]
                else:
                    notes = f"Itemized across {len(projects)} capital authorization(s) in the City of Quincy Debt Overview."

        record: dict[str, Any] = {
            "issue_id": iid,
            "raw_description": raw_desc,
            "series_description": series_description,
            "debt_bucket": debt_bucket,
            "bucket_label": bucket_label,
            "sub_category": sub_category,
            "issue_status": issue_status,
            "parent_issue_id": parent_issue_id,
            "dated_date": dated_date,
            "dated_year": dated_year,
            "first_maturity_date": first_maturity,
            "final_maturity_date": final_maturity,
            "final_maturity_year": final_maturity_year,
            "maturity_range_display": maturity_display,
            "tenor_years": tenor_years,
            "tax_status": tax_status,
            "state_qualified": state_qualified,
            "is_active": issue_status == "active",
            "emma_issue_url": emma_issue_url,
            "official_statement_pdf_url": pdf_url,
            "par_amount": par_amount,
            "outstanding_amount": outstanding_amount,
            "amount_basis": amount_basis,
            "coupon_range": coupon_range,
            "projects": projects,
            "notes": notes,
        }
        normalized_issues.append(record)

    normalized_issues.sort(key=lambda x: (x["dated_date"] or "", x["issue_id"]), reverse=True)

    bucket_counts: dict[str, int] = {}
    bucket_outstanding_totals: dict[str, float] = {}
    for item in normalized_issues:
        b = item["debt_bucket"]
        bucket_counts[b] = bucket_counts.get(b, 0) + 1
        if item["issue_status"] == "active" and item["outstanding_amount"]:
            bucket_outstanding_totals[b] = round(
                bucket_outstanding_totals.get(b, 0.0) + float(item["outstanding_amount"]), 2
            )

    years = [x["dated_year"] for x in normalized_issues if x["dated_year"] is not None]
    maturity_years = [x["final_maturity_year"] for x in normalized_issues if x["final_maturity_year"] is not None]
    tracked_series_outstanding_sum = round(
        sum(float(x["outstanding_amount"]) for x in normalized_issues if x["issue_status"] == "active" and x["outstanding_amount"]),
        2,
    )

    compendium = {
        "metadata": {
            "issuer_id": ISSUER_ID,
            "issuer_name": ISSUER_NAME,
            "emma_issuer_url": EMMA_ISSUER_URL,
            "captured_at": latest_captured_at or datetime.now(timezone.utc).isoformat(),
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total_issues": len(normalized_issues),
            "active_issues": sum(1 for x in normalized_issues if x["issue_status"] == "active"),
            "refunded_issues": sum(1 for x in normalized_issues if x["issue_status"] == "refunded"),
            "sub_cusip_listings": sum(1 for x in normalized_issues if x["issue_status"] == "sub-cusip"),
            "earliest_dated_year": min(years) if years else None,
            "latest_dated_year": max(years) if years else None,
            "furthest_maturity_year": max(maturity_years) if maturity_years else None,
            "bucket_counts": bucket_counts,
            "bucket_outstanding_totals": bucket_outstanding_totals,
            "tracked_emma_series_outstanding_sum": tracked_series_outstanding_sum,
            "official_debt_summary": OFFICIAL_DEBT_SUMMARY,
        },
        "issues": normalized_issues,
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(compendium, indent=2) + "\n", encoding="utf-8")

    csv_fields = [
        "issue_id",
        "series_description",
        "issue_status",
        "debt_bucket",
        "bucket_label",
        "sub_category",
        "dated_date",
        "first_maturity_date",
        "final_maturity_date",
        "maturity_range_display",
        "tenor_years",
        "par_amount",
        "outstanding_amount",
        "amount_basis",
        "coupon_range",
        "tax_status",
        "state_qualified",
        "emma_issue_url",
        "official_statement_pdf_url",
        "notes",
    ]
    with open(OUT_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=csv_fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(normalized_issues)

    ts_content = f"""// AUTO-GENERATED by quincy-finances-src/scripts/ingest_quincy_emma.py — DO NOT EDIT MANUALLY
// Re-run `.venv/bin/python3.14 quincy-finances-src/scripts/ingest_quincy_emma.py` to refresh.

export type EmmaDebtBucket = 'short-term-ban' | 'pob' | 'dif' | 'long-term-go';
export type EmmaIssueStatus = 'active' | 'refunded' | 'sub-cusip';

export interface EmmaProjectAllocation {{
  purpose: string;
  amount: number;
  category: string;
}}

export interface EmmaIssueRecord {{
  issue_id: string;
  raw_description: string;
  series_description: string;
  debt_bucket: EmmaDebtBucket;
  bucket_label: string;
  sub_category: string;
  issue_status: EmmaIssueStatus;
  parent_issue_id: string | null;
  dated_date: string;
  dated_year: number | null;
  first_maturity_date: string;
  final_maturity_date: string;
  final_maturity_year: number | null;
  maturity_range_display: string;
  tenor_years: number | null;
  tax_status: string;
  state_qualified: boolean;
  is_active: boolean;
  emma_issue_url: string;
  official_statement_pdf_url: string;
  par_amount: number | null;
  outstanding_amount: number | null;
  amount_basis: string;
  coupon_range: string;
  projects: EmmaProjectAllocation[];
  notes: string;
}}

export interface OfficialDebtSummary {{
  source_document: string;
  source_pdf_url: string;
  as_of_date: string;
  bonded_debt_as_of_date: string;
  long_term_bonds_principal: number;
  long_term_bonds_interest: number;
  long_term_bonds_total_debt_service: number;
  short_term_bans_principal: number;
  short_term_bans_dif: number;
  short_term_bans_non_dif: number;
  short_term_bans_est_interest: number;
  total_direct_debt_principal: number;
  total_direct_debt_with_interest: number;
  authorized_unissued_total: number;
  may_2025_reported_bans_principal: number;
  long_term_breakdown: {{
    pension_pob: number;
    general_non_dif: number;
    school: number;
    water: number;
    cpa: number;
    general_dif: number;
    mcwt: number;
    mwra: number;
    other_sewer: number;
  }};
  other_liabilities: {{
    net_opeb_liability_fy25: number;
    unfunded_pension_uaal_2025_proj: number;
    fy25_certified_free_cash: number;
    fy26_stabilization_fund: number;
  }};
}}

export interface EmmaCompendiumMetadata {{
  issuer_id: string;
  issuer_name: string;
  emma_issuer_url: string;
  captured_at: string;
  generated_at: string;
  total_issues: number;
  active_issues: number;
  refunded_issues: number;
  sub_cusip_listings: number;
  earliest_dated_year: number | null;
  latest_dated_year: number | null;
  furthest_maturity_year: number | null;
  bucket_counts: Record<string, number>;
  bucket_outstanding_totals: Record<string, number>;
  tracked_emma_series_outstanding_sum: number;
  official_debt_summary: OfficialDebtSummary;
}}

export const QUINCY_EMMA_METADATA: EmmaCompendiumMetadata = {json.dumps(compendium["metadata"], indent=2)};

export const QUINCY_EMMA_ISSUES: EmmaIssueRecord[] = {json.dumps(normalized_issues, indent=2)};
"""
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    OUT_TS.write_text(ts_content, encoding="utf-8")

    print(f"Normalized {len(normalized_issues)} Quincy EMMA issues:")
    print(f"  Active series: {compendium['metadata']['active_issues']}")
    print(f"  Refunded ($0 remaining): {compendium['metadata']['refunded_issues']}")
    print(f"  Secondary sub-CUSIPs: {compendium['metadata']['sub_cusip_listings']}")
    print(f"  Sum of active EMMA series balances: ${tracked_series_outstanding_sum:,.2f}")
    print(f"  Official Sept 2026 Total Direct Debt Principal: ${OFFICIAL_DEBT_SUMMARY['total_direct_debt_principal']:,.2f}")
    print(f"  Official Sept 2026 Total Principal + Interest:  ${OFFICIAL_DEBT_SUMMARY['total_direct_debt_with_interest']:,.2f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
