import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
  deletePagesFromFile,
  extractPagesFromFile,
  editMetadataOnFile,
} from "./page-ops.js";

async function makeTestPdf(pageCount: number): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([400, 500]);
    page.drawText(`Page ${i + 1}`, { x: 50, y: 400, size: 12, font });
  }
  const bytes = await doc.save();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new File([copy], "test.pdf", { type: "application/pdf" });
}

async function loadPageCount(file: File): Promise<number> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf);
  return doc.getPageCount();
}

describe("pdf page operations", () => {
  it("extracts selected pages", async () => {
    const src = await makeTestPdf(4);
    const out = await extractPagesFromFile(src, { pageRangeSpec: "1,3-4" });
    expect(out.mimeType).toBe("application/pdf");
    const count = await loadPageCount(
      new File([await out.blob.arrayBuffer()], "out.pdf", {
        type: "application/pdf",
      }),
    );
    expect(count).toBe(3);
  });

  it("deletes pages but not all", async () => {
    const src = await makeTestPdf(3);
    const out = await deletePagesFromFile(src, { pageRangeSpec: "2" });
    const count = await loadPageCount(
      new File([await out.blob.arrayBuffer()], "out.pdf", {
        type: "application/pdf",
      }),
    );
    expect(count).toBe(2);
  });

  it("rejects deleting every page", async () => {
    const src = await makeTestPdf(2);
    await expect(
      deletePagesFromFile(src, { pageRangeSpec: "1-2" }),
    ).rejects.toThrow(/every page/i);
  });

  it("writes metadata", async () => {
    const src = await makeTestPdf(1);
    const out = await editMetadataOnFile(src, {
      pdfTitle: "Synth",
      pdfAuthor: "Test",
    });
    const doc = await PDFDocument.load(await out.blob.arrayBuffer());
    expect(doc.getTitle()).toBe("Synth");
    expect(doc.getAuthor()).toBe("Test");
  });
});
