import { describe, expect, it } from "vitest";
import {
  sanitizeConversionEventInput,
  assertSafeConversionPayload,
} from "./conversion-event.js";
import { sanitizeDisplayName, validatePreferences } from "./validation.js";

describe("sanitizeDisplayName", () => {
  it("strips tags and trims", () => {
    expect(sanitizeDisplayName("  <b>Ada</b>  ")).toBe("Ada");
  });
});

describe("validatePreferences", () => {
  it("rejects invalid quality", () => {
    expect(validatePreferences({ defaultImageQuality: 2 })).toMatch(/quality/i);
  });
});

describe("conversion event sanitization", () => {
  it("rejects forbidden fields", () => {
    expect(() =>
      assertSafeConversionPayload({ filename: "secret.pdf" }),
    ).toThrow(/filename/i);
  });

  it("accepts safe payload", () => {
    const safe = sanitizeConversionEventInput({
      toolId: "merge-pdf",
      inputFormat: "pdf",
      outputFormat: "pdf",
      sizeBucket: "<1MB",
      durationMs: 120,
      success: true,
      engine: "pdf-engine",
    });
    expect(safe.toolId).toBe("merge-pdf");
  });
});
