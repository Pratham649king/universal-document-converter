import type { ConversionOptions, ConversionToolId } from "@udc/conversion-core";
import type { ImageToolFormState } from "@/components/converter/image-tool-fields";

export function buildImageConversionOptions(
  toolId: ConversionToolId,
  form: ImageToolFormState,
): ConversionOptions {
  const base: ConversionOptions = { quality: form.quality };

  if (toolId === "compress-image" || toolId === "resize-image") {
    base.imageOutputFormat = form.outputFormat;
    base.quality = form.quality;
  }

  if (toolId === "resize-image") {
    base.preserveAspectRatio = form.preserveAspectRatio;
    if (form.width) base.targetWidth = form.width;
    if (form.height) base.targetHeight = form.height;
    if (!form.width && !form.height) {
      base.maxWidth = 1920;
      base.maxHeight = 1920;
    }
  }

  return base;
}
