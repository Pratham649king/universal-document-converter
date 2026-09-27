import type { DetectedFormat } from "@udc/file-inspector";

export type OutputFormat =
  | "pdf"
  | "jpeg"
  | "png"
  | "webp"
  | "text"
  | "zip";

export type ConversionToolId =
  | "pdf-to-jpg"
  | "pdf-to-png"
  | "pdf-to-txt"
  | "jpg-to-pdf"
  | "png-to-pdf"
  | "images-to-pdf"
  | "merge-pdf"
  | "split-pdf"
  | "rotate-pdf"
  | "reorder-pdf"
  | "extract-pdf-pages"
  | "delete-pdf-pages"
  | "add-page-numbers"
  | "add-watermark"
  | "edit-pdf-metadata"
  | "compress-pdf"
  | "jpg-to-png"
  | "png-to-jpg"
  | "webp-to-png"
  | "png-to-webp"
  | "jpg-to-webp"
  | "webp-to-jpg"
  | "compress-image"
  | "resize-image"
  | "txt-to-pdf";

export interface ConversionInput {
  files: File[];
  toolId: ConversionToolId;
}

export interface ConversionOptions {
  /** PDF page rotation in degrees (90, 180, 270) */
  rotationDegrees?: 90 | 180 | 270;
  /** 1-based page indices for extract/delete */
  pageNumbers?: number[];
  /** Human page spec e.g. `1,3-5` — parsed in engine if pageNumbers omitted */
  pageRangeSpec?: string;
  /** Page order (1-based) for reorder */
  pageOrder?: number[];
  /** Split: one PDF per page vs ranges */
  splitEveryPage?: boolean;
  /** Image quality 0-1 for JPEG/WebP */
  quality?: number;
  /** Max width/height for resize */
  maxWidth?: number;
  maxHeight?: number;
  /** Explicit resize target (pixels) */
  targetWidth?: number;
  targetHeight?: number;
  preserveAspectRatio?: boolean;
  /** compress-image: force output encoding */
  imageOutputFormat?: "auto" | "jpeg" | "png" | "webp";
  /** Watermark text */
  watermarkText?: string;
  watermarkOpacity?: number;
  watermarkFontSize?: number;
  watermarkPosition?: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  /** Page number label start */
  pageNumberStart?: number;
  pageNumberFontSize?: number;
  pageNumberPosition?: "bottom-center" | "bottom-left" | "bottom-right" | "top-center";
  pdfTitle?: string;
  pdfAuthor?: string;
  pdfSubject?: string;
  pdfKeywords?: string[];
  /** DPI for PDF rasterization */
  rasterDpi?: number;
  signal?: AbortSignal;
  onProgress?: (progress: ConversionProgress) => void;
}

export interface ConversionProgress {
  phase: string;
  percent: number;
}

export interface ConversionResult {
  success: boolean;
  outputs: ConversionOutputFile[];
  durationMs: number;
  warnings: string[];
  errorCode?: ConversionErrorCode;
  errorMessage?: string;
  processingLocation: "local";
  engineId?: string;
}

export interface ConversionOutputFile {
  blob: Blob;
  mimeType: string;
  suggestedFilename: string;
}

export type ConversionErrorCode =
  | "unsupported_tool"
  | "invalid_input"
  | "cancelled"
  | "password_required"
  | "corrupted_file"
  | "out_of_memory"
  | "conversion_failed";

export interface ConversionEngine {
  id: string;
  version: string;
  supports(toolId: ConversionToolId): boolean;
  convert(
    input: ConversionInput,
    options: ConversionOptions,
  ): Promise<ConversionResult>;
}

export function formatForTool(toolId: ConversionToolId): {
  inputs: DetectedFormat[];
  output: OutputFormat;
} | null {
  const map: Record<
    ConversionToolId,
    { inputs: DetectedFormat[]; output: OutputFormat }
  > = {
    "pdf-to-jpg": { inputs: ["pdf"], output: "jpeg" },
    "pdf-to-png": { inputs: ["pdf"], output: "png" },
    "pdf-to-txt": { inputs: ["pdf"], output: "text" },
    "jpg-to-pdf": { inputs: ["jpeg"], output: "pdf" },
    "png-to-pdf": { inputs: ["png"], output: "pdf" },
    "images-to-pdf": { inputs: ["jpeg", "png"], output: "pdf" },
    "merge-pdf": { inputs: ["pdf"], output: "pdf" },
    "split-pdf": { inputs: ["pdf"], output: "pdf" },
    "rotate-pdf": { inputs: ["pdf"], output: "pdf" },
    "reorder-pdf": { inputs: ["pdf"], output: "pdf" },
    "extract-pdf-pages": { inputs: ["pdf"], output: "pdf" },
    "delete-pdf-pages": { inputs: ["pdf"], output: "pdf" },
    "add-page-numbers": { inputs: ["pdf"], output: "pdf" },
    "add-watermark": { inputs: ["pdf"], output: "pdf" },
    "edit-pdf-metadata": { inputs: ["pdf"], output: "pdf" },
    "compress-pdf": { inputs: ["pdf"], output: "pdf" },
    "jpg-to-png": { inputs: ["jpeg"], output: "png" },
    "png-to-jpg": { inputs: ["png"], output: "jpeg" },
    "webp-to-png": { inputs: ["webp"], output: "png" },
    "png-to-webp": { inputs: ["png"], output: "webp" },
    "jpg-to-webp": { inputs: ["jpeg"], output: "webp" },
    "webp-to-jpg": { inputs: ["webp"], output: "jpeg" },
    "compress-image": { inputs: ["jpeg", "png", "webp"], output: "jpeg" },
    "resize-image": { inputs: ["jpeg", "png", "webp"], output: "jpeg" },
    "txt-to-pdf": { inputs: ["text"], output: "pdf" },
  };
  return map[toolId] ?? null;
}
