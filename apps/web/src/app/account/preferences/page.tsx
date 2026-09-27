"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  validatePreferences,
  writeGuestImagePrefs,
  readGuestImagePrefs,
  type ImageOutputFormat,
} from "@udc/account-core";
import { AccountShell } from "@/components/account/account-shell";
import { BackendNotice } from "@/components/account/backend-notice";
import { useAccount } from "@/contexts/account-context";

export default function PreferencesPage() {
  const { repo, status } = useAccount();
  const [format, setFormat] = useState<ImageOutputFormat>("auto");
  const [quality, setQuality] = useState(0.75);
  const [preserveAspect, setPreserveAspect] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (status === "signed-in") {
      repo.getPreferences().then((p) => {
        if (p) {
          if (p.defaultImageFormat) setFormat(p.defaultImageFormat);
          if (p.defaultImageQuality != null) setQuality(p.defaultImageQuality);
          setPreserveAspect(p.preserveAspectRatio);
        }
      });
    } else {
      const guest = readGuestImagePrefs();
      if (guest?.defaultImageFormat) setFormat(guest.defaultImageFormat);
      if (guest?.defaultImageQuality != null) setQuality(guest.defaultImageQuality);
      if (guest?.preserveAspectRatio != null) {
        setPreserveAspect(guest.preserveAspectRatio);
      }
    }
  }, [repo, status]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const validation = validatePreferences({
      defaultImageFormat: format,
      defaultImageQuality: quality,
      preserveAspectRatio: preserveAspect,
    });
    if (validation) {
      setError(validation);
      return;
    }
    if (status === "signed-in") {
      const result = await repo.upsertPreferences({
        defaultImageFormat: format,
        defaultImageQuality: quality,
        preserveAspectRatio: preserveAspect,
      });
      if (result.error) setError(result.error);
      else {
        setError(null);
        setSaved(true);
      }
    } else {
      writeGuestImagePrefs({
        defaultImageFormat: format,
        defaultImageQuality: quality,
        preserveAspectRatio: preserveAspect,
      });
      setSaved(true);
      setError(null);
    }
  }

  return (
    <AccountShell title="Preferences" path="/account/preferences">
      <BackendNotice />
      <p className="mt-4 text-sm text-stone-600">
        Image defaults for compress and resize tools. Guests can store non-sensitive
        defaults in this browser only.
      </p>
      {status === "guest" && (
        <p className="mt-2 text-sm">
          <Link href="/account/sign-in" className="text-teal-800 hover:underline">
            Sign in
          </Link>{" "}
          to sync preferences across devices.
        </p>
      )}
      <form onSubmit={save} className="mt-6 space-y-4 max-w-md">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="fmt">
            Default image format
          </label>
          <select
            id="fmt"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm"
            value={format}
            onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
          >
            <option value="auto">Auto</option>
            <option value="jpeg">JPG</option>
            <option value="png">PNG</option>
            <option value="webp">WebP</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="q">
            Default quality ({Math.round(quality * 100)}%)
          </label>
          <input
            id="q"
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={preserveAspect}
            onChange={(e) => setPreserveAspect(e.target.checked)}
          />
          Preserve aspect ratio when resizing
        </label>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        {saved && <p className="text-sm text-teal-800">Saved.</p>}
        <button
          type="submit"
          className="rounded-full bg-stone-900 text-white px-6 py-2.5 text-sm min-h-[44px]"
        >
          Save preferences
        </button>
      </form>
    </AccountShell>
  );
}
