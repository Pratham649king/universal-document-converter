import { PDFDocument } from "pdf-lib";

export async function loadPdfFromFile(file: File): Promise<PDFDocument> {
  const bytes = await file.arrayBuffer();
  return PDFDocument.load(bytes, { ignoreEncryption: false });
}

export async function getPdfPageCount(file: File): Promise<number> {
  const doc = await loadPdfFromFile(file);
  return doc.getPageCount();
}
