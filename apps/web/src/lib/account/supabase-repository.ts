import {
  buildUserDataExport,
  sanitizeConversionEventInput,
  type ConversionEventRecord,
  type FavoriteTool,
  type SafeConversionEventInput,
  type UserDataExport,
  type UserPreferences,
  type UserProfile,
} from "@udc/account-core";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccountRepository } from "./types";

function mapProfile(row: Record<string, unknown>): UserProfile {
  return {
    userId: String(row.user_id),
    displayName: row.display_name ? String(row.display_name) : null,
    preferredLanguage: String(row.preferred_language ?? "en"),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapPrefs(row: Record<string, unknown>): UserPreferences {
  return {
    userId: String(row.user_id),
    defaultImageFormat: row.default_image_format as UserPreferences["defaultImageFormat"],
    defaultImageQuality:
      row.default_image_quality != null
        ? Number(row.default_image_quality)
        : null,
    preserveAspectRatio: Boolean(row.preserve_aspect_ratio ?? true),
    updatedAt: String(row.updated_at),
  };
}

export class SupabaseAccountRepository implements AccountRepository {
  readonly configured = true;

  constructor(private client: SupabaseClient) {}

  async getSessionUserId(): Promise<string | null> {
    const { data } = await this.client.auth.getSession();
    return data.session?.user?.id ?? null;
  }

  async signInWithPassword(
    email: string,
    password: string,
  ): Promise<{ error?: string }> {
    const { error } = await this.client.auth.signInWithPassword({
      email,
      password,
    });
    return error ? { error: error.message } : {};
  }

  async signUpWithPassword(
    email: string,
    password: string,
  ): Promise<{ error?: string }> {
    const { error } = await this.client.auth.signUp({ email, password });
    if (error) return { error: error.message };
    const userId = await this.getSessionUserId();
    if (userId) {
      await this.client.from("profiles").upsert({
        user_id: userId,
        preferred_language: "en",
      });
    }
    return {};
  }

  async signOut(): Promise<void> {
    await this.client.auth.signOut();
  }

  async getProfile(): Promise<UserProfile | null> {
    const userId = await this.getSessionUserId();
    if (!userId) return null;
    const { data, error } = await this.client
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) return null;
    return mapProfile(data);
  }

  async upsertProfile(input: {
    displayName?: string | null;
    preferredLanguage?: string;
  }): Promise<{ error?: string }> {
    const userId = await this.getSessionUserId();
    if (!userId) return { error: "Not signed in." };
    const { error } = await this.client.from("profiles").upsert({
      user_id: userId,
      display_name: input.displayName ?? null,
      preferred_language: input.preferredLanguage ?? "en",
      updated_at: new Date().toISOString(),
    });
    return error ? { error: error.message } : {};
  }

  async getPreferences(): Promise<UserPreferences | null> {
    const userId = await this.getSessionUserId();
    if (!userId) return null;
    const { data } = await this.client
      .from("user_preferences")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    return data ? mapPrefs(data) : null;
  }

  async upsertPreferences(
    prefs: Partial<
      Pick<
        UserPreferences,
        "defaultImageFormat" | "defaultImageQuality" | "preserveAspectRatio"
      >
    >,
  ): Promise<{ error?: string }> {
    const userId = await this.getSessionUserId();
    if (!userId) return { error: "Not signed in." };
    const { error } = await this.client.from("user_preferences").upsert({
      user_id: userId,
      default_image_format: prefs.defaultImageFormat ?? null,
      default_image_quality: prefs.defaultImageQuality ?? null,
      preserve_aspect_ratio: prefs.preserveAspectRatio ?? true,
      updated_at: new Date().toISOString(),
    });
    return error ? { error: error.message } : {};
  }

  async listFavorites(): Promise<FavoriteTool[]> {
    const userId = await this.getSessionUserId();
    if (!userId) return [];
    const { data } = await this.client
      .from("favorite_tools")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    return (data ?? []).map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      toolId: String(row.tool_id),
      createdAt: String(row.created_at),
    }));
  }

  async addFavorite(toolId: string): Promise<{ error?: string }> {
    const userId = await this.getSessionUserId();
    if (!userId) return { error: "Not signed in." };
    const { error } = await this.client.from("favorite_tools").insert({
      user_id: userId,
      tool_id: toolId,
    });
    return error ? { error: error.message } : {};
  }

  async removeFavorite(toolId: string): Promise<{ error?: string }> {
    const userId = await this.getSessionUserId();
    if (!userId) return { error: "Not signed in." };
    const { error } = await this.client
      .from("favorite_tools")
      .delete()
      .eq("user_id", userId)
      .eq("tool_id", toolId);
    return error ? { error: error.message } : {};
  }

  async listConversionHistory(limit = 50): Promise<ConversionEventRecord[]> {
    const userId = await this.getSessionUserId();
    if (!userId) return [];
    const { data } = await this.client
      .from("conversion_events")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data ?? []).map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      toolId: String(row.tool_id),
      inputFormat: String(row.input_format),
      outputFormat: String(row.output_format),
      sizeBucket: String(row.size_bucket),
      pageCountBucket: row.page_count_bucket
        ? String(row.page_count_bucket)
        : null,
      durationMs: Number(row.duration_ms),
      success: Boolean(row.success),
      engine: row.engine ? String(row.engine) : null,
      createdAt: String(row.created_at),
    }));
  }

  async recordConversionEvent(input: SafeConversionEventInput): Promise<void> {
    const userId = await this.getSessionUserId();
    if (!userId) return;
    const safe = sanitizeConversionEventInput(input);
    await this.client.from("conversion_events").insert({
      user_id: userId,
      tool_id: safe.toolId,
      input_format: safe.inputFormat,
      output_format: safe.outputFormat,
      size_bucket: safe.sizeBucket,
      page_count_bucket: safe.pageCountBucket,
      duration_ms: safe.durationMs,
      success: safe.success,
      engine: safe.engine,
    });
  }

  async clearConversionHistory(): Promise<{ error?: string }> {
    const userId = await this.getSessionUserId();
    if (!userId) return { error: "Not signed in." };
    const { error } = await this.client
      .from("conversion_events")
      .delete()
      .eq("user_id", userId);
    return error ? { error: error.message } : {};
  }

  async deleteAccountData(): Promise<{ error?: string }> {
    const userId = await this.getSessionUserId();
    if (!userId) return { error: "Not signed in." };
    await this.client.from("conversion_events").delete().eq("user_id", userId);
    await this.client.from("favorite_tools").delete().eq("user_id", userId);
    await this.client.from("user_preferences").delete().eq("user_id", userId);
    await this.client.from("profiles").delete().eq("user_id", userId);
    await this.signOut();
    return {};
  }

  async exportUserData(): Promise<UserDataExport> {
    const [profile, preferences, favorites, conversionHistory] =
      await Promise.all([
        this.getProfile(),
        this.getPreferences(),
        this.listFavorites(),
        this.listConversionHistory(500),
      ]);
    return buildUserDataExport({
      profile,
      preferences,
      favorites,
      conversionHistory,
    });
  }
}
