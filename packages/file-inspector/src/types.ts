export type DetectedFormat =
  | "pdf"
  | "jpeg"
  | "png"
  | "webp"
  | "gif"
  | "text"
  | "unknown";

export type SizeBucket = "tiny" | "small" | "medium" | "large" | "huge";

export interface FileInspectionResult {
  ok: boolean;
  detectedFormat: DetectedFormat;
  mimeType: string | null;
  extension: string | null;
  sizeBytes: number;
  sizeBucket: SizeBucket;
  warnings: string[];
  errorCode?: FileInspectionErrorCode;
  errorMessage?: string;
}

export type FileInspectionErrorCode =
  | "empty_file"
  | "too_large"
  | "unsupported_type"
  | "mime_extension_mismatch"
  | "invalid_structure";

export interface InspectFileOptions {
  maxBytes?: number;
  expectedFormats?: DetectedFormat[];
}
