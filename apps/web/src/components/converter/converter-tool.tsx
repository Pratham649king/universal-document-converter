"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { trackConversion } from "@udc/analytics";
import type { ConversionToolId } from "@udc/conversion-core";
import { inspectFile } from "@udc/file-inspector";
import { Download, Loader2, Shield, Upload, X } from "lucide-react";
import type { ToolDefinition } from "@/config/tools";
import { buildPdfConversionOptions } from "@/lib/build-pdf-options";
import { convertForTool } from "@/lib/converter";
import { cn } from "@/lib/cn";
import {
  defaultPdfFormState,
  PdfToolFields,
  toolNeedsPdfFields,
  validatePdfForm,
  type PdfToolFormState,
} from "@/components/converter/pdf-tool-fields";

type Phase = "idle" | "ready" | "converting" | "done" | "error";

interface ConverterToolProps {
  tool: ToolDefinition;
}

export function ConverterTool({ tool }: ConverterToolProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [downloads, setDownloads] = useState<
    { url: string; name: string; mime: string }[]
  >([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [pdfForm, setPdfForm] = useState<PdfToolFormState>(defaultPdfFormState);
  const [pdfFieldError, setPdfFieldError] = useState<string | null>(null);
  const [pageCountHint, setPageCountHint] = useState<number | null>(null);

  const onPick = useCallback(
    async (list: FileList | null) => {
      if (!list?.length) return;
      const picked = Array.from(list);
      setError(null);
      setDownloads((prev) => {
        prev.forEach((d) => URL.revokeObjectURL(d.url));
        return [];
      });
      setFiles(picked);
      setPdfForm(defaultPdfFormState);
      setPdfFieldError(null);
      setPageCountHint(null);
      setPhase("ready");
    },
    [],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setFiles([]);
    setPhase("idle");
    setProgress(0);
    setError(null);
    setDownloads((prev) => {
      prev.forEach((d) => URL.revokeObjectURL(d.url));
      return [];
    });
  }, []);

  const convert = useCallback(async () => {
    if (!files.length) return;
    setPhase("converting");
    setProgress(0);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;

    for (const f of files) {
      const inspection = await inspectFile(f);
      if (!inspection.ok) {
        setPhase("error");
        setError(inspection.errorMessage ?? "Unsupported file.");
        return;
      }
    }

    if (toolNeedsPdfFields(tool)) {
      const validation = validatePdfForm(tool.id, pdfForm, pageCountHint);
      if (validation) {
        setPhase("error");
        setError(validation);
        return;
      }
    }

    const options: Record<string, unknown> = {
      signal: controller.signal,
      onProgress: (p: { percent: number }) => setProgress(p.percent),
      ...buildPdfConversionOptions(tool.id, pdfForm),
    };
    if (tool.id === "rotate-pdf") {
      options.rotationDegrees = 90;
    }
    if (tool.id === "compress-image") {
      options.quality = 0.75;
    }
    if (tool.id === "resize-image") {
      options.maxWidth = 1920;
      options.maxHeight = 1920;
    }

    const result = await convertForTool(
      tool,
      { files, toolId: tool.id as ConversionToolId },
      options,
    );

    const firstInspection = await inspectFile(files[0]);
    trackConversion({
      toolId: tool.id,
      success: result.success,
      durationMs: result.durationMs,
      inputFormat: firstInspection.detectedFormat,
      outputFormat: tool.category,
      sizeBucket: firstInspection.sizeBucket,
      engineId: result.engineId,
      errorCode: result.errorCode,
    });

    if (!result.success) {
      setPhase("error");
      setError(result.errorMessage ?? "Conversion failed.");
      return;
    }

    const links = result.outputs.map((o) => ({
      url: URL.createObjectURL(o.blob),
      name: o.suggestedFilename,
      mime: o.mimeType,
    }));
    setDownloads(links);
    setPhase("done");
    setProgress(100);
  }, [files, tool, pdfForm, pageCountHint]);

  const dropHandlers = useMemo(
    () => ({
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        onPick(e.dataTransfer.files);
      },
    }),
    [onPick],
  );

  return (
    <div className="space-y-6">
      <div
        {...dropHandlers}
        className={cn(
          "relative rounded-2xl border-2 border-dashed border-stone-300 bg-white p-8 text-center transition-colors",
          "hover:border-teal-600/50 focus-within:ring-2 focus-within:ring-teal-600/30",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept={tool.accept}
          multiple={tool.multiple}
          onChange={(e) => onPick(e.target.files)}
        />
        <Upload className="mx-auto h-10 w-10 text-teal-700" aria-hidden />
        <p className="mt-3 text-lg font-medium text-stone-900">
          Drop {tool.multiple ? "files" : "a file"} here
        </p>
        <p className="mt-1 text-sm text-stone-500">or</p>
        <button
          type="button"
          className="mt-3 rounded-full bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
          onClick={() => inputRef.current?.click()}
        >
          Choose from device
        </button>
        {tool.privacyLocal && (
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-teal-800 bg-teal-50 px-3 py-1 rounded-full">
            <Shield className="h-3.5 w-3.5" aria-hidden />
            Processed in your browser — not uploaded
          </p>
        )}
      </div>

      {files.length > 0 && toolNeedsPdfFields(tool) && (
        <PdfToolFields
          tool={tool}
          file={files[0] ?? null}
          form={pdfForm}
          onChange={setPdfForm}
          validationError={pdfFieldError}
          onValidationError={setPdfFieldError}
          onPageCount={setPageCountHint}
        />
      )}

      {files.length > 0 && (
        <ul className="rounded-xl border border-stone-200 bg-white divide-y divide-stone-100">
          {files.map((f) => (
            <li
              key={`${f.name}-${f.size}`}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <span className="truncate text-stone-800">
                {f.name}{" "}
                <span className="text-stone-400">
                  ({(f.size / 1024).toFixed(1)} KB)
                </span>
              </span>
              <button
                type="button"
                className="text-stone-400 hover:text-stone-700"
                aria-label="Remove file"
                onClick={reset}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={
            phase === "converting" ||
            !files.length ||
            (toolNeedsPdfFields(tool) && !!pdfFieldError) ||
            (["extract-pdf-pages", "delete-pdf-pages", "reorder-pdf"].includes(
              tool.id,
            ) &&
              pageCountHint === null)
          }
          onClick={convert}
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-white disabled:opacity-40 hover:bg-stone-800"
        >
          {phase === "converting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Converting… {progress}%
            </>
          ) : (
            "Convert"
          )}
        </button>
        {(phase === "done" || phase === "error" || files.length) && (
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-stone-300 px-5 py-2.5 text-sm text-stone-700 hover:bg-stone-50"
          >
            Start over
          </button>
        )}
        {phase === "converting" && (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="rounded-full border border-red-200 px-5 py-2.5 text-sm text-red-700 hover:bg-red-50"
          >
            Cancel
          </button>
        )}
      </div>

      {phase === "converting" && (
        <div
          className="h-2 rounded-full bg-stone-200 overflow-hidden"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-teal-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {downloads.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-stone-800">Download</p>
          {downloads.map((d) => (
            <a
              key={d.url}
              href={d.url}
              download={d.name}
              className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900 hover:bg-teal-100"
            >
              <Download className="h-4 w-4" aria-hidden />
              {d.name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
