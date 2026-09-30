/**
 * Live Supabase RLS — publishable/anon client only (no service role).
 * Requires .env.rls-test.local at repo root (see .env.rls-test.local.example).
 */
import { afterAll, beforeAll, describe, it } from "vitest";
import {
  cleanupUserARows,
  rlsLiveCaseNames,
  runRlsLiveCase,
  seedUserAForRlsTests,
  signInTestUser,
  type RlsLiveContext,
} from "./rls-live-runner";

function env(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

const url = env("SUPABASE_TEST_URL");
const anonKey = env("SUPABASE_TEST_ANON_KEY");
const emailA = env("SUPABASE_TEST_USER_A_EMAIL");
const passA = env("SUPABASE_TEST_USER_A_PASSWORD");
const emailB = env("SUPABASE_TEST_USER_B_EMAIL");
const passB = env("SUPABASE_TEST_USER_B_PASSWORD");

const liveConfigured = Boolean(
  url && anonKey && emailA && passA && emailB && passB,
);

describe.sequential.skipIf(!liveConfigured)("Supabase RLS live isolation", () => {
  let ctx: RlsLiveContext;

  beforeAll(async () => {
    const a = await signInTestUser(url!, anonKey!, "A", emailA!, passA!);
    const b = await signInTestUser(url!, anonKey!, "B", emailB!, passB!);
    ctx = {
      url: url!,
      anonKey: anonKey!,
      clientA: a.client,
      clientB: b.client,
      userAId: a.userId,
      favoriteIdA: "",
      eventIdA: "",
    };
    await seedUserAForRlsTests(ctx);
  });

  afterAll(async () => {
    if (!ctx.clientA || !ctx.userAId) return;
    await cleanupUserARows(ctx);
  });

  for (const name of rlsLiveCaseNames()) {
    it(name, async () => {
      await runRlsLiveCase(ctx, name);
    });
  }
});
