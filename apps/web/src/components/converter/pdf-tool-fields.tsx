"use client";

import type { ConversionToolId } from "@udc/conversion-core";
import {
  parsePageRange,
  validatePagesInDocument,
  validateReorderOrder,
  wouldDeleteAllPages,
} from "@udc/conversion-core";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { ToolDefinition } from "@/config/tools";
import { cn } from "@/lib/cn";

export interface PdfToolFormState {
  pageRangeSpec: string;
  pageOrder: number[];
  watermarkText: string;
  watermarkOpacity: number;
  watermarkFontSize: number;
  watermarkPosition: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  pageNumberStart: number;
  pageNumberFontSize: number;
  pageNumberPosition: "bottom-center" | "bottom-left" | "bottom-right" | "top-center";
  pdfTitle: string;
  pdfAuthor: string;
  pdfSubject: string;
  pdfKeywords: string;
}

export const defaultPdfFormState: PdfToolFormState = {
  pageRangeSpec: "1",
  pageOrder: [],
  watermarkText: "CONFIDENTIAL",
  watermarkOpacity: 0.35,
  watermarkFontSize: 48,
  watermarkPosition: "center",
  pageNumberStart: 1,
  pageNumberFontSize: 10,
  pageNumberPosition: "bottom-center",
  pdfTitle: "",
  pdfAuthor: "",
  pdfSubject: "",
  pdfKeywords: "",
};

const PDF_OPTION_TOOLS: ConversionToolId[] = [
  "extract-pdf-pages",
  "delete-pdf-pages",
  "reorder-pdf",
  "add-watermark",
  "add-page-numbers",
  "edit-pdf-metadata",
];

export function toolNeedsPdfFields(tool: ToolDefinition): boolean {
  return PDF_OPTION_TOOLS.includes(tool.id);
}

export function validatePdfForm(
  toolId: ConversionToolId,
  form: PdfToolFormState,
  pageCount: number | null,
): string | null {
  if (toolId === "extract-pdf-pages" || toolId === "delete-pdf-pages") {
    const parsed = parsePageRange(form.pageRangeSpec);
    if (!parsed.ok) return parsed.message;
    if (pageCount === null) return "Load a PDF to validate pages.";
    const err = validatePagesInDocument(parsed.pages, pageCount);
    if (err) return err.message;
    if (
      toolId === "delete-pdf-pages" &&
      wouldDeleteAllPages(parsed.pages, pageCount)
    ) {
      return "Cannot delete every page. Leave at least one page.";
    }
    return null;
  }
  if (toolId === "reorder-pdf") {
    if (pageCount === null) return "Load a PDF to set page order.";
    const err = validateReorderOrder(form.pageOrder, pageCount);
    return err?.message ?? null;
  }
  if (toolId === "edit-pdf-metadata") {
    if (
      !form.pdfTitle.trim() &&
      !form.pdfAuthor.trim() &&
      !form.pdfSubject.trim() &&
      !form.pdfKeywords.trim()
    ) {
      return "Enter at least one metadata field.";
    }
  }
  return null;
}

interface PdfToolFieldsProps {
  tool: ToolDefinition;
  file: File | null;
  form: PdfToolFormState;
  onChange: (next: PdfToolFormState) => void;
  validationError: string | null;
  onValidationError: (msg: string | null) => void;
  onPageCount?: (count: number | null) => void;
}

export function PdfToolFields({
  tool,
  file,
  form,
  onChange,
  validationError,
  onValidationError,
  onPageCount,
}: PdfToolFieldsProps) {
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [loadingPages, setLoadingPages] = useState(false);

  useEffect(() => {
    if (!file || !toolNeedsPdfFields(tool)) {
      setPageCount(null);
      onPageCount?.(null);
      return;
    }
    let cancelled = false;
    setLoadingPages(true);
    void (async () => {
      try {
        const { getPdfPageCount } = await import("@udc/pdf-engine");
        const count = await getPdfPageCount(file);
        if (cancelled) return;
        setPageCount(count);
        onPageCount?.(count);
        if (tool.id === "reorder-pdf") {
          onChange({
            ...defaultPdfFormState,
            pageOrder: Array.from({ length: count }, (_, i) => i + 1),
          });
        }
      } catch {
        if (!cancelled) onValidationError("Could not read PDF page count.");
      } finally {
        if (!cancelled) setLoadingPages(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file, tool, onChange, onPageCount, onValidationError]);

  useEffect(() => {
    if (!toolNeedsPdfFields(tool)) return;
    onValidationError(validatePdfForm(tool.id, form, pageCount));
  }, [tool, form, pageCount, onValidationError]);

  const patch = useCallback(
    (partial: Partial<PdfToolFormState>) => {
      onChange({ ...form, ...partial });
    },
    [form, onChange],
  );

  if (!toolNeedsPdfFields(tool)) return null;

  const labelClass = "block text-sm font-medium text-stone-800 mb-1";
  const inputClass =
    "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-600/40";

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-4">
      <h2 className="text-sm font-semibold text-stone-900">Tool options</h2>
      {loadingPages && (
        <p className="text-sm text-stone-500" role="status">Reading PDF…</p>
      )}
      {pageCount !== null && (
        <p className="text-xs text-stone-500">{pageCount} pages detected</p>
      )}

      {(tool.id === "extract-pdf-pages" || tool.id === "delete-pdf-pages") && (
        <div>
          <label className={labelClass} htmlFor="page-range">
            Pages to {tool.id === "extract-pdf-pages" ? "extract" : "delete"}
          </label>
          <input
            id="page-range"
            className={inputClass}
            value={form.pageRangeSpec}
            onChange={(e) => patch({ pageRangeSpec: e.target.value })}
            placeholder="e.g. 1,3-5,8"
            aria-describedby="page-range-hint"
          />
          <p id="page-range-hint" className="mt-1 text-xs text-stone-500">
            Use commas and ranges (1, 3-5, 8).
          </p>
        </div>
      )}

      {tool.id === "reorder-pdf" && pageCount !== null && form.pageOrder.length > 0 && (
        <div>
          <p className={labelClass}>Page order (first → last in output)</p>
          <ul className="space-y-2" aria-label="Page order">
            {form.pageOrder.map((pageNum, index) => (
              <li
                key={`${pageNum}-${index}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 px-3 py-2"
              >
                <span className="text-sm">
                  Position {index + 1}: Page {pageNum}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className={cn(
                      "rounded-md border border-stone-300 p-2 hover:bg-stone-50",
                      index === 0 && "opacity-40",
                    )}
                    disabled={index === 0}
                    aria-label={`Move page ${pageNum} up`}
                    onClick={() => {
                      const next = [...form.pageOrder];
                      const tmp = next[index - 1];
                      next[index - 1] = next[index];
                      next[index] = tmp;
                      patch({ pageOrder: next });
                    }}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "rounded-md border border-stone-300 p-2 hover:bg-stone-50",
                      index === form.pageOrder.length - 1 && "opacity-40",
                    )}
                    disabled={index === form.pageOrder.length - 1}
                    aria-label={`Move page ${pageNum} down`}
                    onClick={() => {
                      const next = [...form.pageOrder];
                      const tmp = next[index + 1];
                      next[index + 1] = next[index];
                      next[index] = tmp;
                      patch({ pageOrder: next });
                    }}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tool.id === "add-watermark" && (
        <>
          <div>
            <label className={labelClass} htmlFor="wm-text">Watermark text</label>
            <input
              id="wm-text"
              className={inputClass}
              value={form.watermarkText}
              onChange={(e) => patch({ watermarkText: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="wm-opacity">Opacity</label>
              <input
                id="wm-opacity"
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={form.watermarkOpacity}
                onChange={(e) =>
                  patch({ watermarkOpacity: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="wm-size">Font size</label>
              <input
                id="wm-size"
                type="number"
                min={12}
                max={120}
                className={inputClass}
                value={form.watermarkFontSize}
                onChange={(e) =>
                  patch({ watermarkFontSize: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="wm-pos">Position</label>
            <select
              id="wm-pos"
              className={inputClass}
              value={form.watermarkPosition}
              onChange={(e) =>
                patch({
                  watermarkPosition: e.target.value as PdfToolFormState["watermarkPosition"],
                })
              }
            >
              <option value="center">Center (diagonal)</option>
              <option value="top-left">Top left</option>
              <option value="top-right">Top right</option>
              <option value="bottom-left">Bottom left</option>
              <option value="bottom-right">Bottom right</option>
            </select>
          </div>
        </>
      )}

      {tool.id === "add-page-numbers" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="pn-start">Start at</label>
              <input
                id="pn-start"
                type="number"
                min={1}
                className={inputClass}
                value={form.pageNumberStart}
                onChange={(e) =>
                  patch({ pageNumberStart: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="pn-size">Font size</label>
              <input
                id="pn-size"
                type="number"
                min={6}
                max={24}
                className={inputClass}
                value={form.pageNumberFontSize}
                onChange={(e) =>
                  patch({ pageNumberFontSize: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="pn-pos">Position</label>
            <select
              id="pn-pos"
              className={inputClass}
              value={form.pageNumberPosition}
              onChange={(e) =>
                patch({
                  pageNumberPosition: e.target.value as PdfToolFormState["pageNumberPosition"],
                })
              }
            >
              <option value="bottom-center">Bottom center</option>
              <option value="bottom-left">Bottom left</option>
              <option value="bottom-right">Bottom right</option>
              <option value="top-center">Top center</option>
            </select>
          </div>
        </>
      )}

      {tool.id === "edit-pdf-metadata" && (
        <div className="space-y-3">
          {(
            [
              ["pdfTitle", "Title"],
              ["pdfAuthor", "Author"],
              ["pdfSubject", "Subject"],
              ["pdfKeywords", "Keywords (comma-separated)"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className={labelClass} htmlFor={key}>{label}</label>
              <input
                id={key}
                className={inputClass}
                value={form[key]}
                onChange={(e) => patch({ [key]: e.target.value })}
              />
            </div>
          ))}
        </div>
      )}

      {validationError && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2" role="alert">
          {validationError}
        </p>
      )}
    </div>
  );
}
