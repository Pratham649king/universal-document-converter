"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackConversion } from "@udc/analytics";
import type { ConversionToolId } from "@udc/conversion-core";
import { inspectFile } from "@udc/file-inspector";
import { Download, Loader2, Shield, Upload, X } from "lucide-react";
import type { ToolDefinition } from "@/config/tools";
import { buildImageConversionOptions } from "@/lib/build-image-options";
import { buildPdfConversionOptions } from "@/lib/build-pdf-options";
import { convertForTool } from "@/lib/converter";
import { cn } from "@/lib/cn";
import {
  defaultImageFormState,
  ImageToolFields,
  toolNeedsImageFields,
  validateImageForm,
  type ImageToolFormState,
} from "@/components/converter/image-tool-fields";
import {
  defaultPdfFormState,
  PdfToolFields,
  toolNeedsPdfFields,
  validatePdfForm,
  type PdfToolFormState,
} from "@/components/converter/pdf-tool-fields";
import { useAccount } from "@/contexts/account-context";

type Phase = "idle" | "ready" | "converting" | "done" | "error";

interface ConverterToolProps {
  tool: ToolDefinition;
}

interface DownloadItem {
  url: string;
  name: string;
  mime: string;
  size: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sizeSummary(original: number, output: number): string {
  if (output < original) {
    const pct = Math.round((1 - output / original) * 100);
    return `${pct}% smaller than original`;
  }
  if (output > original) {
    const pct = Math.round((output / original - 1) * 100);
    return `${pct}% larger than original — try lower quality or another format`;
  }
  return "Same size as original";
}

export function ConverterTool({ tool }: ConverterToolProps) {
  const { recordConversion, status: accountStatus, configured: accountsOn } =
    useAccount();
  const [files, setFiles] = useState<File[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [originalBytes, setOriginalBytes] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [pdfForm, setPdfForm] = useState<PdfToolFormState>(defaultPdfFormState);
  const [pdfFieldError, setPdfFieldError] = useState<string | null>(null);
  const [pageCountHint, setPageCountHint] = useState<number | null>(null);
  const [imageForm, setImageForm] = useState<ImageToolFormState>(
    defaultImageFormState,
  );
  const [imageFieldError, setImageFieldError] = useState<string | null>(null);

  const downloadsRef = useRef<DownloadItem[]>([]);
  downloadsRef.current = downloads;

  const revokeDownloads = useCallback((items: DownloadItem[]) => {
    items.forEach((d) => URL.revokeObjectURL(d.url));
  }, []);

  useEffect(() => {
    return () => revokeDownloads(downloadsRef.current);
  }, [revokeDownloads]);

  const onPick = useCallback(
    async (list: FileList | null) => {
      if (!list?.length) return;
      const picked = Array.from(list);
      setError(null);
      setWarnings([]);
      revokeDownloads(downloadsRef.current);
      setDownloads([]);
      setOriginalBytes(null);
      setFiles(picked);
      setPdfForm(defaultPdfFormState);
      setImageForm(defaultImageFormState);
      setPdfFieldError(null);
      setImageFieldError(null);
      setPageCountHint(null);
      setPhase("ready");
    },
    [revokeDownloads],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    revokeDownloads(downloadsRef.current);
    setFiles([]);
    setPhase("idle");
    setProgress(0);
    setError(null);
    setWarnings([]);
    setDownloads([]);
    setOriginalBytes(null);
    setImageForm(defaultImageFormState);
    setImageFieldError(null);
  }, [revokeDownloads]);

  const convert = useCallback(async () => {
    if (!files.length) return;
    setPhase("converting");
    setProgress(0);
    setError(null);
    setWarnings([]);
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

    if (toolNeedsImageFields(tool)) {
      const validation = validateImageForm(tool.id, imageForm);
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
      ...buildImageConversionOptions(tool.id, imageForm),
    };
    if (tool.id === "rotate-pdf") {
      options.rotationDegrees = 90;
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

    void recordConversion({
      toolId: tool.id,
      inputFormat: firstInspection.detectedFormat,
      outputFormat: tool.category,
      sizeBucket: firstInspection.sizeBucket,
      durationMs: result.durationMs,
      success: result.success,
      engine: result.engineId ?? null,
    });

    if (!result.success) {
      setPhase("error");
      setError(result.errorMessage ?? "Conversion failed.");
      return;
    }

    setWarnings(result.warnings ?? []);
    const totalInput = files.reduce((sum, f) => sum + f.size, 0);
    setOriginalBytes(totalInput);

    const links = result.outputs.map((o) => ({
      url: URL.createObjectURL(o.blob),
      name: o.suggestedFilename,
      mime: o.mimeType,
      size: o.blob.size,
    }));
    setDownloads(links);
    setPhase("done");
    setProgress(100);
  }, [files, tool, pdfForm, pageCountHint, imageForm, recordConversion]);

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

  const showSizeCompare =
    tool.category === "image" &&
    originalBytes !== null &&
    downloads.length === 1 &&
    (tool.id === "compress-image" || tool.id === "resize-image");

  const outputBytes = downloads[0]?.size ?? 0;

  return (
    <div className="space-y-6">
      <div
        {...dropHandlers}
        role="region"
        aria-label={`File drop area for ${tool.title}`}
        className={cn(
          "relative rounded-2xl border-2 border-dashed border-stone-300 bg-white p-6 sm:p-8 text-center transition-colors",
          "hover:border-teal-600/50 focus-within:ring-2 focus-within:ring-teal-600/30",
        )}
      >
        <input
          ref={inputRef}
          id={`file-input-${tool.id}`}
          type="file"
          className="sr-only"
          accept={tool.accept}
          multiple={tool.multiple}
          aria-label={`Choose ${tool.multiple ? "files" : "file"} for ${tool.title}`}
          onChange={(e) => onPick(e.target.files)}
        />
        <Upload className="mx-auto h-10 w-10 text-teal-700" aria-hidden />
        <p className="mt-3 text-lg font-medium text-stone-900">
          Drop {tool.multiple ? "files" : "a file"} here
        </p>
        <p className="mt-1 text-sm text-stone-600">or</p>
        <button
          type="button"
          className="mt-3 rounded-full bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
          aria-controls={`file-input-${tool.id}`}
          onClick={() => inputRef.current?.click()}
        >
          Choose from device
        </button>
        {tool.privacyLocal && (
          <p
            className="mt-4 inline-flex items-center gap-1.5 text-xs text-teal-800 bg-teal-50 px-3 py-1 rounded-full"
            title="This tool runs entirely in your browser. Your file is not sent to our servers."
          >
            <Shield className="h-3.5 w-3.5" aria-hidden />
            Processed on your device — no upload required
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

      {files.length > 0 && toolNeedsImageFields(tool) && (
        <ImageToolFields
          tool={tool}
          form={imageForm}
          onChange={(next) => {
            setImageForm(next);
            setImageFieldError(validateImageForm(tool.id, next));
          }}
          error={imageFieldError}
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
                  ({formatBytes(f.size)})
                </span>
              </span>
              <button
                type="button"
                className="text-stone-400 hover:text-stone-700 min-h-[44px] min-w-[44px] flex items-center justify-center"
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
            (toolNeedsImageFields(tool) && !!imageFieldError) ||
            (["extract-pdf-pages", "delete-pdf-pages", "reorder-pdf"].includes(
              tool.id,
            ) &&
              pageCountHint === null)
          }
          onClick={convert}
          aria-busy={phase === "converting"}
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-white disabled:opacity-40 hover:bg-stone-800 min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
        >
          {phase === "converting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              <span>Converting… {progress}%</span>
            </>
          ) : (
            "Convert"
          )}
        </button>
        {(phase === "done" || phase === "error" || files.length) && (
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-stone-300 px-5 py-2.5 text-sm text-stone-700 hover:bg-stone-50 min-h-[44px]"
          >
            Convert another
          </button>
        )}
        {phase === "converting" && (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="rounded-full border border-red-200 px-5 py-2.5 text-sm text-red-700 hover:bg-red-50 min-h-[44px]"
          >
            Cancel
          </button>
        )}
      </div>

      {phase === "converting" && (
        <div
          className="h-2 rounded-full bg-stone-200 overflow-hidden"
          role="progressbar"
          aria-label="Conversion progress"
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
        <p
          className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      )}

      {warnings.length > 0 && (
        <ul className="space-y-2">
          {warnings.map((w) => (
            <li
              key={w}
              className="rounded-lg bg-amber-50 border border-amber-100 px-4 py-3 text-sm text-amber-900"
              role="status"
            >
              {w}
            </li>
          ))}
        </ul>
      )}

      {showSizeCompare && (
        <div className="rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-800 space-y-1">
          <p>
            <span className="text-stone-500">Original:</span>{" "}
            {formatBytes(originalBytes!)}
          </p>
          <p>
            <span className="text-stone-500">Output:</span>{" "}
            {formatBytes(outputBytes)}
          </p>
          <p className="font-medium">{sizeSummary(originalBytes!, outputBytes)}</p>
        </div>
      )}

      {phase === "done" &&
        accountStatus === "guest" &&
        accountsOn &&
        downloads.length > 0 && (
          <p className="text-sm text-stone-600 bg-stone-50 border border-stone-200 rounded-lg px-4 py-3">
            Optional:{" "}
            <Link href="/account/sign-in" className="text-teal-800 hover:underline">
              create an account
            </Link>{" "}
            to save tool preferences and metadata-only history. Your download is
            ready — nothing is blocked.
          </p>
        )}

      {downloads.length > 0 && (
        <div className="space-y-2" aria-live="polite">
          <p className="text-sm font-medium text-stone-800">Download</p>
          {downloads.map((d) => (
            <a
              key={d.url}
              href={d.url}
              download={d.name}
              className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900 hover:bg-teal-100 min-h-[44px]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">{d.name}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
