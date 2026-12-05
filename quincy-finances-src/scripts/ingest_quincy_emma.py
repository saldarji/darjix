#!/usr/bin/env python3
"""
Ingest and normalize City of Quincy MSRB EMMA bond & note issue captures
from quincy-finances-src/data/raw/ into:
  1. quincy-finances-src/data/quincy_emma_compendium.json
  2. quincy-finances-src/data/quincy_emma_issues.csv
  3. quincy-finances-src/src/data/quincyEmmaData.ts

Supports both DevTools Console JSON exports (quincy_emma_capture*.json)
and DevTools Network HAR exports (*.har). Idempotently preserves manual
annotations, par_amount, official_statement_pdf_url, and tranches[] across re-runs.

Usage:
  .venv/bin/python quincy-finances-src/scripts/ingest_quincy_emma.py
"""

from __future__ import annotations

import csv
import json
import re
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "data" / "raw"
OUT_JSON = BASE_DIR / "data" / "quincy_emma_compendium.json"
OUT_CSV = BASE_DIR / "data" / "quincy_emma_issues.csv"
OUT_TS = BASE_DIR / "src" / "data" / "quincyEmmaData.ts"

ISSUER_ID = "E5C52B375BFD42B94F4682406FBF4A9F"
ISSUER_NAME = "City of Quincy, Massachusetts"
EMMA_ISSUER_URL = f"https://emma.msrb.org/IssuerHomePage/Issuer?id={ISSUER_ID}&type=G"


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


def classify_issue(description: str) -> tuple[str, str, str]:
    """
    Returns (debt_bucket, bucket_label, sub_category) aligned with
    QUINCY_DEBT_BUCKETS in quincyFinancesData.ts.
    """
    upper = description.upper()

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

    if upper == "MUN PURP LN":
        return ("long-term-go", "Long-Term GO Bond", "Municipal Purpose Loan (Secondary/Refunding)")

    return ("long-term-go", "Long-Term GO Bond", "General Municipal Purpose Bonds")


def clean_description(desc: str) -> str:
    cleaned = re.sub(r"\s+", " ", (desc or "").strip())
    if cleaned == "MUN PURP LN":
        return "MUNICIPAL PURPOSE LOAN (MUN PURP LN)"
    return cleaned


def compute_tenor_years(dated_iso: str, final_iso: str) -> float | None:
    try:
        d0 = date.fromisoformat(dated_iso)
        d1 = date.fromisoformat(final_iso)
        return round((d1 - d0).days / 365.25, 1)
    except ValueError:
        return None


def load_existing_records() -> dict[str, dict[str, Any]]:
    if not OUT_JSON.exists():
        return {}
    try:
        existing = json.loads(OUT_JSON.read_text(encoding="utf-8"))
        return {
            item["issue_id"]: item
            for item in existing.get("issues", [])
            if isinstance(item, dict) and item.get("issue_id")
        }
    except Exception:
        return {}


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


def extract_from_har(path: Path) -> list[dict[str, Any]]:
    raw_rows: list[dict[str, Any]] = []
    try:
        har = json.loads(path.read_text(encoding="utf-8", errors="replace"))
    except Exception:
        return raw_rows

    for entry in har.get("log", {}).get("entries", []):
        url = entry.get("request", {}).get("url", "")
        if "emma.msrb.org" not in url:
            continue
        text = entry.get("response", {}).get("content", {}).get("text", "")
        if not text or "IID" not in text:
            continue
        try:
            parsed = json.loads(text)
            candidates = parsed if isinstance(parsed, list) else parsed.get("data", [])
            for item in candidates:
                if isinstance(item, dict) and item.get("IID"):
                    raw_rows.append(item)
        except Exception:
            continue
    return raw_rows


def main() -> int:
    existing_by_id = load_existing_records()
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

    for har_file in sorted(RAW_DIR.glob("*.har")):
        for r in extract_from_har(har_file):
            raw_by_id.setdefault(r["IID"], r)

    if not raw_by_id:
        raise SystemExit(f"No EMMA issue rows found in {RAW_DIR}")

    today_iso = date.today().isoformat()
    normalized_issues: list[dict[str, Any]] = []

    for iid, r in raw_by_id.items():
        prev = existing_by_id.get(iid, {})
        raw_desc = (r.get("IDES") or "").strip()
        series_description = clean_description(raw_desc)
        dated_date = parse_mmddyyyy(r.get("DDT", ""))
        first_maturity = parse_iso_datetime_to_date(r.get("MINMD", ""))
        final_maturity = parse_iso_datetime_to_date(r.get("MAXMD", ""))
        maturity_display = (r.get("MDR") or "").strip()

        dated_year = int(dated_date[:4]) if len(dated_date) >= 4 and dated_date[:4].isdigit() else None
        final_maturity_year = (
            int(final_maturity[:4]) if len(final_maturity) >= 4 and final_maturity[:4].isdigit() else None
        )

        debt_bucket, bucket_label, sub_category = classify_issue(raw_desc)
        upper_desc = raw_desc.upper()
        tax_status = (
            "Taxable (Federal & MA)"
            if ("TAXATION" in upper_desc or "TAXABLE" in upper_desc)
            else "Tax-Exempt"
        )
        state_qualified = "STATE QUALIFIED" in upper_desc
        tenor_years = compute_tenor_years(dated_date, final_maturity)
        is_active = bool(final_maturity and final_maturity >= today_iso)

        emma_issue_url = dom_links_by_id.get(iid) or f"https://emma.msrb.org/IssueView/Details/{iid}"

        # Seed known headline par amounts where documented in Quincy disclosures, preserving manual edits
        default_par = prev.get("par_amount")
        default_notes = prev.get("notes", "")
        if iid == "P2412896" and default_par is None:
            default_par = 475_000_000
            default_notes = default_notes or (
                "2021 Taxable Pension Obligation Bonds issued to fund the Quincy Retirement System unfunded liability (~$37.2M/yr debt service)."
            )

        record: dict[str, Any] = {
            "issue_id": iid,
            "raw_description": raw_desc,
            "series_description": series_description,
            "debt_bucket": debt_bucket,
            "bucket_label": bucket_label,
            "sub_category": sub_category,
            "dated_date": dated_date,
            "dated_year": dated_year,
            "first_maturity_date": first_maturity,
            "final_maturity_date": final_maturity,
            "final_maturity_year": final_maturity_year,
            "maturity_range_display": maturity_display,
            "tenor_years": tenor_years,
            "tax_status": tax_status,
            "state_qualified": state_qualified,
            "is_active": is_active,
            "emma_issue_url": emma_issue_url,
            "official_statement_pdf_url": prev.get("official_statement_pdf_url", ""),
            "par_amount": default_par,
            "coupon_range": prev.get("coupon_range", ""),
            "tranches": prev.get("tranches", []),
            "notes": default_notes,
        }
        normalized_issues.append(record)

    # Sort newest dated_date first, then issue_id
    normalized_issues.sort(key=lambda x: (x["dated_date"] or "", x["issue_id"]), reverse=True)

    bucket_counts: dict[str, int] = {}
    for item in normalized_issues:
        b = item["debt_bucket"]
        bucket_counts[b] = bucket_counts.get(b, 0) + 1

    years = [x["dated_year"] for x in normalized_issues if x["dated_year"] is not None]
    maturity_years = [x["final_maturity_year"] for x in normalized_issues if x["final_maturity_year"] is not None]

    compendium = {
        "metadata": {
            "issuer_id": ISSUER_ID,
            "issuer_name": ISSUER_NAME,
            "emma_issuer_url": EMMA_ISSUER_URL,
            "captured_at": latest_captured_at or datetime.now(timezone.utc).isoformat(),
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total_issues": len(normalized_issues),
            "active_issues": sum(1 for x in normalized_issues if x["is_active"]),
            "earliest_dated_year": min(years) if years else None,
            "latest_dated_year": max(years) if years else None,
            "furthest_maturity_year": max(maturity_years) if maturity_years else None,
            "bucket_counts": bucket_counts,
        },
        "issues": normalized_issues,
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(compendium, indent=2) + "\n", encoding="utf-8")

    csv_fields = [
        "issue_id",
        "series_description",
        "debt_bucket",
        "bucket_label",
        "sub_category",
        "dated_date",
        "first_maturity_date",
        "final_maturity_date",
        "maturity_range_display",
        "tenor_years",
        "tax_status",
        "state_qualified",
        "is_active",
        "par_amount",
        "emma_issue_url",
        "official_statement_pdf_url",
        "notes",
    ]
    with open(OUT_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=csv_fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(normalized_issues)

    # Generate strongly-typed TypeScript module for the Vite / Quincy Finances web app
    ts_content = f"""// AUTO-GENERATED by quincy-finances-src/scripts/ingest_quincy_emma.py — DO NOT EDIT MANUALLY
// Re-run `.venv/bin/python quincy-finances-src/scripts/ingest_quincy_emma.py` to refresh.

export type EmmaDebtBucket = 'short-term-ban' | 'pob' | 'dif' | 'long-term-go';

export interface EmmaTranche {{
  cusip9: string;
  maturity_date: string;
  principal_amount?: number | null;
  coupon_percent?: number | null;
  yield_percent?: number | null;
  call_date?: string;
}}

export interface EmmaIssueRecord {{
  issue_id: string;
  raw_description: string;
  series_description: string;
  debt_bucket: EmmaDebtBucket;
  bucket_label: string;
  sub_category: string;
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
  coupon_range: string;
  tranches: EmmaTranche[];
  notes: string;
}}

export interface EmmaCompendiumMetadata {{
  issuer_id: string;
  issuer_name: string;
  emma_issuer_url: string;
  captured_at: string;
  generated_at: string;
  total_issues: number;
  active_issues: number;
  earliest_dated_year: number | null;
  latest_dated_year: number | null;
  furthest_maturity_year: number | null;
  bucket_counts: Record<string, number>;
}}

export const QUINCY_EMMA_METADATA: EmmaCompendiumMetadata = {json.dumps(compendium["metadata"], indent=2)};

export const QUINCY_EMMA_ISSUES: EmmaIssueRecord[] = {json.dumps(normalized_issues, indent=2)};
"""
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    OUT_TS.write_text(ts_content, encoding="utf-8")

    print(f"Normalized {len(normalized_issues)} Quincy EMMA issues:")
    for bucket, cnt in sorted(bucket_counts.items()):
        print(f"  - {bucket}: {cnt}")
    print(f"Written JSON -> {OUT_JSON}")
    print(f"Written CSV  -> {OUT_CSV}")
    print(f"Written TS   -> {OUT_TS}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
