import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AccountNav } from "./account-nav";

interface AccountShellProps {
  title: string;
  path: string;
  children: React.ReactNode;
}

export function AccountShell({ title, path, children }: AccountShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f3f0ea] overflow-x-hidden">
      <SiteHeader />
      <main className="mx-auto max-w-3xl w-full px-4 py-10 sm:px-6 flex-1">
        <h1 className="font-serif text-3xl font-semibold text-stone-900">{title}</h1>
        <div className="mt-6">
          <AccountNav currentPath={path} />
        </div>
        <div className="mt-8">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
