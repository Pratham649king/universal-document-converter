import type { ImageOutputFormat, UserPreferences } from "./types.js";

const DISPLAY_NAME_MAX = 64;
const TAG_RE = /<[^>]*>/g;

export function sanitizeDisplayName(raw: string): string {
  const stripped = raw.replace(TAG_RE, "").trim();
  return stripped.slice(0, DISPLAY_NAME_MAX);
}

export function validateDisplayName(raw: string): string | null {
  const value = sanitizeDisplayName(raw);
  if (!value.length) return "Display name cannot be empty.";
  if (value.length > DISPLAY_NAME_MAX) {
    return `Display name must be at most ${DISPLAY_NAME_MAX} characters.`;
  }
  return null;
}

export function validatePreferredLanguage(code: string): string | null {
  if (!/^[a-z]{2}(-[A-Za-z]{2})?$/.test(code)) {
    return "Use a language code like en or en-US.";
  }
  return null;
}

const IMAGE_FORMATS: ImageOutputFormat[] = ["auto", "jpeg", "png", "webp"];

export function validatePreferences(
  prefs: Partial<UserPreferences>,
): string | null {
  if (
    prefs.defaultImageFormat != null &&
    !IMAGE_FORMATS.includes(prefs.defaultImageFormat)
  ) {
    return "Invalid default image format.";
  }
  if (prefs.defaultImageQuality != null) {
    if (
      !Number.isFinite(prefs.defaultImageQuality) ||
      prefs.defaultImageQuality < 0.05 ||
      prefs.defaultImageQuality > 1
    ) {
      return "Image quality must be between 5% and 100%.";
    }
  }
  return null;
}
