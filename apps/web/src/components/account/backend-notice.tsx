"use client";

import { useAccount } from "@/contexts/account-context";

export function BackendNotice() {
  const { configured, status } = useAccount();
  if (configured) return null;
  return (
    <p
      className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      role="status"
    >
      Account services are not configured in this environment. All conversion tools
      still work in guest mode. Set{" "}
      <code className="text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
      <code className="text-xs">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>{" "}
      (legacy fallback: <code className="text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>)
      to enable sign-in (see{" "}
      <code className="text-xs">apps/web/.env.production.example</code>).
      {status === "unavailable" ? "" : ""}
    </p>
  );
}
