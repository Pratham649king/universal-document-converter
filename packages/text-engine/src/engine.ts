import { inspectFile } from "@udc/file-inspector";
import type {
  ConversionEngine,
  ConversionInput,
  ConversionOptions,
  ConversionResult,
  ConversionToolId,
} from "@udc/conversion-core";
import { PDFDocument, StandardFonts } from "pdf-lib";

const TEXT_TOOLS: ConversionToolId[] = ["txt-to-pdf"];

export const textEngine: ConversionEngine = {
  id: "text-engine",
  version: "0.0.1",
  supports(toolId: ConversionToolId) {
    return TEXT_TOOLS.includes(toolId);
  },
  convert(input, options) {
    return run(input, options);
  },
};

async function run(
  input: ConversionInput,
  options: ConversionOptions,
): Promise<ConversionResult> {
  const started = performance.now();
  const file = input.files[0];
  if (!file) {
    return fail(started, "No file provided.", "invalid_input");
  }

  const inspection = await inspectFile(file, { expectedFormats: ["text"] });
  if (!inspection.ok) {
    const relaxed = await inspectFile(file);
    if (!relaxed.ok || relaxed.detectedFormat !== "text") {
      return fail(
        started,
        "Please upload a plain text (.txt) file.",
        "invalid_input",
      );
    }
  }

  try {
    const text = await file.text();
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const fontSize = 11;
    const margin = 50;
    const pageWidth = 595;
    const pageHeight = 842;
    const maxWidth = pageWidth - margin * 2;
    let page = doc.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;

    const lines = wrapText(text, font, fontSize, maxWidth);
    for (const line of lines) {
      if (y < margin) {
        page = doc.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin;
      }
      page.drawText(line, { x: margin, y, size: fontSize, font });
      y -= fontSize * 1.4;
    }

    options.onProgress?.({ phase: "done", percent: 100 });
    const bytes = await doc.save();
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return {
      success: true,
      outputs: [
        {
          blob: new Blob([copy], { type: "application/pdf" }),
          mimeType: "application/pdf",
          suggestedFilename: "document.pdf",
        },
      ],
      durationMs: performance.now() - started,
      warnings: [],
      processingLocation: "local",
      engineId: "text-engine",
    };
  } catch {
    return fail(started, "Could not create PDF from text.", "conversion_failed");
  }
}

function wrapText(
  text: string,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  size: number,
  maxWidth: number,
): string[] {
  const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  for (const para of paragraphs) {
    if (para.trim() === "") {
      out.push("");
      continue;
    }
    const words = para.split(/\s+/);
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(test, size) <= maxWidth) {
        line = test;
      } else {
        if (line) out.push(line);
        line = word;
      }
    }
    if (line) out.push(line);
  }
  return out;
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
    engineId: "text-engine",
  };
}
