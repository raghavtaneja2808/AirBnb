"use client";

import { CircleHelp, CircleUserRound, Heart, Luggage, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useAccount } from "@/components/account/account-provider";

const ITEM = "flex w-full items-center gap-2 rounded-lg px-4 py-2.5 text-left hover:bg-surface";

/** Uses the browser's built-in popover, so Escape and clicking outside close it for free. */
export function MainMenu() {
  const { user, openLogin, leave } = useAccount();

  return (
    <>
      <button
        type="button"
        popoverTarget="main-menu"
        aria-label="Main navigation menu"
        className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
      >
        <Menu size={20} strokeWidth={1.8} />
      </button>

      <nav
        id="main-menu"
        popover="auto"
        aria-label="Account"
        onClick={(event) => event.currentTarget.hidePopover()} // choosing something closes the menu
        className="fixed inset-auto top-[84px] right-8 m-0 w-[265px] rounded-xl bg-white p-2 shadow-panel lg:right-12"
      >
        {user && (
          <>
            <Link href="/coming-soon" className={ITEM}>
              <Heart size={16} aria-hidden="true" /> Wishlists
            </Link>
            <Link href="/coming-soon" className={ITEM}>
              <Luggage size={16} aria-hidden="true" /> Trips
            </Link>
            <Link href="/profile" className={ITEM}>
              <CircleUserRound size={16} aria-hidden="true" /> Profile
            </Link>
            <Line />
          </>
        )}
        <Link href="/coming-soon" className={ITEM}>
          <CircleHelp size={16} aria-hidden="true" /> Help Centre
        </Link>
        <Line />
        {user?.is_host ? (
          <Link href="/coming-soon" className={ITEM}>
            Switch to hosting
          </Link>
        ) : (
          <BecomeAHost />
        )}
        <Line />
        {user ? (
          <button type="button" onClick={leave} className={ITEM}>
            Log out
          </button>
        ) : (
          <button type="button" onClick={openLogin} className={ITEM}>
            Log in or sign up
          </button>
        )}
      </nav>
    </>
  );
}

function Line() {
  return <hr className="mx-4 my-2 border-divider" />;
}

function BecomeAHost() {
  return (
    <Link href="/coming-soon" className="flex gap-3 rounded-lg px-4 py-2.5 hover:bg-surface">
      <span className="flex-1">
        <span className="block font-medium">Become a host</span>
        <span className="mt-0.5 block text-xs leading-4 text-muted">
          It&apos;s easy to start hosting and earn extra income.
        </span>
      </span>
      <Image src="/icons/homes.webp" alt="" width={44} height={44} unoptimized className="size-11" />
    </Link>
  );
}
