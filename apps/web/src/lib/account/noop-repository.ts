import {
  buildUserDataExport,
  type ConversionEventRecord,
  type FavoriteTool,
  type UserDataExport,
  type UserPreferences,
  type UserProfile,
} from "@udc/account-core";
import type { AccountRepository } from "./types";

export class NoopAccountRepository implements AccountRepository {
  readonly configured = false;

  async getSessionUserId(): Promise<string | null> {
    return null;
  }

  async signInWithPassword(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async signUpWithPassword(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async signOut(): Promise<void> {}

  async getProfile(): Promise<UserProfile | null> {
    return null;
  }

  async upsertProfile(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async getPreferences(): Promise<UserPreferences | null> {
    return null;
  }

  async upsertPreferences(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async listFavorites(): Promise<FavoriteTool[]> {
    return [];
  }

  async addFavorite(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async removeFavorite(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async listConversionHistory(): Promise<ConversionEventRecord[]> {
    return [];
  }

  async recordConversionEvent(): Promise<void> {}

  async clearConversionHistory(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async deleteStoredAccountData(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async deleteEntireAccount(): Promise<{ error?: string }> {
    return { error: "Account services are not configured." };
  }

  async exportUserData(): Promise<UserDataExport> {
    return buildUserDataExport({
      profile: null,
      preferences: null,
      favorites: [],
      conversionHistory: [],
    });
  }
}
