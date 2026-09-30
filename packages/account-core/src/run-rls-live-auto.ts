/**
 * Automated live RLS harness: admin creates disposable users, anon-key assertions, cleanup.
 * Admin credential only in this Node process — never used for RLS assertions.
 */
import { randomBytes } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { resolveSecretApiKeyFromEnv } from "./hosted-api-keys.js";
import { loadEnvFile } from "./load-env-file.js";
import {
  RLS_LIVE_TEST_COUNT,
  runRlsLiveTestSuite,
  seedUserAForRlsTests,
  signInTestUser,
  UDC_RLS_HARNESS_METADATA_KEY,
  type RlsLiveContext,
} from "./rls-live-runner.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const adminEnvPath = join(repoRoot, ".env.rls-admin-test.local");

function env(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

function resolveAdminSecret(): string | null {
  const direct = env("SUPABASE_TEST_ADMIN_SECRET_KEY");
  if (direct) return direct;
  return resolveSecretApiKeyFromEnv(env);
}

interface DisposableUser {
  id: string;
  email: string;
  password: string;
}

async function createDisposableUser(
  admin: SupabaseClient,
  runId: string,
  suffix: "a" | "b",
): Promise<DisposableUser> {
  const email = `udc-rls-test-${runId}-${suffix}@udc-rls-disposable.invalid`;
  const password = randomBytes(24).toString("base64url");
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      [UDC_RLS_HARNESS_METADATA_KEY]: runId,
      udc_rls_disposable: true,
    },
  });
  if (error || !data.user?.id) {
    throw new Error(
      `Disposable user ${suffix} creation failed: ${error?.message ?? "no user id"}`,
    );
  }
  return { id: data.user.id, email, password };
}

async function deleteDisposableUser(
  admin: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { error } = await admin.auth.admin.deleteUser(userId);
  return !error;
}

function printConfigHelp(): void {
  console.error(
    "RLS live auto: missing configuration.\n" +
      "Copy .env.rls-admin-test.local.example → .env.rls-admin-test.local at repo root.\n" +
      "Set SUPABASE_TEST_URL, SUPABASE_TEST_ANON_KEY, and SUPABASE_TEST_ADMIN_SECRET_KEY.\n" +
      "Do not commit that file. Do not paste secrets into chat.",
  );
}

function printSummary(opts: {
  usersCreated: number;
  passed: number;
  failed: number;
  deleted: number;
  residual: number;
  failures: { name: string; message: string }[];
  harnessError: string | null;
  cleanupFailures: string[];
}): void {
  if (opts.harnessError) {
    console.error(`Harness error: ${opts.harnessError}`);
  }
  for (const f of opts.failures) {
    console.error(`FAIL: ${f.name} — ${f.message}`);
  }
  for (const id of opts.cleanupFailures) {
    console.error(`Cleanup failed for user id: ${id}`);
  }
  console.log(`Created disposable users: ${opts.usersCreated}`);
  console.log(
    `RLS tests: ${opts.passed}/${RLS_LIVE_TEST_COUNT} passed` +
      (opts.failed > 0 ? ` (${opts.failed} failed)` : ""),
  );
  console.log(`Deleted disposable users: ${opts.deleted}`);
  console.log(`Residual test users: ${opts.residual}`);
}

async function main(): Promise<void> {
  loadEnvFile(adminEnvPath);

  const url = env("SUPABASE_TEST_URL");
  const anonKey = env("SUPABASE_TEST_ANON_KEY");
  const adminSecret = resolveAdminSecret();

  if (!url || !anonKey || !adminSecret) {
    printConfigHelp();
    process.exit(2);
  }

  const runId = `${Date.now()}-${randomBytes(4).toString("hex")}`;
  const admin = createClient(url, adminSecret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const createdThisRun: string[] = [];
  let usersCreated = 0;
  let deletedCount = 0;
  const cleanupFailures: string[] = [];

  let suitePassed = 0;
  let suiteFailed = 0;
  const suiteFailures: { name: string; message: string }[] = [];
  let harnessError: string | null = null;

  try {
    const userA = await createDisposableUser(admin, runId, "a");
    createdThisRun.push(userA.id);
    usersCreated = 1;

    let userB: DisposableUser;
    try {
      userB = await createDisposableUser(admin, runId, "b");
      createdThisRun.push(userB.id);
      usersCreated = 2;
    } catch (e) {
      harnessError =
        e instanceof Error ? e.message : "Disposable user B creation failed";
      throw e;
    }

    let clientA: Awaited<ReturnType<typeof signInTestUser>>["client"];
    let clientB: Awaited<ReturnType<typeof signInTestUser>>["client"];

    try {
      const a = await signInTestUser(url, anonKey, "A", userA.email, userA.password);
      clientA = a.client;
      const b = await signInTestUser(url, anonKey, "B", userB.email, userB.password);
      clientB = b.client;
    } catch (e) {
      harnessError = e instanceof Error ? e.message : "Authentication failed";
      throw e;
    }

    const ctx: RlsLiveContext = {
      url,
      anonKey,
      clientA,
      clientB,
      userAId: userA.id,
      favoriteIdA: "",
      eventIdA: "",
    };

    await seedUserAForRlsTests(ctx);

    const result = await runRlsLiveTestSuite(ctx);
    suitePassed = result.passed;
    suiteFailed = result.failed;
    suiteFailures.push(...result.failures);

    await clientA.auth.signOut();
    await clientB.auth.signOut();
  } catch (e) {
    if (!harnessError) {
      harnessError = e instanceof Error ? e.message : String(e);
    }
  } finally {
    for (const userId of createdThisRun) {
      const ok = await deleteDisposableUser(admin, userId);
      if (ok) {
        deletedCount += 1;
      } else {
        cleanupFailures.push(userId);
      }
    }
  }

  const residual = createdThisRun.length - deletedCount;

  printSummary({
    usersCreated,
    passed: suitePassed,
    failed: suiteFailed,
    deleted: deletedCount,
    residual,
    failures: suiteFailures,
    harnessError,
    cleanupFailures,
  });

  const exitCode =
    harnessError || suiteFailed > 0 || residual > 0 ? 1 : 0;
  process.exit(exitCode);
}

main();
