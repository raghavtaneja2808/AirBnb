"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { useAccount } from "@/components/account/account-provider";
import { Avatar } from "@/components/ui/avatar";
import { MainMenu } from "./main-menu";

/** The right side of the header. */
export function AccountLinks() {
  const { user, openLogin } = useAccount();
  const circle = "grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider";

  return (
    <div className="flex items-center gap-3">
      <Link
        href={user?.is_host ? "/hosting" : "/become-a-host"}
        className="hidden rounded-full px-3 py-[11px] font-medium hover:bg-surface lg:block"
      >
        {user?.is_host ? "Switch to hosting" : "Become a host"}
      </Link>
      {user ? (
        <Link href="/profile" aria-label="Your profile" className={circle}>
          <Avatar name={user.name} className="size-8 text-sm" />
        </Link>
      ) : (
        <button type="button" aria-label="Log in or sign up" onClick={openLogin} className={circle}>
          <CircleUserRound size={20} strokeWidth={1.75} />
        </button>
      )}
      <MainMenu />
    </div>
  );
}
