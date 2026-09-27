import { inspectFile } from "@udc/file-inspector";
import type {
  ConversionEngine,
  ConversionInput,
  ConversionOptions,
  ConversionOutputFile,
  ConversionResult,
  ConversionToolId,
} from "@udc/conversion-core";
import { computeResizeDimensions } from "./dimensions.js";

const IMAGE_TOOLS: ConversionToolId[] = [
  "jpg-to-png",
  "png-to-jpg",
  "webp-to-png",
  "png-to-webp",
  "jpg-to-webp",
  "webp-to-jpg",
  "compress-image",
  "resize-image",
];

export const imageEngine: ConversionEngine = {
  id: "image-engine",
  version: "0.0.2",
  supports(toolId) {
    return IMAGE_TOOLS.includes(toolId);
  },
  convert(input, options) {
    return run(input, options);
  },
};

async function run(
  input: ConversionInput,
  options: ConversionOptions,
): Promise<ConversionResult> {
  const started = performance.now();
  const file = input.files[0];
  if (!file) {
    return fail(started, "No file provided.", "invalid_input");
  }

  const inspection = await inspectFile(file);
  if (!inspection.ok) {
    return fail(started, inspection.errorMessage ?? "Invalid file.", "invalid_input");
  }

  const warnings: string[] = [];

  try {
    const { toolId } = input;
    let output: ConversionOutputFile;

    switch (toolId) {
      case "jpg-to-png":
        output = await convertImage(file, "image/png", "png", options);
        break;
      case "png-to-jpg":
        output = await convertImage(file, "image/jpeg", "jpg", options, 0.92);
        break;
      case "webp-to-png":
        output = await convertImage(file, "image/png", "png", options);
        break;
      case "png-to-webp":
        output = await convertImage(file, "image/webp", "webp", options, 0.9);
        break;
      case "jpg-to-webp":
        output = await convertImage(file, "image/webp", "webp", options, 0.9);
        break;
      case "webp-to-jpg":
        output = await convertImage(file, "image/jpeg", "jpg", options, 0.92);
        break;
      case "compress-image":
        output = await compressImage(file, options);
        break;
      case "resize-image":
        output = await resizeImage(file, options);
        break;
      default:
        return fail(started, "Unsupported image tool.", "unsupported_tool");
    }

    if (output.blob.size > file.size) {
      warnings.push(
        "The output file is larger than the original. Try a lower quality or different format.",
      );
    }

    return {
      success: true,
      outputs: [output],
      durationMs: performance.now() - started,
      warnings,
      processingLocation: "local",
      engineId: "image-engine",
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Image conversion failed.";
    return fail(started, msg, "conversion_failed");
  }
}

async function loadImageBitmap(file: File): Promise<ImageBitmap> {
  return createImageBitmap(file);
}

async function convertImage(
  file: File,
  mime: string,
  ext: string,
  options: ConversionOptions,
  defaultQuality = 0.92,
): Promise<ConversionOutputFile> {
  const bitmap = await loadImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  if (mime === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const q = options.quality ?? defaultQuality;
  const blob = await canvasToBlob(canvas, mime, q);
  return { blob, mimeType: mime, suggestedFilename: `converted.${ext}` };
}

function resolveOutputMime(
  inspection: Awaited<ReturnType<typeof inspectFile>>,
  format: ConversionOptions["imageOutputFormat"],
): { mime: string; ext: string } {
  if (format === "jpeg") return { mime: "image/jpeg", ext: "jpg" };
  if (format === "png") return { mime: "image/png", ext: "png" };
  if (format === "webp") return { mime: "image/webp", ext: "webp" };
  if (inspection.detectedFormat === "png") {
    return { mime: "image/png", ext: "png" };
  }
  if (inspection.detectedFormat === "webp") {
    return { mime: "image/webp", ext: "webp" };
  }
  return { mime: "image/jpeg", ext: "jpg" };
}

async function compressImage(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const inspection = await inspectFile(file);
  const { mime, ext } = resolveOutputMime(inspection, options.imageOutputFormat);
  const q = options.quality ?? 0.75;
  return convertImage(file, mime, ext, options, q);
}

async function resizeImage(
  file: File,
  options: ConversionOptions,
): Promise<ConversionOutputFile> {
  const bitmap = await loadImageBitmap(file);
  const { width: w, height: h } = computeResizeDimensions({
    sourceWidth: bitmap.width,
    sourceHeight: bitmap.height,
    targetWidth: options.targetWidth,
    targetHeight: options.targetHeight,
    maxWidth: options.maxWidth,
    maxHeight: options.maxHeight,
    preserveAspectRatio: options.preserveAspectRatio ?? true,
  });
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const inspection = await inspectFile(file);
  const { mime, ext } = resolveOutputMime(inspection, options.imageOutputFormat);
  const blob = await canvasToBlob(canvas, mime, options.quality ?? 0.9);
  return { blob, mimeType: mime, suggestedFilename: `resized.${ext}` };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("encode failed"))),
      mime,
      quality,
    );
  });
}

function fail(
  started: number,
  message: string,
  code: ConversionResult["errorCode"],
): ConversionResult {
  return {
    success: false,
    outputs: [],
    durationMs: performance.now() - started,
    warnings: [],
    errorCode: code,
    errorMessage: message,
    processingLocation: "local",
    engineId: "image-engine",
  };
}
