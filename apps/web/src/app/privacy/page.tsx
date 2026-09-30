import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Universal Document Converter handles files, optional accounts, and analytics.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy — Universal Document Converter",
    description:
      "How we handle local conversions, optional accounts, and analytics.",
    url: "/privacy",
  },
  twitter: {
    card: "summary",
    title: "Privacy — Universal Document Converter",
    description: "Plain-language privacy summary for local conversion tools.",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f3f0ea] overflow-x-hidden">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 prose prose-stone">
        <h1 className="font-serif text-3xl font-semibold text-stone-900 not-prose">
          Privacy
        </h1>
        <p className="text-sm text-stone-600 not-prose">
          Plain-language summary. Final legal review may be required before launch.
        </p>

        <section className="mt-8 space-y-4 text-stone-700 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold text-stone-900">Local conversions</h2>
          <p>
            Tools marked as processed on your device run in your browser. For those
            tools, file bytes are not uploaded to our servers as part of the
            conversion.
          </p>

          <h2 className="text-lg font-semibold text-stone-900">Future server processing</h2>
          <p>
            If we ever add a tool that requires server processing, we will say so
            clearly before you upload, describe retention, and avoid using your files
            for training.
          </p>

          <h2 className="text-lg font-semibold text-stone-900">Guest use</h2>
          <p>
            No account is required. Guests can use all supported conversion tools.
            We do not build a persistent guest profile on our servers.
          </p>

          <h2 className="text-lg font-semibold text-stone-900">Optional accounts</h2>
          <p>
            If you create an account, we may store: email (for sign-in), optional
            display name, language preference, image tool defaults, favorite tools,
            and metadata-only conversion history (tool id, format categories, size
            buckets, duration, success). We do{" "}
            <strong>not</strong> store converted files, original filenames,
            document text, passwords, or extracted titles/authors from your documents.
          </p>

          <h2 className="text-lg font-semibold text-stone-900">Email</h2>
          <p>
            Email is used for authentication. Creating an account does not subscribe
            you to marketing emails.
          </p>

          <h2 className="text-lg font-semibold text-stone-900">Analytics</h2>
          <p>
            Analytics are off by default. When enabled, events are limited to
            non-content fields (tool id, format categories, size buckets, timing).
            No filenames or document content are sent.
          </p>

          <h2 className="text-lg font-semibold text-stone-900">Cookies & local storage</h2>
          <p>
            Supabase auth may use cookies when accounts are configured. Guests may
            store non-sensitive image preferences in localStorage on their device
            only — never file contents or names.
          </p>

          <h2 className="text-lg font-semibold text-stone-900">Export & deletion</h2>
          <p>
            Signed-in users can export stored account metadata as JSON and request
            deletion of profile, preferences, favorites, and history from our
            database. Complete removal of the authentication user record may require
            an additional server step in production.
          </p>

          <p>
            Technical documentation for operators lives in the project{" "}
            <code className="text-xs">docs/PRIVACY.md</code> file.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
