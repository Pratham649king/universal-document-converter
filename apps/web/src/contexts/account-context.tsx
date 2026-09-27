"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { SafeConversionEventInput } from "@udc/account-core";
import { isAccountBackendConfigured } from "@/lib/account/config";
import { createAccountRepository, getSupabaseBrowserClient } from "@/lib/account/client";
import { NoopAccountRepository } from "@/lib/account/noop-repository";
import type { AccountRepository, AccountStatus } from "@/lib/account/types";

interface AccountContextValue {
  status: AccountStatus;
  configured: boolean;
  userId: string | null;
  repo: AccountRepository;
  refreshSession: () => Promise<void>;
  recordConversion: (input: SafeConversionEventInput) => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const configured = isAccountBackendConfigured();
  const [repo, setRepo] = useState<AccountRepository>(
    () => new NoopAccountRepository(),
  );
  const [status, setStatus] = useState<AccountStatus>("loading");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    createAccountRepository().then(setRepo);
  }, []);

  const refreshSession = useCallback(async () => {
    if (!configured) {
      setStatus("unavailable");
      setUserId(null);
      return;
    }
    const id = await repo.getSessionUserId();
    setUserId(id);
    setStatus(id ? "signed-in" : "guest");
  }, [configured, repo]);

  useEffect(() => {
    refreshSession();
    if (!configured) return;
    let unsub: (() => void) | undefined;
    getSupabaseBrowserClient().then((supabase) => {
      if (!supabase) return;
      const { data: sub } = supabase.auth.onAuthStateChange(() => {
        refreshSession();
      });
      unsub = () => sub.subscription.unsubscribe();
    });
    return () => unsub?.();
  }, [configured, refreshSession]);

  const recordConversion = useCallback(
    async (input: SafeConversionEventInput) => {
      if (status !== "signed-in") return;
      await repo.recordConversionEvent(input);
    },
    [repo, status],
  );

  const value = useMemo(
    () => ({
      status,
      configured,
      userId,
      repo,
      refreshSession,
      recordConversion,
    }),
    [status, configured, userId, repo, refreshSession, recordConversion],
  );

  return (
    <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
  );
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) {
    throw new Error("useAccount must be used within AccountProvider");
  }
  return ctx;
}
