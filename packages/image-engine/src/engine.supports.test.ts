import { describe, expect, it } from "vitest";
import { imageEngine } from "./engine.js";

describe("imageEngine.supports", () => {
  const supported = [
    "jpg-to-png",
    "png-to-jpg",
    "webp-to-png",
    "png-to-webp",
    "jpg-to-webp",
    "webp-to-jpg",
    "compress-image",
    "resize-image",
  ] as const;

  it.each(supported)("supports %s", (toolId) => {
    expect(imageEngine.supports(toolId)).toBe(true);
  });

  it("does not claim pdf tools", () => {
    expect(imageEngine.supports("merge-pdf")).toBe(false);
  });
});
