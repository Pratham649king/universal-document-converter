"use client";

import type { ConversionToolId } from "@udc/conversion-core";
import { validateResizeInput } from "@udc/image-engine";
import type { ToolDefinition } from "@/config/tools";

export interface ImageToolFormState {
  quality: number;
  outputFormat: "auto" | "jpeg" | "png" | "webp";
  width?: number;
  height?: number;
  preserveAspectRatio: boolean;
}

export const defaultImageFormState: ImageToolFormState = {
  quality: 0.75,
  outputFormat: "auto",
  preserveAspectRatio: true,
};

const IMAGE_OPTION_TOOLS: ConversionToolId[] = [
  "compress-image",
  "resize-image",
];

export function toolNeedsImageFields(tool: ToolDefinition): boolean {
  return IMAGE_OPTION_TOOLS.includes(tool.id);
}

export function validateImageForm(
  toolId: ConversionToolId,
  form: ImageToolFormState,
): string | null {
  if (toolId === "resize-image") {
    return validateResizeInput(form.width, form.height);
  }
  if (form.quality < 0.05 || form.quality > 1) {
    return "Quality must be between 5% and 100%.";
  }
  return null;
}

interface ImageToolFieldsProps {
  tool: ToolDefinition;
  form: ImageToolFormState;
  onChange: (next: ImageToolFormState) => void;
  error: string | null;
}

export function ImageToolFields({
  tool,
  form,
  onChange,
  error,
}: ImageToolFieldsProps) {
  if (!toolNeedsImageFields(tool)) return null;

  const labelClass = "block text-sm font-medium text-stone-800 mb-1";
  const inputClass =
    "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600/40";

  const patch = (partial: Partial<ImageToolFormState>) =>
    onChange({ ...form, ...partial });

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-4">
      <h2 className="text-sm font-semibold text-stone-900">Options</h2>

      <div>
        <label className={labelClass} htmlFor="img-quality">
          Quality ({Math.round(form.quality * 100)}%)
        </label>
        <input
          id="img-quality"
          type="range"
          min={0.05}
          max={1}
          step={0.05}
          value={form.quality}
          onChange={(e) => patch({ quality: Number(e.target.value) })}
          className="w-full min-h-[44px]"
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="img-format">Output format</label>
        <select
          id="img-format"
          className={inputClass}
          value={form.outputFormat}
          onChange={(e) =>
            patch({
              outputFormat: e.target.value as ImageToolFormState["outputFormat"],
            })
          }
        >
          <option value="auto">Same as input (when possible)</option>
          <option value="jpeg">JPG</option>
          <option value="png">PNG</option>
          <option value="webp">WebP</option>
        </select>
      </div>

      {tool.id === "resize-image" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="img-w">Width (px)</label>
              <input
                id="img-w"
                type="number"
                min={1}
                max={8192}
                placeholder="e.g. 1200"
                className={inputClass}
                value={form.width ?? ""}
                onChange={(e) =>
                  patch({
                    width: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="img-h">Height (px)</label>
              <input
                id="img-h"
                type="number"
                min={1}
                max={8192}
                placeholder="e.g. 800"
                className={inputClass}
                value={form.height ?? ""}
                onChange={(e) =>
                  patch({
                    height: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-stone-700 min-h-[44px]">
            <input
              type="checkbox"
              checked={form.preserveAspectRatio}
              onChange={(e) => patch({ preserveAspectRatio: e.target.checked })}
              className="h-4 w-4 rounded border-stone-300"
            />
            Preserve aspect ratio
          </label>
        </>
      )}

      {error && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2" role="alert">
          {error}
        </p>
      )}

      <p className="text-xs text-stone-500">
        Compression does not always reduce file size (e.g. already-optimized PNG).
      </p>
    </div>
  );
}
