import { describe, expect, it } from "vitest";
import { detectFormatFromBytes } from "./magic.js";

describe("detectFormatFromBytes", () => {
  it("detects PDF", () => {
    const bytes = new TextEncoder().encode("%PDF-1.4\n");
    expect(detectFormatFromBytes(bytes)).toBe("pdf");
  });

  it("detects PNG signature", () => {
    const bytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    expect(detectFormatFromBytes(bytes)).toBe("png");
  });
});
