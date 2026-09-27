import type { DetectedFormat } from "@udc/file-inspector";
import type { ConversionToolId } from "@udc/conversion-core";
import { getSupportedTools, type ToolDefinition } from "@/config/tools";

const SUGGESTIONS: Partial<Record<DetectedFormat, ConversionToolId[]>> = {
  pdf: [
    "merge-pdf",
    "split-pdf",
    "pdf-to-jpg",
    "pdf-to-png",
    "pdf-to-txt",
    "rotate-pdf",
    "extract-pdf-pages",
  ],
  jpeg: [
    "jpg-to-pdf",
    "jpg-to-png",
    "jpg-to-webp",
    "compress-image",
    "resize-image",
  ],
  png: [
    "png-to-pdf",
    "png-to-jpg",
    "png-to-webp",
    "compress-image",
    "resize-image",
  ],
  webp: [
    "webp-to-png",
    "webp-to-jpg",
    "compress-image",
    "resize-image",
  ],
  text: ["txt-to-pdf"],
};

export function getSuggestedTools(format: DetectedFormat): ToolDefinition[] {
  const ids = SUGGESTIONS[format];
  if (!ids) return [];
  const supported = getSupportedTools();
  return ids
    .map((id) => supported.find((t) => t.id === id))
    .filter((t): t is ToolDefinition => !!t);
}

export const POPULAR_TOOL_IDS: ConversionToolId[] = [
  "merge-pdf",
  "jpg-to-pdf",
  "pdf-to-jpg",
  "compress-image",
  "pdf-to-txt",
  "png-to-webp",
];

export function getPopularTools(): ToolDefinition[] {
  const supported = getSupportedTools();
  return POPULAR_TOOL_IDS
    .map((id) => supported.find((t) => t.id === id))
    .filter((t): t is ToolDefinition => !!t);
}

export function getToolsByCategory(
  category: ToolDefinition["category"],
): ToolDefinition[] {
  return getSupportedTools().filter((t) => t.category === category);
}
