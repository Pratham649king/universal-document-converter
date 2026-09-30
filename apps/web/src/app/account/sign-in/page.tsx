"use client";

import { trackAuthError } from "@udc/analytics";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AccountShell } from "@/components/account/account-shell";
import { BackendNotice } from "@/components/account/backend-notice";
import { useAccount } from "@/contexts/account-context";

export default function SignInPage() {
  const { repo, configured, refreshSession, status } = useAccount();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const result =
      mode === "sign-in"
        ? await repo.signInWithPassword(email, password)
        : await repo.signUpWithPassword(email, password);
    if (result.error) {
      setError(result.error);
      trackAuthError({
        code: mode === "sign-in" ? "sign_in_failed" : "sign_up_failed",
        mode,
      });
      return;
    }
    await refreshSession();
    if (mode === "sign-up") {
      setMessage("Account created. Check your email if confirmation is required.");
    }
    router.push("/account/profile");
  }

  return (
    <AccountShell title="Sign in" path="/account/sign-in">
      <BackendNotice />
      <p className="mt-4 text-sm text-stone-600">
        Accounts are optional. Save favorites, preferences, and metadata-only
        conversion history — never your files.
      </p>
      {!configured ? (
        <p className="mt-6 text-sm text-stone-700">
          <Link href="/merge-pdf" className="text-teal-800 hover:underline">
            Continue as guest
          </Link>{" "}
          and use any tool without signing in.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-stone-800 mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-800 mb-1" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              required
              minLength={8}
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p className="text-sm text-red-700" role="alert">{error}</p>
          )}
          {message && (
            <p className="text-sm text-teal-800" role="status">{message}</p>
          )}
          <button
            type="submit"
            disabled={status === "loading"}
            className="rounded-full bg-stone-900 text-white px-6 py-2.5 text-sm font-medium min-h-[44px]"
          >
            {mode === "sign-in" ? "Sign in" : "Create account"}
          </button>
          <button
            type="button"
            className="text-sm text-teal-800 hover:underline ml-4"
            onClick={() =>
              setMode(mode === "sign-in" ? "sign-up" : "sign-in")
            }
          >
            {mode === "sign-in"
              ? "Need an account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </form>
      )}
    </AccountShell>
  );
}
