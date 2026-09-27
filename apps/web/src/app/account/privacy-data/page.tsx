"use client";

import { useState } from "react";
import Link from "next/link";
import { AccountShell } from "@/components/account/account-shell";
import { BackendNotice } from "@/components/account/backend-notice";
import { useAccount } from "@/contexts/account-context";

export default function PrivacyDataPage() {
  const { repo, status } = useAccount();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function exportData() {
    setError(null);
    const data = await repo.exportUserData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "udc-account-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Download started.");
  }

  async function deleteAccount() {
    if (
      !window.confirm(
        "Delete all stored profile, preferences, favorites, and conversion history?",
      )
    ) {
      return;
    }
    const result = await repo.deleteAccountData();
    if (result.error) {
      setError(result.error);
    } else {
      setMessage(
        "Stored profile, preferences, favorites, and history removed. Auth user record may remain until production server deletion is configured.",
      );
    }
  }

  return (
    <AccountShell title="Privacy & data" path="/account/privacy-data">
      <BackendNotice />
      <p className="mt-4 text-sm text-stone-600">
        We do not store your documents. Exports include account metadata only. See
        the{" "}
        <Link href="/privacy" className="text-teal-800 hover:underline">
          privacy page
        </Link>{" "}
        for details.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={exportData}
          disabled={status !== "signed-in"}
          className="rounded-full border border-stone-300 px-5 py-2.5 text-sm min-h-[44px] disabled:opacity-40"
        >
          Export my data (JSON)
        </button>
        <button
          type="button"
          onClick={deleteAccount}
          disabled={status !== "signed-in"}
          className="rounded-full border border-red-200 text-red-800 px-5 py-2.5 text-sm min-h-[44px] disabled:opacity-40"
        >
          Delete account data
        </button>
      </div>
      {status === "guest" && (
        <p className="mt-4 text-sm text-stone-600">Sign in to export or delete.</p>
      )}
      {message && (
        <p className="mt-4 text-sm text-stone-800" role="status">{message}</p>
      )}
      {error && (
        <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>
      )}
      <p className="mt-6 text-xs text-stone-500">
        Removing rows in Supabase does not delete the auth user record until a
        production Edge Function with the service role is configured. Document this
        before claiming full erasure in marketing copy.
      </p>
    </AccountShell>
  );
}
