"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AccountShell } from "@/components/account/account-shell";
import { BackendNotice } from "@/components/account/backend-notice";
import { getSupportedTools } from "@/config/tools";
import { useAccount } from "@/contexts/account-context";

export default function FavoritesPage() {
  const { repo, status } = useAccount();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const tools = getSupportedTools();

  useEffect(() => {
    if (status !== "signed-in") return;
    repo.listFavorites().then((rows) => {
      setFavoriteIds(new Set(rows.map((r) => r.toolId)));
    });
  }, [repo, status]);

  async function toggle(toolId: string) {
    if (status !== "signed-in") return;
    if (favoriteIds.has(toolId)) {
      await repo.removeFavorite(toolId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        next.delete(toolId);
        return next;
      });
    } else {
      await repo.addFavorite(toolId);
      setFavoriteIds((prev) => new Set(prev).add(toolId));
    }
  }

  const starred = tools.filter((t) => favoriteIds.has(t.id));

  return (
    <AccountShell title="Favorites" path="/account/favorites">
      <BackendNotice />
      {status === "guest" && (
        <p className="mt-4 text-sm">
          <Link href="/account/sign-in" className="text-teal-800 hover:underline">
            Sign in
          </Link>{" "}
          to save favorite tools.
        </p>
      )}
      {status === "signed-in" && (
        <>
          {starred.length > 0 && (
            <ul className="mt-6 space-y-2">
              {starred.map((t) => (
                <li key={t.id}>
                  <Link
                    href={t.path}
                    className="text-teal-800 hover:underline font-medium"
                  >
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-8 text-sm font-medium text-stone-800">All tools</p>
          <ul className="mt-3 space-y-2">
            {tools.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                <Link href={t.path} className="text-stone-800 hover:text-teal-800">
                  {t.title}
                </Link>
                <button
                  type="button"
                  className="text-teal-800 min-h-[44px] px-3"
                  onClick={() => toggle(t.id)}
                >
                  {favoriteIds.has(t.id) ? "Remove" : "Favorite"}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </AccountShell>
  );
}
