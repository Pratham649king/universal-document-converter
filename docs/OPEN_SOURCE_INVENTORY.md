# Open Source Inventory

Production dependencies vs development tooling. Update when adding packages or evaluating alternatives.

## Production (runtime)

| Name | Repository | License | Purpose | Path / package |
|------|------------|---------|---------|----------------|
| pdf-lib | [Hopding/pdf-lib](https://github.com/Hopding/pdf-lib) | MIT | PDF merge/split/rotate/metadata/images→PDF | `@udc/pdf-engine` |
| pdfjs-dist | [mozilla/pdf.js](https://github.com/mozilla/pdf.js) | Apache-2.0 | PDF render + text extract | `@udc/pdf-engine` |
| Next.js | [vercel/next.js](https://github.com/vercel/next.js) | MIT | Web app, SSR/static, SEO routes | `apps/web` |
| React | [facebook/react](https://github.com/facebook/react) | MIT | UI | `apps/web` |
| Tailwind CSS | [tailwindlabs/tailwindcss](https://github.com/tailwindcss/tailwindcss) | MIT | Styling | `apps/web` |
| lucide-react | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | ISC | Icons | `apps/web` |
| clsx / tailwind-merge | community | MIT | className utilities | `apps/web` |

**Browser image/text:** Canvas + `createImageBitmap` (no extra prod dep). **File sniffing:** custom magic bytes in `@udc/file-inspector` (no `file-type` npm dep yet).

### Researched — PDF (not replacing current stack)

| Name | Repository | Verdict | Reason |
|------|------------|---------|--------|
| PDF.js | mozilla/pdf.js | **Used** | Already via pdfjs-dist |
| pdf-lib | Hopding/pdf-lib | **Used** | Already for structure edits |
| @pdfme/* | pdfme | Rejected for V1 | Heavier; different use case (forms) |
| hummus/muhammara | unmaintained forks | Rejected | Native Node; not browser-first |
| ghostscript wasm | various | Rejected V1 | Size/complexity; server bias |

### Researched — Images

| Name | Repository | Verdict | Reason |
|------|------------|---------|--------|
| browser Canvas API | — | **Used** | Zero dep, local |
| sharp | lovell/sharp | Rejected | Node-only; not client |
| squoosh/lib | GoogleChromeLabs/squoosh | Watch | WASM codecs; optional later for compress |
| pica | nodeca/pica | Optional later | High-quality resize WASM |

### Researched — File inspection

| Name | Repository | Verdict | Reason |
|------|------------|---------|--------|
| file-type | sindresorhus/file-type | Optional later | Good magic-byte lib; current inspector sufficient for V1 |
| mmmagic | — | Rejected | Native bindings |

### Researched — Office (Step 7 — spike done)

| Name | Repository | Verdict | Reason |
|------|------------|---------|--------|
| **@matbee/libreoffice-converter** | matbeedotcom/libreoffice-document-converter | **Experimental prototype** | MPL-2.0; ~248MB WASM; DOCX/XLSX/PPTX→PDF OK in `experiments/office-wasm` |
| zetajs | allotropia/zetajs | Alternative wrapper | MIT; needs LO/Zeta binaries + CDN |
| mammoth | mwilliamson/mammoth.js | Rejected for PDF | DOCX→HTML only |
| SheetJS (xlsx) | SheetJS/sheetjs | Supplement only | CSV/XLSX helpers; not PDF engine |
| docx / exceljs / pptxgenjs | — | Dev only | Synthetic fixtures in experiment |
| ONLYOFFICE | proprietary | Rejected | Server-centric |

### Researched — OCR (later)

| Name | Repository | Verdict | Reason |
|------|------------|---------|--------|
| tesseract.js | naptha/tesseract.js | Candidate later | WASM OCR; size + perf cost |

## Development only

| Name | Repository | License | Adopted | Purpose |
|------|------------|---------|---------|---------|
| dependency-cruiser | [sverweij/dependency-cruiser](https://github.com/sverweij/dependency-cruiser) | MIT | **Yes** | Layer rules (`pnpm deps:arch`) |
| madge | [pahen/madge](https://github.com/pahen/madge) | MIT | **Yes** | Circular dep scan (`pnpm deps:circular`) |
| Vitest | vitest-dev/vitest | MIT | **Yes** | Unit tests in packages |
| Playwright | microsoft/playwright | Apache-2.0 | **Yes** | E2E (`apps/web`) |
| ESLint + eslint-config-next | — | MIT | **Yes** | Lint via `next lint` |
| TypeScript | microsoft/TypeScript | Apache-2.0 | **Yes** | Strict types |

### Agent / workflow tools (evaluated)

| Name | Repository | Adopted | Reason |
|------|------------|---------|--------|
| Graphify | [safishamsi/graphify](https://github.com/safishamsi/graphify) (PyPI `graphifyy`) | **No** (optional manual) | Python + optional LLM passes; overkill for small monorepo; use `deps:arch` instead |
| Graphify-Labs/graphify | Graphify-Labs/graphify | **No** | Different/unrelated project name collision |
| Ponytail | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | **No** | Global agent rules; can conflict with deliberate architecture; YAGNI bias risky for conversion fidelity |
| RTK (Rust Token Killer) | [rtk-ai/rtk](https://github.com/rtk-ai/rtk) | **Documented only** | Global Cursor hook; reduces shell tokens; not a repo dependency |
| Redux Toolkit / RTK Query | reduxjs/redux-toolkit | **No** | Unrelated to this stack; no Redux in app |
| ui-ux-pro-max-skill | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | **No** | Large skill payload; auto-trigger increases context; replaced by `.cursor/rules/udc-ui.mdc` |
| uipro-cli | npm `ui-ux-pro-max-cli` | **No** | Same as above |

## Security / privacy notes

- Dev tools do not ship to production bundles.
- Do not commit `graphify-out/`, secrets, or user documents.
- Run `pnpm audit` periodically (no paid services required).
