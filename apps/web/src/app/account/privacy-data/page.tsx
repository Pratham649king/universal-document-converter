"use client";

import { useState } from "react";
import Link from "next/link";
import {
  serializeUserDataExport,
  suggestExportDownloadFilename,
} from "@udc/account-core";
import { AccountShell } from "@/components/account/account-shell";
import { BackendNotice } from "@/components/account/backend-notice";
import { useAccount } from "@/contexts/account-context";

export default function PrivacyDataPage() {
  const { repo, status, refreshSession } = useAccount();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"export" | "stored" | "full" | null>(null);

  async function exportData() {
    if (busy) return;
    setBusy("export");
    setError(null);
    setMessage(null);
    try {
      const data = await repo.exportUserData();
      const json = serializeUserDataExport(data);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = suggestExportDownloadFilename(data.exportedAt);
      a.click();
      URL.revokeObjectURL(url);
      setMessage("Export downloaded. It contains account metadata only — not your files.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setBusy(null);
    }
  }

  async function deleteStoredData() {
    if (busy) return;
    const ok = window.confirm(
      "Delete stored account data?\n\nThis removes your profile, preferences, favorites, and conversion history from our database.\n\nYour documents were never stored. Your sign-in (auth) account will remain until you delete the entire account or use full account deletion below.",
    );
    if (!ok) return;
    setBusy("stored");
    setError(null);
    setMessage(null);
    const result = await repo.deleteStoredAccountData();
    if (result.error) {
      setError(result.error);
    } else {
      setMessage(
        "Stored account data deleted. You have been signed out. You can sign in again with the same email.",
      );
      await refreshSession();
    }
    setBusy(null);
  }

  async function deleteEntireAccount() {
    if (busy) return;
    const ok = window.confirm(
      "Permanently delete your entire account?\n\nThis removes your sign-in and all stored account data. This cannot be undone.\n\nRequires the delete-account Edge Function to be deployed on your Supabase project.",
    );
    if (!ok) return;
    const typed = window.prompt(
      'Type DELETE to confirm permanent account deletion:',
    );
    if (typed !== "DELETE") {
      setError("Confirmation did not match. Account was not deleted.");
      return;
    }
    setBusy("full");
    setError(null);
    setMessage(null);
    const result = await repo.deleteEntireAccount();
    if (result.error) {
      setError(result.error);
    } else {
      setMessage("Your account has been deleted. You have been signed out.");
      await refreshSession();
    }
    setBusy(null);
  }

  return (
    <AccountShell title="Privacy & data" path="/account/privacy-data">
      <BackendNotice />
      <p className="mt-4 text-sm text-stone-600">
        We do not store your documents. Tools below affect account metadata only.
        See the{" "}
        <Link href="/privacy" className="text-teal-800 hover:underline">
          privacy page
        </Link>.
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-sm font-semibold text-stone-900">Export my data</h2>
        <p className="text-sm text-stone-600">
          JSON download: profile, preferences, favorites, and conversion history
          metadata. No files, filenames, or tokens.
        </p>
        <button
          type="button"
          onClick={exportData}
          disabled={status !== "signed-in" || busy !== null}
          className="rounded-full border border-stone-300 px-5 py-2.5 text-sm min-h-[44px] disabled:opacity-40"
        >
          {busy === "export" ? "Preparing…" : "Export my data (JSON)"}
        </button>
      </section>

      <section className="mt-10 space-y-3 border-t border-stone-200 pt-8">
        <h2 className="text-sm font-semibold text-stone-900">
          Delete stored account data
        </h2>
        <p className="text-sm text-stone-600">
          Removes profile, preferences, favorites, and history. Does{" "}
          <strong>not</strong> remove your auth sign-in — you can still log in.
        </p>
        <button
          type="button"
          onClick={deleteStoredData}
          disabled={status !== "signed-in" || busy !== null}
          className="rounded-full border border-amber-300 text-amber-900 px-5 py-2.5 text-sm min-h-[44px] disabled:opacity-40"
        >
          {busy === "stored" ? "Deleting…" : "Delete stored account data"}
        </button>
      </section>

      <section className="mt-10 space-y-3 border-t border-stone-200 pt-8">
        <h2 className="text-sm font-semibold text-stone-900">
          Delete my entire account
        </h2>
        <p className="text-sm text-stone-600">
          Permanently deletes your sign-in and all stored account data (server-side).
          Documents are never stored on our servers.
        </p>
        <button
          type="button"
          onClick={deleteEntireAccount}
          disabled={status !== "signed-in" || busy !== null}
          className="rounded-full border border-red-300 text-red-800 px-5 py-2.5 text-sm min-h-[44px] disabled:opacity-40"
        >
          {busy === "full" ? "Deleting…" : "Delete my entire account"}
        </button>
      </section>

      {status === "guest" && (
        <p className="mt-8 text-sm text-stone-600">Sign in to use these tools.</p>
      )}
      {message && (
        <p className="mt-4 text-sm text-stone-800" role="status">{message}</p>
      )}
      {error && (
        <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>
      )}
    </AccountShell>
  );
}
