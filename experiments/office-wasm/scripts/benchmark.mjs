import { readFile, writeFile, mkdir } from "node:fs/promises";
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";
import { convertDocument } from "@matbee/libreoffice-converter";
import { PDFDocument } from "pdf-lib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = join(root, "fixtures");
const resultsDir = join(root, "results");
const wasmPath = join(
  root,
  "node_modules",
  "@matbee",
  "libreoffice-converter",
  "wasm",
);

const cases = [
  { file: "sample.docx", outputFormat: "pdf", label: "DOCX→PDF" },
  { file: "sample.xlsx", outputFormat: "pdf", label: "XLSX→PDF" },
  { file: "sample.pptx", outputFormat: "pdf", label: "PPTX→PDF" },
  { file: "sample.docx", outputFormat: "txt", label: "DOCX→TXT" },
  { file: "sample.xlsx", outputFormat: "csv", label: "XLSX→CSV" },
];

async function validatePdf(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPageCount();
}

const initStart = performance.now();
let coldInitMs = null;
const rows = [];

for (const c of cases) {
  const inputPath = join(fixtures, c.file);
  const input = await readFile(inputPath);
  const t0 = performance.now();
  try {
    const result = await convertDocument(
      input,
      {
        outputFormat: c.outputFormat,
        inputFilename: c.file,
      },
      { wasmPath },
    );
    const convertMs = Math.round(performance.now() - t0);
    if (coldInitMs === null) {
      coldInitMs = Math.round(performance.now() - initStart);
    }

    let pages = null;
    let valid = true;
    if (c.outputFormat === "pdf") {
      try {
        pages = await validatePdf(result.data);
      } catch {
        valid = false;
      }
    }

    rows.push({
      case: c.label,
      inputBytes: input.byteLength,
      outputBytes: result.data.byteLength,
      convertMs,
      outputValid: valid,
      pdfPages: pages,
      mimeType: result.mimeType,
      error: null,
    });
  } catch (err) {
    rows.push({
      case: c.label,
      inputBytes: input.byteLength,
      convertMs: Math.round(performance.now() - t0),
      outputValid: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

const wasmAssets = ["soffice.wasm", "soffice.data", "soffice.js"].map((f) => {
  const p = join(wasmPath, f);
  const s = statSync(p);
  return { file: f, bytes: s.size };
});
const totalWasmBytes = wasmAssets.reduce((a, b) => a + b.bytes, 0);

const report = {
  engine: "@matbee/libreoffice-converter",
  repository: "matbeedotcom/libreoffice-document-converter",
  license: "MPL-2.0",
  runtime: "node-subprocess",
  measuredAt: new Date().toISOString(),
  wasmAssets,
  totalWasmBytes,
  coldInitThroughFirstConvertMs: coldInitMs,
  results: rows,
};

await mkdir(resultsDir, { recursive: true });
await writeFile(join(resultsDir, "benchmark.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
