import type { ImageOutputFormat } from "./types.js";

const GUEST_PREFS_KEY = "udc-guest-image-prefs";

export interface GuestImagePrefs {
  defaultImageFormat?: ImageOutputFormat;
  defaultImageQuality?: number;
  preserveAspectRatio?: boolean;
}

const FORBIDDEN_KEYS = [
  "filename",
  "password",
  "content",
  "documentText",
  "file",
] as const;

export function readGuestImagePrefs(): GuestImagePrefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GUEST_PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const key of FORBIDDEN_KEYS) {
      if (key in parsed) return null;
    }
    return parsed as GuestImagePrefs;
  } catch {
    return null;
  }
}

export function writeGuestImagePrefs(prefs: GuestImagePrefs): void {
  if (typeof window === "undefined") return;
  const safe: GuestImagePrefs = {};
  if (prefs.defaultImageFormat) safe.defaultImageFormat = prefs.defaultImageFormat;
  if (prefs.defaultImageQuality != null) {
    safe.defaultImageQuality = prefs.defaultImageQuality;
  }
  if (prefs.preserveAspectRatio != null) {
    safe.preserveAspectRatio = prefs.preserveAspectRatio;
  }
  window.localStorage.setItem(GUEST_PREFS_KEY, JSON.stringify(safe));
}

export function clearGuestImagePrefs(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(GUEST_PREFS_KEY);
}
