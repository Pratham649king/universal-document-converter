/**
 * Live RLS assertions — publishable/anon clients only (never admin/service role).
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const RLS_LIVE_MARKER = "UDC_RLS_LIVE_TEST";
export const RLS_FAV_TOOL_ID = "rls-live-test-favorite";
export const RLS_FAV_TOOL_B = "rls-live-test-favorite-b";

export const UDC_RLS_HARNESS_METADATA_KEY = "udc_rls_harness_run_id";

const ACCOUNT_TABLES = [
  "profiles",
  "user_preferences",
  "favorite_tools",
  "conversion_events",
] as const;

export interface RlsLiveContext {
  url: string;
  anonKey: string;
  clientA: SupabaseClient;
  clientB: SupabaseClient;
  userAId: string;
  favoriteIdA: string;
  eventIdA: string;
}

export async function signInTestUser(
  url: string,
  anonKey: string,
  label: "A" | "B",
  email: string,
  password: string,
): Promise<{ client: SupabaseClient; userId: string }> {
  const client = createClient(url, anonKey);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error(`Sign-in failed for test user ${label}: ${error.message}`);
  }
  const { data } = await client.auth.getSession();
  const userId = data.session?.user?.id;
  if (!userId) throw new Error(`No session for test user ${label}`);
  return { client, userId };
}

export async function seedUserAForRlsTests(ctx: RlsLiveContext): Promise<void> {
  const { error: profileErr } = await ctx.clientA.from("profiles").upsert({
    user_id: ctx.userAId,
    display_name: `${RLS_LIVE_MARKER}_A`,
    preferred_language: "en",
  });
  if (profileErr) throw new Error(`Setup profile A: ${profileErr.message}`);

  const { error: prefErr } = await ctx.clientA.from("user_preferences").upsert({
    user_id: ctx.userAId,
    default_image_quality: 0.8,
    preserve_aspect_ratio: true,
  });
  if (prefErr) throw new Error(`Setup prefs A: ${prefErr.message}`);

  const { data: fav, error: favErr } = await ctx.clientA
    .from("favorite_tools")
    .upsert(
      { user_id: ctx.userAId, tool_id: RLS_FAV_TOOL_ID },
      { onConflict: "user_id,tool_id" },
    )
    .select("id")
    .single();
  if (favErr || !fav) throw new Error(`Setup favorite A: ${favErr?.message}`);

  ctx.favoriteIdA = String(fav.id);

  const { data: ev, error: evErr } = await ctx.clientA
    .from("conversion_events")
    .insert({
      user_id: ctx.userAId,
      tool_id: "merge-pdf",
      input_format: "pdf",
      output_format: "pdf",
      size_bucket: "<1MB",
      page_count_bucket: "1-5",
      duration_ms: 100,
      success: true,
      engine: "pdf-engine",
    })
    .select("id")
    .single();
  if (evErr || !ev) throw new Error(`Setup event A: ${evErr?.message}`);
  ctx.eventIdA = String(ev.id);
}

export async function cleanupUserARows(ctx: RlsLiveContext): Promise<void> {
  await ctx.clientA.from("conversion_events").delete().eq("user_id", ctx.userAId);
  await ctx.clientA
    .from("favorite_tools")
    .delete()
    .eq("user_id", ctx.userAId)
    .in("tool_id", [RLS_FAV_TOOL_ID, RLS_FAV_TOOL_B]);
  await ctx.clientA.from("user_preferences").delete().eq("user_id", ctx.userAId);
  await ctx.clientA.auth.signOut();
  await ctx.clientB.auth.signOut();
}

type RlsCase = { name: string; run: (ctx: RlsLiveContext) => Promise<void> };

function expectTruthy(value: unknown, message: string): void {
  if (!value) throw new Error(message);
}

function expectNull(value: unknown, message: string): void {
  if (value !== null) throw new Error(message);
}

function expectLength(
  data: unknown[] | null | undefined,
  length: number,
  message: string,
): void {
  const len = (data ?? []).length;
  if (len !== length) throw new Error(`${message} (got length ${len})`);
}

function expectMatch(text: string, pattern: RegExp, message: string): void {
  if (!pattern.test(text)) throw new Error(message);
}

const RLS_LIVE_CASES: RlsCase[] = [
  ...ACCOUNT_TABLES.map((table) => ({
    name: `anon cannot read ${table}`,
    run: async (ctx: RlsLiveContext) => {
      const anon = createClient(ctx.url, ctx.anonKey);
      const { error } = await anon.from(table).select("user_id").limit(1);
      expectTruthy(error, `expected permission error for anon on ${table}`);
      expectMatch(
        error!.message.toLowerCase(),
        /permission denied|row-level security/,
        `unexpected anon error on ${table}`,
      );
    },
  })),
  {
    name: "user A can read own profile",
    run: async (ctx) => {
      const { data, error } = await ctx.clientA
        .from("profiles")
        .select("*")
        .eq("user_id", ctx.userAId)
        .maybeSingle();
      expectNull(error, "read own profile");
      if (data?.display_name !== `${RLS_LIVE_MARKER}_A`) {
        throw new Error("unexpected display_name");
      }
    },
  },
  {
    name: "user A can update own profile",
    run: async (ctx) => {
      const { error } = await ctx.clientA
        .from("profiles")
        .update({ display_name: `${RLS_LIVE_MARKER}_A_UPDATED` })
        .eq("user_id", ctx.userAId);
      expectNull(error, "update own profile");
      const { data } = await ctx.clientA
        .from("profiles")
        .select("display_name")
        .eq("user_id", ctx.userAId)
        .single();
      if (data?.display_name !== `${RLS_LIVE_MARKER}_A_UPDATED`) {
        throw new Error("profile not updated");
      }
    },
  },
  {
    name: "user A can read and update own preferences",
    run: async (ctx) => {
      const { error: upErr } = await ctx.clientA
        .from("user_preferences")
        .update({ default_image_quality: 0.65 })
        .eq("user_id", ctx.userAId);
      expectNull(upErr, "update preferences");
      const { data, error } = await ctx.clientA
        .from("user_preferences")
        .select("default_image_quality")
        .eq("user_id", ctx.userAId)
        .single();
      expectNull(error, "read preferences");
      if (data?.default_image_quality !== 0.65) {
        throw new Error("preference value mismatch");
      }
    },
  },
  {
    name: "user A can add and remove own favorite",
    run: async (ctx) => {
      const { error: insErr } = await ctx.clientA.from("favorite_tools").insert({
        user_id: ctx.userAId,
        tool_id: RLS_FAV_TOOL_B,
      });
      expectNull(insErr, "insert favorite");
      const { error: delErr } = await ctx.clientA
        .from("favorite_tools")
        .delete()
        .eq("user_id", ctx.userAId)
        .eq("tool_id", RLS_FAV_TOOL_B);
      expectNull(delErr, "delete favorite");
    },
  },
  {
    name: "user A can read own conversion history",
    run: async (ctx) => {
      const { data, error } = await ctx.clientA
        .from("conversion_events")
        .select("id")
        .eq("user_id", ctx.userAId)
        .eq("id", ctx.eventIdA);
      expectNull(error, "read history");
      expectLength(data, 1, "history row count");
    },
  },
  {
    name: "user A can delete own conversion event",
    run: async (ctx) => {
      const { data, error } = await ctx.clientA
        .from("conversion_events")
        .delete()
        .eq("id", ctx.eventIdA)
        .select("id");
      expectNull(error, "delete own event");
      expectLength(data, 1, "deleted event count");
      ctx.eventIdA = "";
    },
  },
  {
    name: "user B cannot read user A profile",
    run: async (ctx) => {
      const { data, error } = await ctx.clientB
        .from("profiles")
        .select("*")
        .eq("user_id", ctx.userAId);
      expectNull(error, "B read A profile error");
      expectLength(data, 0, "B must not see A profile");
    },
  },
  {
    name: "user B cannot update user A profile",
    run: async (ctx) => {
      const { data, error } = await ctx.clientB
        .from("profiles")
        .update({ display_name: `${RLS_LIVE_MARKER}_INTRUSION` })
        .eq("user_id", ctx.userAId)
        .select();
      expectNull(error, "B update A profile");
      expectLength(data, 0, "B must not update A profile");
    },
  },
  {
    name: "user B cannot read user A preferences",
    run: async (ctx) => {
      const { data } = await ctx.clientB
        .from("user_preferences")
        .select("*")
        .eq("user_id", ctx.userAId);
      expectLength(data, 0, "B must not read A preferences");
    },
  },
  {
    name: "user B cannot update user A preferences",
    run: async (ctx) => {
      const { data, error } = await ctx.clientB
        .from("user_preferences")
        .update({ default_image_quality: 0.1 })
        .eq("user_id", ctx.userAId)
        .select();
      expectNull(error, "B update A prefs");
      expectLength(data, 0, "B must not update A preferences");
    },
  },
  {
    name: "user B cannot insert favorite for user A",
    run: async (ctx) => {
      const { error } = await ctx.clientB.from("favorite_tools").insert({
        user_id: ctx.userAId,
        tool_id: "split-pdf",
      });
      expectTruthy(error, "B insert for A must fail");
    },
  },
  {
    name: "user B cannot delete user A favorite",
    run: async (ctx) => {
      if (!ctx.favoriteIdA) return;
      const { data, error } = await ctx.clientB
        .from("favorite_tools")
        .delete()
        .eq("id", ctx.favoriteIdA)
        .select();
      expectNull(error, "B delete A favorite");
      expectLength(data, 0, "B must not delete A favorite");
    },
  },
  {
    name: "user B cannot read user A conversion history",
    run: async (ctx) => {
      const { data } = await ctx.clientB
        .from("conversion_events")
        .select("*")
        .eq("user_id", ctx.userAId);
      expectLength(data, 0, "B must not read A history");
    },
  },
  {
    name: "user B cannot delete user A conversion event by id",
    run: async (ctx) => {
      if (!ctx.eventIdA) return;
      const { data } = await ctx.clientB
        .from("conversion_events")
        .delete()
        .eq("id", ctx.eventIdA)
        .select();
      expectLength(data, 0, "B must not delete A event");
    },
  },
];

export const RLS_LIVE_TEST_COUNT = RLS_LIVE_CASES.length;

export interface RlsLiveSuiteResult {
  passed: number;
  failed: number;
  failures: { name: string; message: string }[];
}

export async function runRlsLiveTestSuite(
  ctx: RlsLiveContext,
): Promise<RlsLiveSuiteResult> {
  const failures: { name: string; message: string }[] = [];
  let passed = 0;
  for (const case_ of RLS_LIVE_CASES) {
    try {
      await case_.run(ctx);
      passed += 1;
    } catch (e) {
      failures.push({
        name: case_.name,
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }
  return {
    passed,
    failed: failures.length,
    failures,
  };
}

/** Vitest: one `it` per case name (shared context from beforeAll). */
export function rlsLiveCaseNames(): string[] {
  return RLS_LIVE_CASES.map((c) => c.name);
}

export async function runRlsLiveCase(
  ctx: RlsLiveContext,
  name: string,
): Promise<void> {
  const case_ = RLS_LIVE_CASES.find((c) => c.name === name);
  if (!case_) throw new Error(`Unknown RLS case: ${name}`);
  await case_.run(ctx);
}
