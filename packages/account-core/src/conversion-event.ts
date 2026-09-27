/** Fields that must never be persisted in conversion metadata. */
export const FORBIDDEN_CONVERSION_EVENT_KEYS = [
  "filename",
  "fileName",
  "originalFilename",
  "filePath",
  "path",
  "password",
  "documentText",
  "extractedText",
  "content",
  "blob",
  "fileHash",
  "documentHash",
  "title",
  "author",
  "subject",
] as const;

export interface SafeConversionEventInput {
  toolId: string;
  inputFormat: string;
  outputFormat: string;
  sizeBucket: string;
  pageCountBucket?: string | null;
  durationMs: number;
  success: boolean;
  engine?: string | null;
}

export function assertSafeConversionPayload(
  payload: Record<string, unknown>,
): void {
  for (const key of FORBIDDEN_CONVERSION_EVENT_KEYS) {
    if (key in payload && payload[key] != null) {
      throw new Error(`Forbidden conversion metadata field: ${key}`);
    }
  }
}

export function sanitizeConversionEventInput(
  input: SafeConversionEventInput,
): SafeConversionEventInput {
  const copy: Record<string, unknown> = { ...input };
  assertSafeConversionPayload(copy);
  return {
    toolId: String(input.toolId).slice(0, 64),
    inputFormat: String(input.inputFormat).slice(0, 32),
    outputFormat: String(input.outputFormat).slice(0, 32),
    sizeBucket: String(input.sizeBucket).slice(0, 32),
    pageCountBucket: input.pageCountBucket
      ? String(input.pageCountBucket).slice(0, 32)
      : null,
    durationMs: Math.max(0, Math.round(input.durationMs)),
    success: Boolean(input.success),
    engine: input.engine ? String(input.engine).slice(0, 64) : null,
  };
}
