"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { inspectFile } from "@udc/file-inspector";
import { ArrowRight, Upload } from "lucide-react";
import { getSuggestedTools } from "@/config/tool-discovery";
import type { ToolDefinition } from "@/config/tools";

export function HomeDropzone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [suggestions, setSuggestions] = useState<ToolDefinition[]>([]);
  const [fileLabel, setFileLabel] = useState<string | null>(null);
  const [inspectError, setInspectError] = useState<string | null>(null);

  const onFiles = useCallback(async (list: FileList | null) => {
    setInspectError(null);
    setSuggestions([]);
    setFileLabel(null);
    const file = list?.[0];
    if (!file) return;
    setFileLabel(file.name);
    const inspection = await inspectFile(file);
    if (!inspection.ok) {
      setInspectError(
        inspection.errorMessage ?? "We could not recognize this file type.",
      );
      return;
    }
    const tools = getSuggestedTools(inspection.detectedFormat);
    setSuggestions(tools);
  }, []);

  return (
    <div className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
      <h2 className="text-lg font-semibold text-stone-900">
        Drop a file to see matching tools
      </h2>
      <p className="mt-1 text-sm text-stone-600">
        No upload — we only read the file type on your device to suggest conversions.
      </p>
      <div
        className="mt-4 rounded-xl border-2 border-dashed border-stone-300 p-6 text-center hover:border-teal-600/40 transition-colors"
        role="region"
        aria-label="Drop a file to detect matching tools"
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDrop={(e) => {
          e.preventDefault();
          onFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          id="home-file-input"
          type="file"
          className="sr-only"
          aria-label="Choose a file to suggest conversion tools"
          onChange={(e) => onFiles(e.target.files)}
        />
        <Upload className="mx-auto h-8 w-8 text-teal-700" aria-hidden />
        <button
          type="button"
          className="mt-3 rounded-full bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 min-h-[44px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
          aria-controls="home-file-input"
          onClick={() => inputRef.current?.click()}
        >
          Choose a file
        </button>
      </div>
      {fileLabel && (
        <p className="mt-3 text-sm text-stone-700">
          Selected: <span className="font-medium">{fileLabel}</span>
        </p>
      )}
      {inspectError && (
        <p className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2" role="alert">
          {inspectError}
        </p>
      )}
      {suggestions.length > 0 && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {suggestions.map((tool) => (
            <li key={tool.id}>
              <Link
                href={tool.path}
                className="flex items-center justify-between rounded-lg border border-stone-200 px-3 py-3 text-sm hover:border-teal-600/40 hover:bg-teal-50/50 min-h-[44px]"
              >
                <span className="font-medium text-stone-900">{tool.title}</span>
                <ArrowRight className="h-4 w-4 text-stone-400" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
