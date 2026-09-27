export const MAX_IMAGE_EDGE = 8192;

export interface ResizeParams {
  sourceWidth: number;
  sourceHeight: number;
  targetWidth?: number;
  targetHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  preserveAspectRatio?: boolean;
}

export function computeResizeDimensions(params: ResizeParams): {
  width: number;
  height: number;
} {
  const {
    sourceWidth,
    sourceHeight,
    targetWidth,
    targetHeight,
    maxWidth,
    maxHeight,
    preserveAspectRatio = true,
  } = params;

  if (sourceWidth < 1 || sourceHeight < 1) {
    throw new Error("Invalid image dimensions.");
  }

  let w = targetWidth ?? sourceWidth;
  let h = targetHeight ?? sourceHeight;

  if (!targetWidth && !targetHeight) {
    const capW = maxWidth ?? MAX_IMAGE_EDGE;
    const capH = maxHeight ?? MAX_IMAGE_EDGE;
    const ratio = Math.min(capW / sourceWidth, capH / sourceHeight, 1);
    w = Math.max(1, Math.round(sourceWidth * ratio));
    h = Math.max(1, Math.round(sourceHeight * ratio));
    return clampEdges(w, h);
  }

  if (preserveAspectRatio) {
    if (targetWidth && !targetHeight) {
      h = Math.max(1, Math.round((sourceHeight / sourceWidth) * targetWidth));
      w = targetWidth;
    } else if (targetHeight && !targetWidth) {
      w = Math.max(1, Math.round((sourceWidth / sourceHeight) * targetHeight));
      h = targetHeight;
    } else if (targetWidth && targetHeight) {
      const ratio = Math.min(
        targetWidth / sourceWidth,
        targetHeight / sourceHeight,
      );
      w = Math.max(1, Math.round(sourceWidth * ratio));
      h = Math.max(1, Math.round(sourceHeight * ratio));
    }
  }

  return clampEdges(w, h);
}

function clampEdges(w: number, h: number): { width: number; height: number } {
  if (w < 1 || h < 1) {
    throw new Error("Width and height must be at least 1 pixel.");
  }
  if (w > MAX_IMAGE_EDGE || h > MAX_IMAGE_EDGE) {
    throw new Error(`Maximum dimension is ${MAX_IMAGE_EDGE} pixels.`);
  }
  return { width: w, height: h };
}

export function validateResizeInput(
  targetWidth?: number,
  targetHeight?: number,
): string | null {
  if (targetWidth !== undefined && (!Number.isFinite(targetWidth) || targetWidth < 1)) {
    return "Width must be a positive number.";
  }
  if (targetHeight !== undefined && (!Number.isFinite(targetHeight) || targetHeight < 1)) {
    return "Height must be a positive number.";
  }
  if (
    (targetWidth ?? 0) > MAX_IMAGE_EDGE ||
    (targetHeight ?? 0) > MAX_IMAGE_EDGE
  ) {
    return `Maximum dimension is ${MAX_IMAGE_EDGE} pixels.`;
  }
  if (!targetWidth && !targetHeight) {
    return "Enter a width, height, or both.";
  }
  return null;
}
