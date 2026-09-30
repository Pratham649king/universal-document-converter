import Link from "next/link";
import { FileStack } from "lucide-react";
import { HeaderAccountLink } from "./header-account-link";

export function SiteHeader() {
  return (
    <header className="border-b border-stone-200/80 bg-[#faf8f5]/90 backdrop-blur-md sticky top-0 z-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-stone-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white">
            <FileStack className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-base sm:text-lg">Universal Document Converter</span>
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6 text-sm text-stone-600" aria-label="Primary">
          <Link href="/merge-pdf" className="hidden sm:inline hover:text-teal-800 transition-colors">
            Merge PDF
          </Link>
          <Link href="/privacy" className="hidden sm:inline hover:text-teal-800 transition-colors">
            Privacy
          </Link>
          <HeaderAccountLink />
        </nav>
      </div>
    </header>
  );
}
