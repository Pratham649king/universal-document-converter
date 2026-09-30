"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  formatHistoryRow,
  type HistoryRowView,
} from "@udc/account-core";
import { AccountShell } from "@/components/account/account-shell";
import { BackendNotice } from "@/components/account/backend-notice";
import { getSupportedTools } from "@/config/tools";
import { useAccount } from "@/contexts/account-context";

function resolveToolLabel(toolId: string): string | null {
  const tool = getSupportedTools().find((t) => t.id === toolId);
  return tool?.title ?? null;
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return "Today";
  return d.toLocaleDateString();
}

export default function HistoryPage() {
  const { repo, status } = useAccount();
  const [rows, setRows] = useState<HistoryRowView[]>([]);
  const [loading, setLoading] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    if (status !== "signed-in") return;
    setLoading(true);
    setError(null);
    const events = await repo.listConversionHistory();
    setRows(events.map((e) => formatHistoryRow(e, resolveToolLabel)));
    setLoading(false);
  }, [repo, status]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function clearHistory() {
    if (clearing) return;
    if (rows.length === 0) {
      setSuccess("No history to clear.");
      return;
    }
    const ok = window.confirm(
      "Clear all conversion history for your account?\n\nThis only removes metadata (tool types, format buckets, timing). It does not affect your files.",
    );
    if (!ok) return;
    setClearing(true);
    setError(null);
    setSuccess(null);
    const result = await repo.clearConversionHistory();
    if (result.error) {
      setError(result.error);
    } else {
      setRows([]);
      setSuccess("History cleared.");
    }
    setClearing(false);
  }

  return (
    <AccountShell title="History" path="/account/history">
      <BackendNotice />
      <p className="mt-4 text-sm text-stone-600">
        Metadata only — tool type, format buckets, and outcome. No filenames or
        file contents are stored.
      </p>
      {status === "guest" && (
        <p className="mt-4 text-sm">
          <Link href="/account/sign-in" className="text-teal-800 hover:underline">
            Sign in
          </Link>{" "}
          to see your history.
        </p>
      )}
      {status === "signed-in" && (
        <>
          {loading && (
            <p className="mt-6 text-sm text-stone-500">Loading…</p>
          )}
          {!loading && rows.length === 0 && (
            <p className="mt-6 text-sm text-stone-600">No history yet.</p>
          )}
          {!loading && rows.length > 0 && (
            <ul className="mt-6 divide-y divide-stone-200 border border-stone-200 rounded-xl bg-white">
              {rows.map((row) => (
                <li key={row.id} className="px-4 py-3 text-sm">
                  <p className="font-medium text-stone-900">{row.label}</p>
                  <p className="text-stone-600">
                    {row.detail} · {formatWhen(row.when)}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={clearHistory}
            disabled={clearing}
            className="mt-6 rounded-full border border-stone-300 px-5 py-2.5 text-sm min-h-[44px] disabled:opacity-40"
          >
            {clearing ? "Clearing…" : "Clear history"}
          </button>
          {success && (
            <p className="mt-3 text-sm text-teal-800" role="status">{success}</p>
          )}
          {error && (
            <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>
          )}
        </>
      )}
    </AccountShell>
  );
}
