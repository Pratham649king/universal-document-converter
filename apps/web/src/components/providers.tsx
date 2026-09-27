"use client";

import { AccountProvider } from "@/contexts/account-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return <AccountProvider>{children}</AccountProvider>;
}
