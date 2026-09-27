import type {
  ConversionEventRecord,
  FavoriteTool,
  UserDataExport,
  UserPreferences,
  UserProfile,
} from "./types.js";

export function buildUserDataExport(params: {
  profile: UserProfile | null;
  preferences: UserPreferences | null;
  favorites: FavoriteTool[];
  conversionHistory: ConversionEventRecord[];
}): UserDataExport {
  return {
    exportedAt: new Date().toISOString(),
    profile: params.profile,
    preferences: params.preferences,
    favorites: params.favorites,
    conversionHistory: params.conversionHistory,
  };
}
