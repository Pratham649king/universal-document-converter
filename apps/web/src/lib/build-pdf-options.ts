import type { ConversionOptions, ConversionToolId } from "@udc/conversion-core";
import type { PdfToolFormState } from "@/components/converter/pdf-tool-fields";

export function buildPdfConversionOptions(
  toolId: ConversionToolId,
  form: PdfToolFormState,
): ConversionOptions {
  const base: ConversionOptions = {};

  switch (toolId) {
    case "extract-pdf-pages":
    case "delete-pdf-pages":
      return { ...base, pageRangeSpec: form.pageRangeSpec };
    case "reorder-pdf":
      return { ...base, pageOrder: form.pageOrder };
    case "add-watermark":
      return {
        ...base,
        watermarkText: form.watermarkText,
        watermarkOpacity: form.watermarkOpacity,
        watermarkFontSize: form.watermarkFontSize,
        watermarkPosition: form.watermarkPosition,
      };
    case "add-page-numbers":
      return {
        ...base,
        pageNumberStart: form.pageNumberStart,
        pageNumberFontSize: form.pageNumberFontSize,
        pageNumberPosition: form.pageNumberPosition,
      };
    case "edit-pdf-metadata":
      return {
        ...base,
        pdfTitle: form.pdfTitle,
        pdfAuthor: form.pdfAuthor,
        pdfSubject: form.pdfSubject,
        pdfKeywords: form.pdfKeywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
      };
    default:
      return base;
  }
}
