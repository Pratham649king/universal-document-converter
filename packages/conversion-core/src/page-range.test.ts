import { describe, expect, it } from "vitest";
import {
  parsePageRange,
  validatePagesInDocument,
  validateReorderOrder,
  wouldDeleteAllPages,
} from "./page-range.js";

describe("parsePageRange", () => {
  it("parses single page", () => {
    expect(parsePageRange("1")).toEqual({ ok: true, pages: [1] });
  });

  it("parses list and ranges", () => {
    expect(parsePageRange("1,3,5")).toEqual({ ok: true, pages: [1, 3, 5] });
    expect(parsePageRange("2-4")).toEqual({ ok: true, pages: [2, 3, 4] });
    expect(parsePageRange("1,3-5,8")).toEqual({
      ok: true,
      pages: [1, 3, 4, 5, 8],
    });
  });

  it("rejects invalid input", () => {
    expect(parsePageRange("").ok).toBe(false);
    expect(parsePageRange("0").ok).toBe(false);
    expect(parsePageRange("5-2").ok).toBe(false);
    expect(parsePageRange("a").ok).toBe(false);
  });
});

describe("validatePagesInDocument", () => {
  it("flags out of range", () => {
    expect(validatePagesInDocument([1, 4], 3)?.message).toMatch(/out of range/);
  });
});

describe("validateReorderOrder", () => {
  it("requires full permutation", () => {
    expect(validateReorderOrder([1, 2], 3)?.message).toMatch(/exactly once/);
    expect(validateReorderOrder([1, 1], 2)?.message).toMatch(/Duplicate/);
    expect(validateReorderOrder([1, 2], 2)).toBeNull();
  });
});

describe("wouldDeleteAllPages", () => {
  it("detects delete all", () => {
    expect(wouldDeleteAllPages([1, 2, 3], 3)).toBe(true);
    expect(wouldDeleteAllPages([1, 2], 3)).toBe(false);
  });
});
