/**
 * Full account deletion (auth.users + cascaded public rows).
 * Admin key from hosted SUPABASE_SECRET_KEYS (sb_secret_*) with legacy fallback.
 * Identity from verified JWT only; never from request body/query.
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import { resolvePublishableApiKey, resolveSecretApiKey } from "./keys.ts";

const DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];

function buildAllowedOrigins(): Set<string> {
  const allowed = new Set(DEV_ORIGINS);
  const appOrigin = Deno.env.get("APP_ORIGIN")?.trim();
  if (appOrigin) {
    allowed.add(appOrigin.replace(/\/$/, ""));
  }
  return allowed;
}

function normalizeOrigin(origin: string): string {
  return origin.replace(/\/$/, "");
}

function isOriginAllowed(request: Request): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) {
    return true;
  }
  return buildAllowedOrigins().has(normalizeOrigin(origin));
}

function corsHeaders(request: Request): Record<string, string> {
  const base = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  const origin = request.headers.get("Origin");
  if (origin && isOriginAllowed(request)) {
    return { ...base, "Access-Control-Allow-Origin": origin };
  }
  return base;
}

function json(
  request: Request,
  body: Record<string, unknown>,
  status: number,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(request), "Content-Type": "application/json" },
  });
}

function isUserAlreadyDeletedError(message: string): boolean {
  const m = message.toLowerCase();
  return m.includes("not found") || m.includes("user not found");
}

Deno.serve(async (req: Request) => {
  if (!isOriginAllowed(req)) {
    return json(req, { error: "Forbidden" }, 403);
  }

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }

  if (req.method !== "POST") {
    return json(req, { error: "Method not allowed" }, 405);
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return json(req, { error: "Unauthorized" }, 401);
  }

  const jwt = authHeader.slice("Bearer ".length).trim();
  if (!jwt) {
    return json(req, { error: "Unauthorized" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = resolvePublishableApiKey();
  const secretKey = resolveSecretApiKey();

  if (!supabaseUrl || !publishableKey || !secretKey) {
    return json(req, { error: "Server configuration incomplete" }, 500);
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const {
    data: { user },
    error: userError,
  } = await userClient.auth.getUser(jwt);

  if (userError || !user?.id) {
    return json(req, { error: "Unauthorized" }, 401);
  }

  const targetUserId = user.id;

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: deleteError } = await admin.auth.admin.deleteUser(targetUserId);

  if (deleteError) {
    if (isUserAlreadyDeletedError(deleteError.message ?? "")) {
      return json(req, { ok: true }, 200);
    }
    return json(req, { error: "Account deletion failed" }, 500);
  }

  return json(req, { ok: true }, 200);
});
