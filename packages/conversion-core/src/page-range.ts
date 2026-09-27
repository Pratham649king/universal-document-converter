export interface ParsePageRangeResult {
  ok: true;
  pages: number[];
}

export interface ParsePageRangeError {
  ok: false;
  message: string;
}

export type ParsePageRangeOutcome = ParsePageRangeResult | ParsePageRangeError;

/**
 * Parse human page selection: `1`, `1,3,5`, `2-6`, `1,3-5,8`
 * Pages are 1-based. Order is preserved; duplicates allowed (for extract).
 */
export function parsePageRange(spec: string): ParsePageRangeOutcome {
  const trimmed = spec.trim();
  if (!trimmed) {
    return { ok: false, message: "Enter at least one page number." };
  }

  const pages: number[] = [];
  const parts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const rangeParts = part.split("-").map((s) => s.trim());
      if (rangeParts.length !== 2 || !rangeParts[0] || !rangeParts[1]) {
        return { ok: false, message: `Invalid range: "${part}".` };
      }
      const start = Number(rangeParts[0]);
      const end = Number(rangeParts[1]);
      if (!Number.isInteger(start) || !Number.isInteger(end)) {
        return { ok: false, message: `Invalid range: "${part}".` };
      }
      if (start < 1 || end < 1) {
        return { ok: false, message: "Page numbers must be at least 1." };
      }
      if (start > end) {
        return { ok: false, message: `Invalid range: "${part}" (start > end).` };
      }
      for (let n = start; n <= end; n++) pages.push(n);
    } else {
      const n = Number(part);
      if (!Number.isInteger(n) || part !== String(n)) {
        return { ok: false, message: `Invalid page: "${part}".` };
      }
      if (n < 1) {
        return { ok: false, message: "Page numbers must be at least 1." };
      }
      pages.push(n);
    }
  }

  if (pages.length === 0) {
    return { ok: false, message: "No pages selected." };
  }

  return { ok: true, pages };
}

export function validatePagesInDocument(
  pages: number[],
  pageCount: number,
): ParsePageRangeError | null {
  if (pageCount < 1) {
    return { ok: false, message: "PDF has no pages." };
  }
  for (const p of pages) {
    if (p < 1 || p > pageCount) {
      return {
        ok: false,
        message: `Page ${p} is out of range (document has ${pageCount} pages).`,
      };
    }
  }
  return null;
}

export function uniquePageSet(pages: number[]): number[] {
  return [...new Set(pages)].sort((a, b) => a - b);
}

export function validateReorderOrder(
  order: number[],
  pageCount: number,
): ParsePageRangeError | null {
  if (order.length !== pageCount) {
    return {
      ok: false,
      message: `Order must include all ${pageCount} pages exactly once.`,
    };
  }
  const seen = new Set<number>();
  for (const p of order) {
    if (!Number.isInteger(p) || p < 1 || p > pageCount) {
      return { ok: false, message: `Invalid page ${p} in order.` };
    }
    if (seen.has(p)) {
      return { ok: false, message: `Duplicate page ${p} in order.` };
    }
    seen.add(p);
  }
  if (seen.size !== pageCount) {
    return { ok: false, message: "Some pages are missing from the order." };
  }
  return null;
}

export function wouldDeleteAllPages(
  toDelete: number[],
  pageCount: number,
): boolean {
  const unique = new Set(toDelete);
  return unique.size >= pageCount;
}
