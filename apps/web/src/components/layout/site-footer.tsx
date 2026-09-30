import Link from "next/link";
import { getSupportedTools } from "@/config/tools";

export function SiteFooter() {
  const tools = getSupportedTools().slice(0, 8);
  return (
    <footer className="border-t border-stone-200 bg-stone-50 mt-16">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-sm text-stone-600 max-w-2xl">
          Free document tools with local processing when supported. No forced signup.
          No artificial daily limits for browser-based conversions. Your files stay on
          your device whenever the tool runs locally.
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {tools.map((t) => (
            <li key={t.id}>
              <Link href={t.path} className="text-teal-800 hover:underline">
                {t.title}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm">
          <Link href="/privacy" className="text-teal-800 hover:underline">
            Privacy
          </Link>
        </p>
        <p className="mt-4 text-xs text-stone-600">
          © {new Date().getFullYear()} Universal Document Converter
        </p>
      </div>
    </footer>
  );
}
