"use client";

import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (status !== "signed-in") return;
    repo.listConversionHistory().then((events) => {
      setRows(events.map((e) => formatHistoryRow(e, resolveToolLabel)));
    });
  }, [repo, status]);

  async function clearHistory() {
    const result = await repo.clearConversionHistory();
    if (!result.error) setRows([]);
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
          {rows.length === 0 ? (
            <p className="mt-6 text-sm text-stone-600">No history yet.</p>
          ) : (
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
            className="mt-6 rounded-full border border-stone-300 px-5 py-2.5 text-sm min-h-[44px]"
          >
            Clear history
          </button>
        </>
      )}
    </AccountShell>
  );
}
