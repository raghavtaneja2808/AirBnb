"use client";

import { CircleHelp, CircleUserRound, Heart, Luggage, MessageSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useAccount } from "@/components/account/account-provider";
import { useUnreadCount } from "@/components/messages/use-unread-count";
import { Menu, MENU_ITEM, MenuLine } from "./menu";

/** The menu for guests. */
export function MainMenu() {
  const { user, openLogin, leave } = useAccount();
  const unread = useUnreadCount();

  return (
    <Menu>
      {user && (
        <>
          <Link href="/wishlists" className={MENU_ITEM}>
            <Heart size={16} aria-hidden="true" /> Wishlists
          </Link>
          <Link href="/trips" className={MENU_ITEM}>
            <Luggage size={16} aria-hidden="true" /> Trips
          </Link>
          <Link href="/messages" className={MENU_ITEM}>
            <MessageSquare size={16} aria-hidden="true" /> Messages
            {unread > 0 && (
              <span className="ml-auto rounded-full bg-brand px-1.5 text-xs leading-5 font-medium text-white">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </Link>
          <Link href="/profile" className={MENU_ITEM}>
            <CircleUserRound size={16} aria-hidden="true" /> Profile
          </Link>
          <MenuLine />
        </>
      )}
      <Link href="/coming-soon" className={MENU_ITEM}>
        <CircleHelp size={16} aria-hidden="true" /> Help Centre
      </Link>
      <MenuLine />
      {user?.is_host ? (
        <Link href="/hosting" className={MENU_ITEM}>
          Switch to hosting
        </Link>
      ) : (
        <BecomeAHost />
      )}
      <MenuLine />
      {user ? (
        <button type="button" onClick={leave} className={MENU_ITEM}>
          Log out
        </button>
      ) : (
        <button type="button" onClick={openLogin} className={MENU_ITEM}>
          Log in or sign up
        </button>
      )}
    </Menu>
  );
}

function BecomeAHost() {
  return (
    <Link href="/become-a-host" className="flex gap-3 rounded-lg px-4 py-2.5 hover:bg-surface">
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
