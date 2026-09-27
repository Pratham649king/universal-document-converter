import { describe, expect, it } from "vitest";
import { computeResizeDimensions, validateResizeInput } from "./dimensions.js";

describe("computeResizeDimensions", () => {
  it("fits within max box", () => {
    const r = computeResizeDimensions({
      sourceWidth: 4000,
      sourceHeight: 2000,
      maxWidth: 1920,
      maxHeight: 1920,
    });
    expect(r.width).toBe(1920);
    expect(r.height).toBe(960);
  });

  it("preserves aspect when only width set", () => {
    const r = computeResizeDimensions({
      sourceWidth: 100,
      sourceHeight: 50,
      targetWidth: 200,
      preserveAspectRatio: true,
    });
    expect(r).toEqual({ width: 200, height: 100 });
  });
});

describe("validateResizeInput", () => {
  it("rejects invalid", () => {
    expect(validateResizeInput(0, undefined)).toMatch(/positive/);
    expect(validateResizeInput(undefined, undefined)).toMatch(/Enter/);
  });
});
