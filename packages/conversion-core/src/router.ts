import type {
  ConversionEngine,
  ConversionInput,
  ConversionOptions,
  ConversionResult,
  ConversionToolId,
} from "./types.js";

export class ConversionRouter {
  private engines: ConversionEngine[] = [];

  register(engine: ConversionEngine): void {
    this.engines.push(engine);
  }

  getEngine(toolId: ConversionToolId): ConversionEngine | undefined {
    return this.engines.find((e) => e.supports(toolId));
  }

  async convert(
    input: ConversionInput,
    options: ConversionOptions = {},
  ): Promise<ConversionResult> {
    const started = performance.now();
    if (options.signal?.aborted) {
      return cancelled(started);
    }

    const engine = this.getEngine(input.toolId);
    if (!engine) {
      return {
        success: false,
        outputs: [],
        durationMs: performance.now() - started,
        warnings: [],
        errorCode: "unsupported_tool",
        errorMessage: "This conversion is not available yet.",
        processingLocation: "local",
      };
    }

    try {
      return await engine.convert(input, options);
    } catch (err) {
      if (options.signal?.aborted) return cancelled(started);
      const message =
        err instanceof Error ? err.message : "Conversion failed unexpectedly.";
      return {
        success: false,
        outputs: [],
        durationMs: performance.now() - started,
        warnings: [],
        errorCode: "conversion_failed",
        errorMessage: message,
        processingLocation: "local",
        engineId: engine.id,
      };
    }
  }
}

function cancelled(started: number): ConversionResult {
  return {
    success: false,
    outputs: [],
    durationMs: performance.now() - started,
    warnings: [],
    errorCode: "cancelled",
    errorMessage: "Conversion was cancelled.",
    processingLocation: "local",
  };
}
