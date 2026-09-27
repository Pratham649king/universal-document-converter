import Link from "next/link";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/account/profile", label: "Profile" },
  { href: "/account/favorites", label: "Favorites" },
  { href: "/account/history", label: "History" },
  { href: "/account/preferences", label: "Preferences" },
  { href: "/account/privacy-data", label: "Privacy & data" },
] as const;

export function AccountNav({ currentPath }: { currentPath: string }) {
  return (
    <nav className="flex flex-wrap gap-2 text-sm" aria-label="Account">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "rounded-full px-4 py-2 min-h-[44px] inline-flex items-center border transition-colors",
            currentPath === link.href
              ? "bg-stone-900 text-white border-stone-900"
              : "border-stone-300 text-stone-700 hover:bg-stone-50",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
