"use client";

import type { ReactNode } from "react";
import { useAccount } from "./account-provider";
import { LoginForm } from "./login-form";

/** Shows its children to people who are logged in, and the login form to everyone else. */
export function NeedsLogin({ children }: { children: ReactNode }) {
  const { user } = useAccount();
  if (user === undefined) return <div className="min-h-[60dvh]" />; // still asking the server
  if (user) return children;
  return (
    <div className="mx-auto min-h-[60dvh] max-w-[480px] px-6 py-12">
      <LoginForm />
    </div>
  );
}
