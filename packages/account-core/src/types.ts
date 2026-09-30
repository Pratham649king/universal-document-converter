export type ImageOutputFormat = "auto" | "jpeg" | "png" | "webp";

export interface UserProfile {
  userId: string;
  displayName: string | null;
  preferredLanguage: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  userId: string;
  defaultImageFormat: ImageOutputFormat | null;
  defaultImageQuality: number | null;
  preserveAspectRatio: boolean;
  updatedAt: string;
}

export interface FavoriteTool {
  id: string;
  userId: string;
  toolId: string;
  createdAt: string;
}

/** Metadata-only conversion record — never filenames or content. */
export interface ConversionEventRecord {
  id: string;
  userId: string;
  toolId: string;
  inputFormat: string;
  outputFormat: string;
  sizeBucket: string;
  pageCountBucket: string | null;
  durationMs: number;
  success: boolean;
  engine: string | null;
  createdAt: string;
}

export interface UserDataExport {
  schemaVersion: number;
  exportedAt: string;
  profile: UserProfile | null;
  preferences: UserPreferences | null;
  favorites: FavoriteTool[];
  conversionHistory: ConversionEventRecord[];
}
