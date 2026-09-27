import type { ConversionOptions } from "@udc/conversion-core";
import {
  parsePageRange,
  validatePagesInDocument,
  validateReorderOrder,
  wouldDeleteAllPages,
} from "@udc/conversion-core";
import { PDFDocument, StandardFonts, degrees, rgb, type PDFPage } from "pdf-lib";
import { loadPdfFromFile } from "./pdf-load.js";
import type { ConversionOutputFile } from "@udc/conversion-core";

export function resolvePageNumbers(
  options: ConversionOptions,
  pageCount: number,
): number[] {
  if (options.pageNumbers?.length) {
    const err = validatePagesInDocument(options.pageNumbers, pageCount);
    if (err) throw new Error(err.message);
    return options.pageNumbers;
  }
  if (options.pageRangeSpec) {
    const parsed = parsePageRange(options.pageRangeSpec);
    if (!parsed.ok) throw new Error(parsed.message);
    const err = validatePagesInDocument(parsed.pages, pageCount);
    if (err) throw new Error(err.message);
    return parsed.pages;
  }
  throw new Error("No pages specified.");
}

export async function extractPagesFromFile(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const src = await loadPdfFromFile(file);
  const count = src.getPageCount();
  const nums = resolvePageNumbers(options, count);
  const indices = nums.map((n) => n - 1);
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(src, indices);
  for (const p of pages) doc.addPage(p);
  const out = await doc.save();
  return blobOutput(out, "extracted.pdf");
}

export async function deletePagesFromFile(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const src = await loadPdfFromFile(file);
  const count = src.getPageCount();
  const nums = resolvePageNumbers(options, count);
  if (wouldDeleteAllPages(nums, count)) {
    throw new Error("Cannot delete every page. Leave at least one page.");
  }
  const toDelete = new Set(nums);
  const keep: number[] = [];
  for (let i = 0; i < count; i++) {
    if (!toDelete.has(i + 1)) keep.push(i);
  }
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(src, keep);
  for (const p of pages) doc.addPage(p);
  const out = await doc.save();
  return blobOutput(out, "edited.pdf");
}

export async function reorderPagesFromFile(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const order = options.pageOrder;
  if (!order?.length) throw new Error("Page order is required.");
  const src = await loadPdfFromFile(file);
  const count = src.getPageCount();
  const err = validateReorderOrder(order, count);
  if (err) throw new Error(err.message);
  const indices = order.map((n) => n - 1);
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(src, indices);
  for (const p of pages) doc.addPage(p);
  const out = await doc.save();
  return blobOutput(out, "reordered.pdf");
}

type WatermarkPosition = NonNullable<ConversionOptions["watermarkPosition"]>;

function watermarkCoords(
  position: WatermarkPosition,
  width: number,
  height: number,
  textWidth: number,
  fontSize: number,
): { x: number; y: number } {
  const margin = 36;
  switch (position) {
    case "top-left":
      return { x: margin, y: height - margin - fontSize };
    case "top-right":
      return { x: width - margin - textWidth, y: height - margin - fontSize };
    case "bottom-left":
      return { x: margin, y: margin };
    case "bottom-right":
      return { x: width - margin - textWidth, y: margin };
    default:
      return { x: width / 2 - textWidth / 2, y: height / 2 };
  }
}

type PageNumberPosition = NonNullable<ConversionOptions["pageNumberPosition"]>;

function pageNumberCoords(
  position: PageNumberPosition,
  page: PDFPage,
  text: string,
  fontSize: number,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
): { x: number; y: number } {
  const { width, height } = page.getSize();
  const textWidth = font.widthOfTextAtSize(text, fontSize);
  const margin = 24;
  switch (position) {
    case "bottom-left":
      return { x: margin, y: margin };
    case "bottom-right":
      return { x: width - margin - textWidth, y: margin };
    case "top-center":
      return { x: width / 2 - textWidth / 2, y: height - margin - fontSize };
    default:
      return { x: width / 2 - textWidth / 2, y: margin };
  }
}

export async function addPageNumbersToFile(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const start = options.pageNumberStart ?? 1;
  const fontSize = options.pageNumberFontSize ?? 10;
  const position = options.pageNumberPosition ?? "bottom-center";
  const doc = await loadPdfFromFile(file);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.getPages().forEach((page, idx) => {
    const text = String(start + idx);
    const { x, y } = pageNumberCoords(position, page, text, fontSize, font);
    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });
  });
  const out = await doc.save();
  return blobOutput(out, "numbered.pdf");
}

export async function addWatermarkToFile(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const text = options.watermarkText?.trim() || "DRAFT";
  const opacity = clamp(options.watermarkOpacity ?? 0.35, 0.05, 1);
  const fontSize = options.watermarkFontSize ?? 48;
  const position = options.watermarkPosition ?? "center";
  const doc = await loadPdfFromFile(file);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const textWidth = font.widthOfTextAtSize(text, fontSize);
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const { x, y } = watermarkCoords(position, width, height, textWidth, fontSize);
    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.55, 0.55, 0.55),
      rotate: position === "center" ? degrees(45) : degrees(0),
      opacity,
    });
  }
  const out = await doc.save();
  return blobOutput(out, "watermarked.pdf");
}

export async function editMetadataOnFile(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const doc = await loadPdfFromFile(file);
  if (options.pdfTitle?.trim()) doc.setTitle(options.pdfTitle.trim());
  if (options.pdfAuthor?.trim()) doc.setAuthor(options.pdfAuthor.trim());
  if (options.pdfSubject?.trim()) doc.setSubject(options.pdfSubject.trim());
  if (options.pdfKeywords?.length) {
    doc.setKeywords(
      options.pdfKeywords.map((k) => k.trim()).filter(Boolean),
    );
  }
  const hasAny =
    options.pdfTitle?.trim() ||
    options.pdfAuthor?.trim() ||
    options.pdfSubject?.trim() ||
    options.pdfKeywords?.some((k) => k.trim());
  if (!hasAny) {
    throw new Error("Enter at least one metadata field to update.");
  }
  const out = await doc.save();
  return blobOutput(out, "metadata.pdf");
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function blobOutput(bytes: Uint8Array, name: string): ConversionOutputFile {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return {
    blob: new Blob([copy], { type: "application/pdf" }),
    mimeType: "application/pdf",
    suggestedFilename: name,
  };
}
