# Office / WASM Feasibility (Step 7)

**Date:** 2026-09-27  
**Architecture decision:** **C — Hybrid architecture required**

Local LibreOffice WASM can deliver high-fidelity Office→PDF for capable desktop browsers, but payload size (~248 MB core assets), COOP/COEP, RAM, and mobile constraints mean we cannot rely on browser-only Office for all users. PDF/image/text engines remain local; Office should use **lazy-loaded LO WASM where practical** plus an **optional, disclosed server path** for low-memory/mobile fallbacks (not implemented in V1).

## Candidates evaluated

| Candidate | Repo / package | License | Verdict |
|-----------|----------------|---------|---------|
| **@matbee/libreoffice-converter** | `matbeedotcom/libreoffice-document-converter` | MPL-2.0 | **Prototype engine** — active npm (2.7.x), Node + browser workers, broad format list |
| **zetajs** | `allotropia/zetajs` | MIT | Thin UNO wrapper; requires ZetaOffice/LO WASM binaries (CDN or custom build) |
| **ZetaOffice / LOWA** | LibreOffice core WASM (Allotropia) | MPL-2.0 | Same engine class as matbee; reference apps load `soffice.wasm` + `soffice.data` from CDN |
| **mammoth.js** | `mwilliamson/mammoth.js` | BSD | DOCX→HTML only; poor PDF layout fidelity vs LO |
| **jsPDF + HTML** | — | MIT | Not acceptable for production PDF fidelity |
| **SheetJS (xlsx)** | `SheetJS/sheetjs` | Apache-2.0 / commercial tiers | Spreadsheet parse/export; not a PDF renderer |
| **OnlyOffice / Collabora online** | proprietary / server | — | **Rejected** for privacy-first local default (server-centric) |

## Measured prototype (`experiments/office-wasm/`)

Engine: `@matbee/libreoffice-converter` (Node subprocess, same WASM as browser).  
Synthetic fixtures: `sample.docx`, `sample.xlsx`, `sample.pptx`.  
Full numbers: `experiments/office-wasm/results/benchmark.json`.

| Metric | Value |
|--------|-------|
| `soffice.wasm` | ~147 MB |
| `soffice.data` | ~99 MB |
| `soffice.js` (loader) | ~0.4 MB |
| **Total core download** | **~248 MB** (before optional CJK font zips up to ~264 MB) |
| Cold init + first convert | ~3.6 s (Node, SSD; varies by device) |
| DOCX→PDF | OK, PDF reopen valid, 2 pages |
| XLSX→PDF | OK, PDF reopen valid |
| PPTX→PDF | OK, PDF reopen valid |
| DOCX→TXT | OK |
| XLSX→CSV | Failed in reused subprocess (state leak); needs per-job converter lifecycle — treat as **integration risk**, not format impossibility |

Browser requirements (matbee README): `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp` for `SharedArrayBuffer`; dedicated worker; font packs for CJK.

## Hosting / delivery (free-first)

Do **not** ship ~248 MB inside the Next.js JS bundle.

Recommended:

1. **Separate static origin or CDN path** (e.g. `/office-wasm/v{version}/`) with long-cache `Cache-Control`, `Content-Encoding: br/gzip`, correct `application/wasm` MIME.
2. **Range requests** supported by CDN (large `.wasm` / `.data`).
3. **Lazy load** only when user opens an Office tool (dynamic `import()` of thin client + worker).
4. **COOP/COEP** on pages that load the runtime (may affect third-party embeds — scope to Office tool routes only).
5. **Vercel/static limits:** asset size exceeds typical single-file comfort; use object storage + CDN or vendor-specific large static rules — document before production Office launch.

## Format decision matrix

Status key: `VIABLE_LOCAL` | `EXPERIMENTAL_LOCAL` | `SERVER_REQUIRED` | `NOT_RECOMMENDED`

| Conversion | Status | Evidence |
|------------|--------|----------|
| DOC/DOCX/ODT → PDF | **EXPERIMENTAL_LOCAL** | LO WASM prototype success; desktop + download cost |
| XLS/XLSX/ODS → PDF | **EXPERIMENTAL_LOCAL** | Prototype XLSX→PDF OK |
| PPT/PPTX/ODP → PDF | **EXPERIMENTAL_LOCAL** | Prototype PPTX→PDF OK |
| DOCX → TXT | **EXPERIMENTAL_LOCAL** | Prototype OK |
| XLSX → CSV | **EXPERIMENTAL_LOCAL** | LO supports; fix converter instance lifecycle in integration |
| CSV → XLSX | **EXPERIMENTAL_LOCAL** | Listed as LO input in matbee docs; not re-tested in spike |
| PDF → DOCX | **NOT_RECOMMENDED** | Low fidelity / layout loss expected |
| Legacy `.doc` / `.xls` / `.ppt` | **EXPERIMENTAL_LOCAL** | Same engine; higher parser risk — extra fuzzing |

**Not promoted to SUPPORTED** until: browser E2E on COOP/COEP host, mobile matrix, converter lifecycle hardening, fixture fidelity review.

## Fidelity (synthetic fixtures)

- **DOCX:** headings, bold/italic, table, page break → PDF opened with expected page count (2).
- **XLSX:** values, formula, second sheet → PDF generated (visual fidelity not manually graded in spike).
- **PPTX:** title, shape, 2 slides → PDF 2 pages.

Complex macros, embedded OLE, external links not tested.

## Security & privacy

- Treat Office files as **hostile ZIP/XML** (zip bombs, billion laughs, malformed OPC).
- **Macros must not execute** in WASM build (headless export path); still scan size limits before unzip.
- Embedded objects / external relationships: disable or strip where LO allows; disclose residual risk.
- Local WASM: bytes stay on device if no server fallback — aligns with product privacy story.
- MPL-2.0: compatible with commercial use; file-level copyleft for MPL files only.

## Alternatives ruled out for primary engine

- **mammoth + jsPDF:** smaller bundle, **NOT_RECOMMENDED** for PDF marketing claims.
- **Server LibreOffice only:** viable fallback slice of hybrid, not default for privacy positioning.

## Next engineering steps (not in this spike)

1. Browser worker prototype behind `experiments/` with COOP/COEP dev server.
2. `office-engine` package wrapping matbee (lazy), behind `EXPERIMENTAL` flag.
3. Per-conversion worker/converter pool; size caps and timeouts.
4. Optional server queue (disclosed) for mobile.
