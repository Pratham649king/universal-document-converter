import type {
  ConversionEventRecord,
  FavoriteTool,
  UserDataExport,
  UserPreferences,
  UserProfile,
} from "./types.js";

export const USER_DATA_EXPORT_SCHEMA_VERSION = 1;

/** Keys that must never appear in a user data export. */
export const FORBIDDEN_EXPORT_KEYS = [
  "access_token",
  "refresh_token",
  "token",
  "session",
  "password",
  "filename",
  "fileName",
  "documentText",
  "extractedText",
  "content",
  "blob",
  "service_role",
  "serviceRoleKey",
] as const;

export function buildUserDataExport(params: {
  profile: UserProfile | null;
  preferences: UserPreferences | null;
  favorites: FavoriteTool[];
  conversionHistory: ConversionEventRecord[];
  exportedAt?: string;
}): UserDataExport {
  return {
    schemaVersion: USER_DATA_EXPORT_SCHEMA_VERSION,
    exportedAt: params.exportedAt ?? new Date().toISOString(),
    profile: params.profile,
    preferences: params.preferences,
    favorites: params.favorites,
    conversionHistory: params.conversionHistory,
  };
}

function collectKeys(value: unknown, keys: Set<string>): void {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, keys);
    return;
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    keys.add(k);
    collectKeys(v, keys);
  }
}

export function assertExportSafe(exportData: UserDataExport): void {
  const keys = new Set<string>();
  collectKeys(exportData, keys);
  for (const forbidden of FORBIDDEN_EXPORT_KEYS) {
    if (keys.has(forbidden)) {
      throw new Error(`Export contains forbidden field: ${forbidden}`);
    }
  }
}

export function serializeUserDataExport(exportData: UserDataExport): string {
  assertExportSafe(exportData);
  return JSON.stringify(exportData, null, 2);
}

/** Download filename without document or PII (date-only suffix). */
export function suggestExportDownloadFilename(exportedAt: string): string {
  const day = exportedAt.slice(0, 10);
  return `udc-account-export-${day}.json`;
}
