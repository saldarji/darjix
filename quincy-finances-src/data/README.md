# Quincy EMMA Debt Compendium Data Pipeline

All raw captures, normalized datasets, and ingestion scripts for the City of Quincy MSRB EMMA filings live inside `quincy-finances-src/`.

## Refreshing Data from MSRB EMMA

1. Open [Quincy's EMMA Issuer Homepage](https://emma.msrb.org/IssuerHomePage/Issuer?id=E5C52B375BFD42B94F4682406FBF4A9F&type=G) in Chrome and accept MSRB's Terms of Use if prompted.
2. Open **DevTools → Console**, paste the snippet below, and press **Enter** to download `quincy_emma_capture.json`:

```js
(() => {
  const out = { url: location.href, title: document.title, capturedAt: new Date().toISOString(), dataTables: [], domTables: [] };
  if (window.jQuery?.fn?.dataTable) {
    jQuery("table").each((i, el) => {
      if (jQuery.fn.dataTable.isDataTable(el)) {
        const dt = jQuery(el).DataTable();
        const headers = jQuery(el).find("thead th").map((_, th) => th.innerText.trim()).get();
        out.dataTables.push({ id: el.id || `dt_${i}`, headers, rows: dt.rows().data().toArray() });
      }
    });
  }
  document.querySelectorAll("table").forEach((tbl, i) => {
    const headers = [...tbl.querySelectorAll("thead th")].map(th => th.innerText.trim());
    const rows = [...tbl.querySelectorAll("tbody tr")].map(tr => ({
      cells: [...tr.querySelectorAll("td")].map(td => td.innerText.trim()),
      links: [...tr.querySelectorAll("a[href]")].map(a => ({ text: a.innerText.trim(), href: a.href }))
    })).filter(r => r.cells.length > 0);
    if (rows.length > 0) out.domTables.push({ id: tbl.id || `tbl_${i}`, headers, rows });
  });
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" })),
    download: "quincy_emma_capture.json"
  });
  a.click();
})();
```

3. Move `quincy_emma_capture.json` into `quincy-finances-src/data/raw/quincy_emma_capture.json`.
4. Place the City’s May 2025 debt overview in `quincy-finances-src/data/raw/FY26_Debt_Overview.pdf` and install `pypdf` in the ingestion environment. From the repo root, run:

```bash
npm --prefix quincy-finances-src run ingest:emma
npm --prefix quincy-finances-src run build
```

The script regenerates the JSON, CSV and TypeScript data. Keep manual issue details in the ingestion script.
