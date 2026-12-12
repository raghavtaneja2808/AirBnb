"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { useAccount } from "./account-provider";
import { LoginForm } from "./login-form";

/** The login form, or your own page once you are logged in. */
export function Profile() {
  const { user, leave } = useAccount();
  if (user === undefined) return <div className="min-h-[60dvh]" />; // still asking the server

  if (user === null) {
    return (
      <div className="mx-auto min-h-[60dvh] max-w-[480px] px-6 py-12">
        <LoginForm />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-[60dvh] max-w-[480px] px-6 py-12">
      <h1 className="text-[32px] leading-9 font-semibold">Profile</h1>

      <div className="mt-6 flex flex-col items-center rounded-3xl bg-white p-8 shadow-panel">
        <Avatar name={user.name} className="size-24 text-[40px]" />
        <p className="mt-4 text-[26px] leading-[30px] font-semibold">{user.name}</p>
        <p className="mt-1 text-muted">{user.is_host ? "Host" : "Guest"}</p>
        <p className="mt-1 text-muted">{user.email}</p>
      </div>

      <div className="mt-6 divide-y divide-divider text-base">
        <ProfileLink text="Trips" />
        <ProfileLink text="Wishlists" />
        <ProfileLink text={user.is_host ? "Switch to hosting" : "Become a host"} />
        <button type="button" onClick={leave} className="w-full py-5 text-left underline">
          Log out
        </button>
      </div>
    </div>
  );
}

function ProfileLink({ text }: { text: string }) {
  return (
    <Link href="/coming-soon" className="flex items-center justify-between py-5">
      {text}
      <ChevronRight size={20} aria-hidden="true" />
    </Link>
  );
}
