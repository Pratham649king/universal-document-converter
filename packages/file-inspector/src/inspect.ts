import { detectFormatFromBytes, extensionToFormat } from "./magic.js";
import type {
  DetectedFormat,
  FileInspectionResult,
  InspectFileOptions,
  SizeBucket,
} from "./types.js";

const DEFAULT_MAX_BYTES = 200 * 1024 * 1024;

function bucketSize(bytes: number): SizeBucket {
  if (bytes < 100 * 1024) return "tiny";
  if (bytes < 1024 * 1024) return "small";
  if (bytes < 10 * 1024 * 1024) return "medium";
  if (bytes < 50 * 1024 * 1024) return "large";
  return "huge";
}

function mimeToFormat(mime: string): DetectedFormat | null {
  const m = mime.toLowerCase();
  if (m === "application/pdf") return "pdf";
  if (m === "image/jpeg") return "jpeg";
  if (m === "image/png") return "png";
  if (m === "image/webp") return "webp";
  if (m === "image/gif") return "gif";
  if (m.startsWith("text/")) return "text";
  return null;
}

export async function inspectFile(
  file: File,
  options: InspectFileOptions = {},
): Promise<FileInspectionResult> {
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const warnings: string[] = [];

  if (file.size === 0) {
    return {
      ok: false,
      detectedFormat: "unknown",
      mimeType: file.type || null,
      extension: getExtension(file.name),
      sizeBytes: 0,
      sizeBucket: "tiny",
      warnings,
      errorCode: "empty_file",
      errorMessage: "The file is empty.",
    };
  }

  if (file.size > maxBytes) {
    return {
      ok: false,
      detectedFormat: "unknown",
      mimeType: file.type || null,
      extension: getExtension(file.name),
      sizeBytes: file.size,
      sizeBucket: bucketSize(file.size),
      warnings,
      errorCode: "too_large",
      errorMessage:
        "This file is larger than your browser can reliably process. Try a smaller file or split it first.",
    };
  }

  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const fromMagic = detectFormatFromBytes(head);
  const ext = getExtension(file.name);
  const fromExt = ext ? extensionToFormat(ext) : null;
  const fromMime = file.type ? mimeToFormat(file.type) : null;

  let detectedFormat = fromMagic;
  if (fromMagic === "unknown" && fromExt) detectedFormat = fromExt;
  if (fromMagic === "unknown" && fromMime) detectedFormat = fromMime;

  if (
    fromMagic !== "unknown" &&
    fromExt &&
    fromExt !== fromMagic &&
    fromMagic !== "text"
  ) {
    return {
      ok: false,
      detectedFormat: fromMagic,
      mimeType: file.type || null,
      extension: ext,
      sizeBytes: file.size,
      sizeBucket: bucketSize(file.size),
      warnings,
      errorCode: "mime_extension_mismatch",
      errorMessage:
        "File extension does not match file content. Rename the file or pick a matching format.",
    };
  }

  if (fromMagic !== "unknown" && fromMime) {
    const mimeFormat = mimeToFormat(file.type);
    if (mimeFormat && mimeFormat !== fromMagic && fromMagic !== "text") {
      return {
        ok: false,
        detectedFormat: fromMagic,
        mimeType: file.type || null,
        extension: ext,
        sizeBytes: file.size,
        sizeBucket: bucketSize(file.size),
        warnings,
        errorCode: "mime_extension_mismatch",
        errorMessage:
          "File content does not match its declared type (possible spoofing).",
      };
    }
  }

  if (detectedFormat === "unknown") {
    return {
      ok: false,
      detectedFormat: "unknown",
      mimeType: file.type || null,
      extension: ext,
      sizeBytes: file.size,
      sizeBucket: bucketSize(file.size),
      warnings,
      errorCode: "unsupported_type",
      errorMessage: "Unsupported or unrecognized file type.",
    };
  }

  if (
    options.expectedFormats &&
    !options.expectedFormats.includes(detectedFormat)
  ) {
    return {
      ok: false,
      detectedFormat,
      mimeType: file.type || null,
      extension: ext,
      sizeBytes: file.size,
      sizeBucket: bucketSize(file.size),
      warnings,
      errorCode: "unsupported_type",
      errorMessage: "This file type is not supported for the selected tool.",
    };
  }

  if (detectedFormat === "pdf" && !startsWithPdf(head)) {
    return {
      ok: false,
      detectedFormat,
      mimeType: file.type || null,
      extension: ext,
      sizeBytes: file.size,
      sizeBucket: bucketSize(file.size),
      warnings,
      errorCode: "invalid_structure",
      errorMessage: "The PDF file appears to be corrupted or invalid.",
    };
  }

  return {
    ok: true,
    detectedFormat,
    mimeType: file.type || null,
    extension: ext,
    sizeBytes: file.size,
    sizeBucket: bucketSize(file.size),
    warnings,
  };
}

function getExtension(name: string): string | null {
  const idx = name.lastIndexOf(".");
  if (idx <= 0 || idx === name.length - 1) return null;
  return name.slice(idx + 1).toLowerCase();
}

function startsWithPdf(head: Uint8Array): boolean {
  return (
    head.length >= 4 &&
    head[0] === 0x25 &&
    head[1] === 0x50 &&
    head[2] === 0x44 &&
    head[3] === 0x46
  );
}
