import { describe, expect, it } from "vitest";
import {
  assertExportSafe,
  buildUserDataExport,
  FORBIDDEN_EXPORT_KEYS,
  serializeUserDataExport,
  suggestExportDownloadFilename,
  USER_DATA_EXPORT_SCHEMA_VERSION,
} from "./export.js";

describe("user data export", () => {
  const sample = buildUserDataExport({
    profile: {
      userId: "user-1",
      displayName: "Test",
      preferredLanguage: "en",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
    preferences: null,
    favorites: [],
    conversionHistory: [
      {
        id: "ev-1",
        userId: "user-1",
        toolId: "merge-pdf",
        inputFormat: "pdf",
        outputFormat: "pdf",
        sizeBucket: "<1MB",
        pageCountBucket: null,
        durationMs: 50,
        success: true,
        engine: "pdf-engine",
        createdAt: "2026-01-02T00:00:00.000Z",
      },
    ],
    exportedAt: "2026-09-27T12:00:00.000Z",
  });

  it("includes schema version and timestamp", () => {
    expect(sample.schemaVersion).toBe(USER_DATA_EXPORT_SCHEMA_VERSION);
    expect(sample.exportedAt).toBe("2026-09-27T12:00:00.000Z");
    expect(sample.conversionHistory).toHaveLength(1);
  });

  it("serializes to JSON without forbidden keys", () => {
    const json = serializeUserDataExport(sample);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    for (const key of FORBIDDEN_EXPORT_KEYS) {
      expect(JSON.stringify(parsed)).not.toContain(`"${key}"`);
    }
  });

  it("rejects exports containing forbidden keys", () => {
    const bad = { ...sample, access_token: "secret" } as typeof sample & {
      access_token: string;
    };
    expect(() => assertExportSafe(bad)).toThrow(/access_token/i);
  });

  it("uses a non-document download filename", () => {
    expect(suggestExportDownloadFilename("2026-09-27T15:00:00.000Z")).toBe(
      "udc-account-export-2026-09-27.json",
    );
    expect(suggestExportDownloadFilename("2026-09-27T15:00:00.000Z")).not.toMatch(
      /\.pdf|passport|document/i,
    );
  });
});
