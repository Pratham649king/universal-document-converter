import type {
  ConversionEventRecord,
  FavoriteTool,
  SafeConversionEventInput,
  UserPreferences,
  UserProfile,
  UserDataExport,
} from "@udc/account-core";

export type AccountStatus =
  | "loading"
  | "guest"
  | "signed-in"
  | "unavailable";

export interface AccountRepository {
  readonly configured: boolean;
  getSessionUserId(): Promise<string | null>;
  signInWithPassword(email: string, password: string): Promise<{ error?: string }>;
  signUpWithPassword(email: string, password: string): Promise<{ error?: string }>;
  signOut(): Promise<void>;
  getProfile(): Promise<UserProfile | null>;
  upsertProfile(input: {
    displayName?: string | null;
    preferredLanguage?: string;
  }): Promise<{ error?: string }>;
  getPreferences(): Promise<UserPreferences | null>;
  upsertPreferences(
    prefs: Partial<
      Pick<
        UserPreferences,
        "defaultImageFormat" | "defaultImageQuality" | "preserveAspectRatio"
      >
    >,
  ): Promise<{ error?: string }>;
  listFavorites(): Promise<FavoriteTool[]>;
  addFavorite(toolId: string): Promise<{ error?: string }>;
  removeFavorite(toolId: string): Promise<{ error?: string }>;
  listConversionHistory(limit?: number): Promise<ConversionEventRecord[]>;
  recordConversionEvent(input: SafeConversionEventInput): Promise<void>;
  clearConversionHistory(): Promise<{ error?: string }>;
  /** Removes public account rows only; auth user remains. */
  deleteStoredAccountData(): Promise<{ error?: string }>;
  /** Removes auth user via Edge Function (server-side service role). */
  deleteEntireAccount(): Promise<{ error?: string }>;
  exportUserData(): Promise<UserDataExport>;
}
