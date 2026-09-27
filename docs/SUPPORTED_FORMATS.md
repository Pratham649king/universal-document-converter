# Supported Formats — Source of Truth

Statuses: `PLANNED` | `EXPERIMENTAL` | `SUPPORTED` | `DISABLED`

Only **SUPPORTED** tools may be production-ready and indexable in sitemap/SEO.

## PDF tools

| Tool ID | Route | Input | Output | Status | Processing |
|---------|-------|-------|--------|--------|------------|
| pdf-to-jpg | /pdf-to-jpg | PDF | JPG | SUPPORTED | Local (pdfjs) |
| pdf-to-png | /pdf-to-png | PDF | PNG | SUPPORTED | Local |
| pdf-to-txt | /pdf-to-text | PDF | TXT | SUPPORTED | Local |
| jpg-to-pdf | /jpg-to-pdf | JPG | PDF | SUPPORTED | Local |
| png-to-pdf | /png-to-pdf | PNG | PDF | SUPPORTED | Local |
| images-to-pdf | /images-to-pdf | JPG, PNG | PDF | SUPPORTED | Local |
| merge-pdf | /merge-pdf | PDF | PDF | SUPPORTED | Local |
| split-pdf | /split-pdf | PDF | PDF | SUPPORTED | Local |
| rotate-pdf | /rotate-pdf | PDF | PDF | SUPPORTED | Local |
| reorder-pdf | /reorder-pdf-pages | PDF | PDF | SUPPORTED | Local |
| extract-pdf-pages | /extract-pdf-pages | PDF | PDF | SUPPORTED | Local |
| delete-pdf-pages | /delete-pdf-pages | PDF | PDF | SUPPORTED | Local |
| add-page-numbers | /add-page-numbers | PDF | PDF | SUPPORTED | Local |
| add-watermark | /watermark-pdf | PDF | PDF | SUPPORTED | Local |
| edit-pdf-metadata | /edit-pdf-metadata | PDF | PDF | SUPPORTED | Local |
| compress-pdf | — | PDF | PDF | PLANNED | No public route; see docs/PDF_COMPRESSION.md |
| unlock-pdf | — | PDF | PDF | DISABLED | Until reliable + tested |
| protect-pdf | — | PDF | PDF | DISABLED | Until reliable + tested |

## Image tools

| Tool ID | Route | Input | Output | Status | Processing |
|---------|-------|-------|--------|--------|------------|
| jpg-to-png | /jpg-to-png | JPG | PNG | SUPPORTED | Local |
| png-to-jpg | /png-to-jpg | PNG | JPG | SUPPORTED | Local |
| webp-to-png | /webp-to-png | WebP | PNG | SUPPORTED | Local (canvas) |
| png-to-webp | /png-to-webp | PNG | WebP | SUPPORTED | Local |
| jpg-to-webp | /jpg-to-webp | JPG | WebP | SUPPORTED | Local |
| webp-to-jpg | /webp-to-jpg | WebP | JPG | SUPPORTED | Local |
| compress-image | /compress-image | JPG, PNG, WebP | JPG/PNG/WebP | SUPPORTED | Local; may not shrink every file |
| resize-image | /resize-image | JPG, PNG, WebP | JPG/PNG/WebP | SUPPORTED | Local; width/height + aspect ratio |

## Text tools

| Tool ID | Route | Input | Output | Status | Processing |
|---------|-------|-------|--------|--------|------------|
| txt-to-pdf | /txt-to-pdf | TXT | PDF | SUPPORTED | Local |

## Office tools (not indexable — spike complete)

| Tool ID | Input | Output | Status | Notes |
|---------|-------|--------|--------|-------|
| docx-to-pdf | DOCX | PDF | EXPERIMENTAL | LO WASM; see OFFICE_WASM_FEASIBILITY.md |
| word-to-pdf | DOC/DOCX | PDF | EXPERIMENTAL | Desktop-oriented; ~248MB lazy runtime |
| pdf-to-word | PDF | DOCX | NOT_RECOMMENDED | Low fidelity |
| xlsx-to-pdf | XLSX | PDF | EXPERIMENTAL | Prototype measured |
| pptx-to-pdf | PPTX | PDF | EXPERIMENTAL | Prototype measured |
| odt-to-pdf | ODT | PDF | EXPERIMENTAL | Same engine class; not re-tested |
| xlsx-to-csv | XLSX | CSV | EXPERIMENTAL | Lifecycle integration TBD |
| docx-to-txt | DOCX | TXT | EXPERIMENTAL | Prototype measured |
| csv-to-xlsx | CSV | XLSX | EXPERIMENTAL | Not re-tested in spike |

## Global limits (honest)

- Max practical file size: device RAM (default inspector cap 200 MB with user-facing message)
- Encrypted PDFs: may fail with clear message
- PDF text extraction: not OCR for scanned pages
