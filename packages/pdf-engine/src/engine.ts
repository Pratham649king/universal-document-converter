import { inspectFile } from "@udc/file-inspector";
import type {
  ConversionEngine,
  ConversionInput,
  ConversionOptions,
  ConversionOutputFile,
  ConversionResult,
  ConversionToolId,
} from "@udc/conversion-core";
import { PDFDocument, degrees, rgb, StandardFonts } from "pdf-lib";
import { loadPdfDocument, getPdfjs } from "./pdfjs.js";

const PDF_TOOLS: ConversionToolId[] = [
  "pdf-to-jpg",
  "pdf-to-png",
  "pdf-to-txt",
  "jpg-to-pdf",
  "png-to-pdf",
  "images-to-pdf",
  "merge-pdf",
  "split-pdf",
  "rotate-pdf",
  "reorder-pdf",
  "extract-pdf-pages",
  "delete-pdf-pages",
  "add-page-numbers",
  "add-watermark",
  "edit-pdf-metadata",
  "compress-pdf",
];

const ENGINE_VERSION = "0.0.1";

export const pdfEngine: ConversionEngine = {
  id: "pdf-engine",
  version: ENGINE_VERSION,
  supports(toolId: ConversionToolId): boolean {
    return PDF_TOOLS.includes(toolId);
  },
  convert(input, options) {
    return runConversion(input, options);
  },
};

async function runConversion(
  input: ConversionInput,
  options: ConversionOptions,
): Promise<ConversionResult> {
  const started = performance.now();
  const warnings: string[] = [];
  const { toolId, files } = input;

  try {
    options.onProgress?.({ phase: "validating", percent: 5 });
    for (const file of files) {
      const inspection = await inspectFile(file);
      if (!inspection.ok) {
        return fail(started, inspection.errorMessage ?? "Invalid file.", "invalid_input");
      }
    }

    if (options.signal?.aborted) return cancelled(started);

    const primary = files[0];
    if (!primary && toolId !== "merge-pdf" && toolId !== "images-to-pdf") {
      return fail(started, "No file provided.", "invalid_input");
    }

    let outputs: ConversionOutputFile[] = [];

    switch (toolId) {
      case "merge-pdf":
        outputs = [await mergePdfs(files, options)];
        break;
      case "split-pdf":
        outputs = await splitPdf(primary!, options);
        break;
      case "rotate-pdf":
        outputs = [await rotatePdf(primary!, options)];
        break;
      case "reorder-pdf":
        outputs = [await reorderPdf(primary!, options)];
        break;
      case "extract-pdf-pages":
        outputs = [await extractPages(primary!, options)];
        break;
      case "delete-pdf-pages":
        outputs = [await deletePages(primary!, options)];
        break;
      case "add-page-numbers":
        outputs = [await addPageNumbers(primary!, options)];
        break;
      case "add-watermark":
        outputs = [await addWatermark(primary!, options)];
        break;
      case "edit-pdf-metadata":
        outputs = [await editMetadata(primary!, options)];
        break;
      case "compress-pdf":
        outputs = [await savePdf(primary!, options, "compressed.pdf")];
        warnings.push(
          "Browser compression re-saves the PDF structure; scanned pages may not shrink much.",
        );
        break;
      case "pdf-to-jpg":
        outputs = await rasterizePdf(primary!, "jpeg", options);
        break;
      case "pdf-to-png":
        outputs = await rasterizePdf(primary!, "png", options);
        break;
      case "pdf-to-txt":
        outputs = [await pdfToText(primary!, options)];
        break;
      case "jpg-to-pdf":
      case "png-to-pdf":
        outputs = [await imagesToPdf([primary!], options)];
        break;
      case "images-to-pdf":
        outputs = [await imagesToPdf(files, options)];
        break;
      default:
        return fail(started, "Unsupported PDF tool.", "unsupported_tool");
    }

    options.onProgress?.({ phase: "done", percent: 100 });
    return {
      success: true,
      outputs,
      durationMs: performance.now() - started,
      warnings,
      processingLocation: "local",
      engineId: "pdf-engine",
    };
  } catch (err) {
    const msg = mapError(err);
    return fail(started, msg.message, msg.code);
  }
}

function mapError(err: unknown): {
  message: string;
  code: "conversion_failed" | "password_required" | "corrupted_file" | "out_of_memory";
} {
  const text = err instanceof Error ? err.message : String(err);
  if (/password/i.test(text)) {
    return {
      message: "This PDF is password-protected. Unlock it before converting.",
      code: "password_required",
    };
  }
  if (/memory|allocation/i.test(text)) {
    return {
      message: "Not enough browser memory for this file. Try a smaller file or fewer pages.",
      code: "out_of_memory",
    };
  }
  if (/invalid|corrupt/i.test(text)) {
    return {
      message: "The PDF file appears to be corrupted or unsupported.",
      code: "corrupted_file",
    };
  }
  return { message: "Conversion failed. Try again with a different file.", code: "conversion_failed" };
}

async function readArrayBuffer(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

async function mergePdfs(
  files: File[],
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  if (files.length < 2) {
    throw new Error("Please select at least two PDF files to merge.");
  }
  const merged = await PDFDocument.create();
  let i = 0;
  for (const file of files) {
    options.onProgress?.({
      phase: "merging",
      percent: 10 + Math.floor((i / files.length) * 80),
    });
    const bytes = await readArrayBuffer(file);
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    for (const p of pages) merged.addPage(p);
    i++;
  }
  const out = await merged.save();
  return blobOutput(out, "application/pdf", "merged.pdf");
}

async function splitPdf(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile[]> {
  const bytes = await readArrayBuffer(file);
  const src = await PDFDocument.load(bytes);
  const count = src.getPageCount();
  const outputs: ConversionOutputFile[] = [];
  for (let i = 0; i < count; i++) {
    options.onProgress?.({
      phase: "splitting",
      percent: 10 + Math.floor(((i + 1) / count) * 85),
    });
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(src, [i]);
    doc.addPage(page);
    const out = await doc.save();
    outputs.push(
      blobOutput(out, "application/pdf", `page-${i + 1}.pdf`),
    );
  }
  return outputs;
}

async function rotatePdf(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const rot = options.rotationDegrees ?? 90;
  const bytes = await readArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const pages = doc.getPages();
  for (const page of pages) {
    page.setRotation(degrees(rot));
  }
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "rotated.pdf");
}

async function reorderPdf(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const order = options.pageOrder;
  if (!order?.length) throw new Error("Page order is required.");
  const bytes = await readArrayBuffer(file);
  const src = await PDFDocument.load(bytes);
  const count = src.getPageCount();
  const indices = order.map((n) => n - 1);
  if (indices.some((i) => i < 0 || i >= count)) {
    throw new Error("Invalid page order.");
  }
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(src, indices);
  for (const p of pages) doc.addPage(p);
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "reordered.pdf");
}

async function extractPages(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const nums = options.pageNumbers;
  if (!nums?.length) throw new Error("Select at least one page to extract.");
  const bytes = await readArrayBuffer(file);
  const src = await PDFDocument.load(bytes);
  const indices = nums.map((n) => n - 1);
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(src, indices);
  for (const p of pages) doc.addPage(p);
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "extracted.pdf");
}

async function deletePages(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const toDelete = new Set(options.pageNumbers ?? []);
  if (!toDelete.size) throw new Error("Select pages to delete.");
  const bytes = await readArrayBuffer(file);
  const src = await PDFDocument.load(bytes);
  const count = src.getPageCount();
  const keep: number[] = [];
  for (let i = 0; i < count; i++) {
    if (!toDelete.has(i + 1)) keep.push(i);
  }
  if (keep.length === 0) throw new Error("Cannot delete all pages.");
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(src, keep);
  for (const p of pages) doc.addPage(p);
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "edited.pdf");
}

async function addPageNumbers(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const start = options.pageNumberStart ?? 1;
  const bytes = await readArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  pages.forEach((page, idx) => {
    const { width } = page.getSize();
    const text = String(start + idx);
    page.drawText(text, {
      x: width / 2 - text.length * 3,
      y: 24,
      size: 10,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });
  });
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "numbered.pdf");
}

async function addWatermark(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const text = options.watermarkText?.trim() || "DRAFT";
  const bytes = await readArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    page.drawText(text, {
      x: width * 0.2,
      y: height * 0.5,
      size: 48,
      font,
      color: rgb(0.75, 0.75, 0.75),
      rotate: degrees(45),
      opacity: 0.35,
    });
  }
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "watermarked.pdf");
}

async function editMetadata(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const bytes = await readArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  if (options.pdfTitle) doc.setTitle(options.pdfTitle);
  if (options.pdfAuthor) doc.setAuthor(options.pdfAuthor);
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "metadata.pdf");
}

async function savePdf(
  file: File,
  options: ConversionOptions,
  name: string,
): Promise<ConversionOutputFile> {
  const bytes = await readArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const out = await doc.save({ useObjectStreams: true });
  return blobOutput(out, "application/pdf", name);
}

async function imagesToPdf(
  files: File[],
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const doc = await PDFDocument.create();
  let i = 0;
  for (const file of files) {
    options.onProgress?.({
      phase: "building",
      percent: 10 + Math.floor((i / files.length) * 80),
    });
    const bytes = new Uint8Array(await readArrayBuffer(file));
    const inspection = await inspectFile(file);
    let image;
    if (inspection.detectedFormat === "png") {
      image = await doc.embedPng(bytes);
    } else {
      image = await doc.embedJpg(bytes);
    }
    const page = doc.addPage([image.width, image.height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    });
    i++;
  }
  const out = await doc.save();
  return blobOutput(out, "application/pdf", "document.pdf");
}

async function pdfToText(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const data = await readArrayBuffer(file);
  const pdf = await loadPdfDocument(data);
  const lines: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    options.onProgress?.({
      phase: "extracting",
      percent: 5 + Math.floor((i / pdf.numPages) * 90),
    });
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    lines.push(pageText);
  }
  const blob = new Blob([lines.join("\n\n")], { type: "text/plain;charset=utf-8" });
  return {
    blob,
    mimeType: "text/plain",
    suggestedFilename: "extracted.txt",
  };
}

async function rasterizePdf(
  file: File,
  format: "jpeg" | "png",
  options: ConversionOptions,
): Promise<ConversionOutputFile[]> {
  if (typeof document === "undefined") {
    throw new Error("PDF rasterization requires a browser environment.");
  }
  const dpi = options.rasterDpi ?? 150;
  const scale = dpi / 72;
  const data = await readArrayBuffer(file);
  const pdf = await loadPdfDocument(data);
  await getPdfjs();
  const outputs: ConversionOutputFile[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    options.onProgress?.({
      phase: "rendering",
      percent: 5 + Math.floor((i / pdf.numPages) * 90),
    });
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not available.");
    await page.render({ canvasContext: ctx, viewport }).promise;
    const mime = format === "jpeg" ? "image/jpeg" : "image/png";
    const quality = options.quality ?? 0.92;
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Failed to encode image."))),
        mime,
        quality,
      );
    });
    const ext = format === "jpeg" ? "jpg" : "png";
    outputs.push({
      blob,
      mimeType: mime,
      suggestedFilename: `page-${i}.${ext}`,
    });
  }
  return outputs;
}

function blobOutput(
  bytes: Uint8Array,
  mimeType: string,
  suggestedFilename: string,
): ConversionOutputFile {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return {
    blob: new Blob([copy], { type: mimeType }),
    mimeType,
    suggestedFilename,
  };
}

function fail(
  started: number,
  message: string,
  code: ConversionResult["errorCode"],
): ConversionResult {
  return {
    success: false,
    outputs: [],
    durationMs: performance.now() - started,
    warnings: [],
    errorCode: code,
    errorMessage: message,
    processingLocation: "local",
    engineId: "pdf-engine",
  };
}

function cancelled(started: number): ConversionResult {
  return fail(started, "Conversion was cancelled.", "cancelled");
}
