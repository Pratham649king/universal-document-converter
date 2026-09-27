import type { ConversionRouter } from "@udc/conversion-core";
import type { ToolDefinition } from "@/config/tools";

let router: ConversionRouter | null = null;

async function ensureRouter(tool: ToolDefinition): Promise<ConversionRouter> {
  if (!router) {
    const { ConversionRouter: Router } = await import("@udc/conversion-core");
    router = new Router();
  }

  const category = tool.category;
  if (category === "pdf") {
    const { pdfEngine } = await import("@udc/pdf-engine");
    if (!router.getEngine(tool.id)) {
      router.register(pdfEngine);
    }
  } else if (category === "image") {
    const { imageEngine } = await import("@udc/image-engine");
    if (!router.getEngine(tool.id)) {
      router.register(imageEngine);
    }
  } else if (category === "text") {
    const { textEngine } = await import("@udc/text-engine");
    if (!router.getEngine(tool.id)) {
      router.register(textEngine);
    }
  }

  return router;
}

export async function convertForTool(
  tool: ToolDefinition,
  input: Parameters<ConversionRouter["convert"]>[0],
  options: Parameters<ConversionRouter["convert"]>[1],
) {
  const r = await ensureRouter(tool);
  return r.convert(input, options);
}
