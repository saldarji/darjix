#!/usr/bin/env python3
"""
Download the City of Quincy bond/note issues list from MSRB EMMA into
quincy-finances-src/data/quincy_emma_issues.csv and quincy_emma_issues.json,
preserving direct links to original EMMA issue listings and PDF documents.

Usage:
  .venv/bin/python quincy-finances-src/scripts/scrape_quincy_emma.py
"""

import csv
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import sync_playwright

ISSUER_URL = "https://emma.msrb.org/IssuerHomePage/Issuer?id=E5C52B375BFD42B94F4682406FBF4A9F&type=G"
BASE_URL = "https://emma.msrb.org"

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
CSV_PATH = DATA_DIR / "quincy_emma_issues.csv"
JSON_PATH = DATA_DIR / "quincy_emma_issues.json"

ANTI_BOT_MARKERS = (
    "human verification",
    "verify you are human",
    "captcha",
    "challenge-platform",
    "awswaf",
)


def has_antibot_gate(title: str, body_snippet: str) -> bool:
    combined = f"{title}\n{body_snippet}".lower()
    return any(marker in combined for marker in ANTI_BOT_MARKERS)


def main() -> int:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        print(f"Navigating to {ISSUER_URL} ...")
        try:
            response = page.goto(ISSUER_URL, wait_until="domcontentloaded", timeout=30000)
        except PlaywrightTimeoutError as exc:
            print(f"ERROR: Navigation timed out: {exc}", file=sys.stderr)
            browser.close()
            return 1

        status = response.status if response else None
        title = page.title()
        body_preview = page.locator("body").inner_text(timeout=5000)[:1000] if page.locator("body").count() > 0 else ""

        print(f"Initial response: HTTP {status} | Title: {title!r}")

        if status == 403 or has_antibot_gate(title, body_preview):
            print(
                f"BLOCKED: Target returned HTTP {status} / anti-bot or access gate ({title!r}). "
                "Stopping without attempting to bypass.",
                file=sys.stderr,
            )
            browser.close()
            return 2

        try:
            page.wait_for_load_state("networkidle", timeout=15000)
        except PlaywrightTimeoutError:
            pass

        # 1. Accept MSRB Terms of Use disclaimer modal if shown
        accept_btn = page.locator(
            "button:has-text('Accept'), input[value='Accept'], a:has-text('Accept'), #ctl00_mainContentArea_disclaimerContent_yesButton"
        )
        if accept_btn.count() > 0 and accept_btn.first.is_visible():
            print("Accepting MSRB Terms of Use modal...")
            accept_btn.first.click()
            try:
                page.wait_for_load_state("networkidle", timeout=15000)
            except PlaywrightTimeoutError:
                pass
            time.sleep(1.5)

        # Re-check after navigation/modal in case an anti-bot gate appeared
        title_after = page.title()
        body_after = page.locator("body").inner_text(timeout=5000)[:1000] if page.locator("body").count() > 0 else ""
        if has_antibot_gate(title_after, body_after):
            print(
                f"BLOCKED: Anti-bot verification detected ({title_after!r}). Stopping.",
                file=sys.stderr,
            )
            browser.close()
            return 2

        # 2. Switch to the Issues tab if present
        issues_tab = page.locator("a:has-text('Issues'), li:has-text('Issues'), button:has-text('Issues')")
        if issues_tab.count() > 0:
            for idx in range(issues_tab.count()):
                candidate = issues_tab.nth(idx)
                if candidate.is_visible():
                    print(f"Clicking Issues tab ({candidate.inner_text().strip()!r})...")
                    candidate.click()
                    time.sleep(2)
                    break

        # 3. Set DataTables page length to maximum (e.g., 100) if dropdown exists
        length_select = page.locator("select[name*='length']")
        if length_select.count() > 0:
            for idx in range(length_select.count()):
                sel = length_select.nth(idx)
                if sel.is_visible():
                    options = [o.get_attribute("value") for o in sel.locator("option").all()]
                    target_val = "100" if "100" in options else (options[-1] if options else None)
                    if target_val:
                        print(f"Setting table page size to {target_val}...")
                        sel.select_option(target_val)
                        time.sleep(2)
                    break

        # Locate the active/visible table with rows
        tables = page.locator("table")
        target_table = None
        headers: list[str] = []
        for idx in range(tables.count()):
            tbl = tables.nth(idx)
            if tbl.is_visible() and tbl.locator("tbody tr").count() > 0:
                target_table = tbl
                headers = [th.inner_text().strip() for th in tbl.locator("thead th").all()]
                if any(headers):
                    break

        if target_table is None:
            print("WARNING: No visible data table with rows found on the page.", file=sys.stderr)
            print(f"Final URL: {page.url} | Title: {page.title()!r}", file=sys.stderr)
            browser.close()
            return 1

        print(f"Detected table headers: {headers}")

        rows_csv: list[list[str]] = []
        rows_json: list[dict] = []
        seen_keys: set[tuple[str, ...]] = set()
        page_num = 1

        while True:
            table_rows = target_table.locator("tbody tr")
            row_count = table_rows.count()
            print(f"Reading page {page_num} ({row_count} rows)...")

            for i in range(row_count):
                tr = table_rows.nth(i)
                tds = tr.locator("td").all()
                if not tds:
                    continue

                cells = [c.inner_text().strip() for c in tds]
                if not any(cells) or (len(cells) == 1 and "no data" in cells[0].lower()):
                    continue

                # Extract all links inside the row (IssueView details, Official Statement PDFs, etc.)
                row_links: list[dict[str, str]] = []
                for a in tr.locator("a[href]").all():
                    href = (a.get_attribute("href") or "").strip()
                    if not href or href.startswith("javascript:") or href == "#":
                        continue
                    full_url = urljoin(BASE_URL, href)
                    row_links.append({
                        "text": a.inner_text().strip(),
                        "url": full_url,
                    })

                dedup_key = tuple(cells)
                if dedup_key in seen_keys:
                    continue
                seen_keys.add(dedup_key)

                primary_issue_url = next(
                    (lnk["url"] for lnk in row_links if "IssueView" in lnk["url"] or "Security" in lnk["url"]),
                    row_links[0]["url"] if row_links else "",
                )
                pdf_url = next(
                    (lnk["url"] for lnk in row_links if lnk["url"].lower().endswith(".pdf")),
                    "",
                )

                rows_csv.append(cells + [primary_issue_url, pdf_url])

                record: dict = {}
                for col_idx, val in enumerate(cells):
                    col_name = headers[col_idx] if col_idx < len(headers) and headers[col_idx] else f"col_{col_idx + 1}"
                    record[col_name] = val
                record["emma_issue_url"] = primary_issue_url
                record["official_statement_pdf_url"] = pdf_url
                record["links"] = row_links
                rows_json.append(record)

            next_btn = page.locator("a.paginate_button.next:not(.disabled), button.paginate_button.next:not(.disabled)")
            clicked_next = False
            for idx in range(next_btn.count()):
                btn = next_btn.nth(idx)
                classes = btn.get_attribute("class") or ""
                aria_disabled = btn.get_attribute("aria-disabled") or ""
                if btn.is_visible() and "disabled" not in classes and aria_disabled != "true":
                    btn.click()
                    time.sleep(1.5)
                    page_num += 1
                    clicked_next = True
                    break

            if not clicked_next:
                break

        browser.close()

    csv_headers = (headers if headers else [f"col_{i+1}" for i in range(len(rows_csv[0]) - 2)]) + [
        "emma_issue_url",
        "official_statement_pdf_url",
    ] if rows_csv else []

    with open(CSV_PATH, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        if csv_headers:
            writer.writerow(csv_headers)
        writer.writerows(rows_csv)

    payload = {
        "issuer_name": "City of Quincy, Massachusetts",
        "issuer_id": "E5C52B375BFD42B94F4682406FBF4A9F",
        "emma_issuer_url": ISSUER_URL,
        "scraped_at": datetime.now(timezone.utc).isoformat(),
        "count": len(rows_json),
        "headers": headers,
        "issues": rows_json,
    }
    JSON_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    print(f"Exported {len(rows_csv)} rows to {CSV_PATH}")
    print(f"Exported structured JSON to {JSON_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
