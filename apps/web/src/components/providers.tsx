"use client";

import { AppErrorBoundary } from "@/components/observability/app-error-boundary";
import { ObservabilityClient } from "@/components/observability/observability-client";
import { AccountProvider } from "@/contexts/account-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppErrorBoundary>
      <AccountProvider>
        <ObservabilityClient />
        {children}
      </AccountProvider>
    </AppErrorBoundary>
  );
}
