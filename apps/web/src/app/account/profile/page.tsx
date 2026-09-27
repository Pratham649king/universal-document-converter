"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AccountShell } from "@/components/account/account-shell";
import { BackendNotice } from "@/components/account/backend-notice";
import { useAccount } from "@/contexts/account-context";
import {
  sanitizeDisplayName,
  validateDisplayName,
  validatePreferredLanguage,
} from "@udc/account-core";

export default function ProfilePage() {
  const { repo, status, configured, refreshSession } = useAccount();
  const [displayName, setDisplayName] = useState("");
  const [language, setLanguage] = useState("en");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (status !== "signed-in") return;
    repo.getProfile().then((p) => {
      if (p) {
        setDisplayName(p.displayName ?? "");
        setLanguage(p.preferredLanguage);
      }
    });
  }, [repo, status]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const nameErr = validateDisplayName(displayName);
    const langErr = validatePreferredLanguage(language);
    if (nameErr || langErr) {
      setError(nameErr ?? langErr);
      return;
    }
    const result = await repo.upsertProfile({
      displayName: sanitizeDisplayName(displayName),
      preferredLanguage: language,
    });
    if (result.error) setError(result.error);
    else {
      setError(null);
      setSaved(true);
      await refreshSession();
    }
  }

  async function signOut() {
    await repo.signOut();
    await refreshSession();
  }

  return (
    <AccountShell title="Profile" path="/account/profile">
      <BackendNotice />
      {configured && status === "guest" && (
        <p className="mt-4 text-sm">
          <Link href="/account/sign-in" className="text-teal-800 hover:underline">
            Sign in
          </Link>{" "}
          to edit your profile.
        </p>
      )}
      {status === "signed-in" && (
        <form onSubmit={save} className="mt-6 space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="name">
              Display name
            </label>
            <input
              id="name"
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="lang">
              Preferred language
            </label>
            <input
              id="lang"
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          {saved && (
            <p className="text-sm text-teal-800" role="status">Saved.</p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-full bg-stone-900 text-white px-6 py-2.5 text-sm min-h-[44px]"
            >
              Save
            </button>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-stone-300 px-6 py-2.5 text-sm min-h-[44px]"
            >
              Sign out
            </button>
          </div>
        </form>
      )}
    </AccountShell>
  );
}
