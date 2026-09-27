"use client";

import Link from "next/link";
import { useAccount } from "@/contexts/account-context";

export function HeaderAccountLink() {
  const { status, configured } = useAccount();
  if (status === "loading") {
    return (
      <span className="text-sm text-stone-400" aria-hidden>
        ···
      </span>
    );
  }
  if (status === "signed-in") {
    return (
      <Link
        href="/account/profile"
        className="text-sm text-stone-600 hover:text-teal-800 transition-colors min-h-[44px] inline-flex items-center"
      >
        Account
      </Link>
    );
  }
  return (
    <Link
      href="/account/sign-in"
      className="text-sm text-stone-600 hover:text-teal-800 transition-colors min-h-[44px] inline-flex items-center"
      title={
        configured
          ? "Optional — conversions work without an account"
          : "Accounts unavailable in this environment"
      }
    >
      Sign in
    </Link>
  );
}
