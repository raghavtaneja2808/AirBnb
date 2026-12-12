"use client";

import { CircleHelp, CircleUserRound, HousePlus, ScrollText } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/account/account-provider";
import { useUnreadCount } from "@/components/messages/use-unread-count";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "./logo";
import { Menu, MENU_ITEM, MenuLine } from "./menu";

const TABS = [
  { label: "Today", href: "/hosting" },
  { label: "Calendar", href: "/hosting/calendar" },
  { label: "Listings", href: "/hosting/listings" },
  { label: "Messages", href: "/hosting/messages" },
];

/** The bar at the top for hosts. Phones have HostMobileNav at the bottom instead. */
export function HostHeader() {
  const pathname = usePathname();
  const { user } = useAccount();
  const unread = useUnreadCount();

  /** A home's editor is part of the Listings tab. "Today" only matches its own page. */
  function isCurrent(href: string) {
    if (href === "/hosting") return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 hidden border-b border-line bg-linear-to-b from-white to-[#f8f8f8] sm:block">
      <div className="page-x grid h-20 grid-cols-[1fr_auto_1fr] items-center">
        <Logo />
        <nav aria-label="Hosting" className="flex gap-2">
          {TABS.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              aria-current={isCurrent(href) ? "page" : undefined}
              className="relative rounded-full px-3 py-2.5 font-medium text-muted after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full hover:bg-surface hover:text-ink aria-[current]:text-ink aria-[current]:after:bg-ink"
            >
              {label}
              {label === "Messages" && unread > 0 && (
                <span className="ml-1.5 rounded-full bg-brand px-1.5 py-0.5 text-xs font-medium text-white">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-3">
          <Link
            href="/"
            className="hidden rounded-full px-3 py-[11px] font-medium hover:bg-surface md:block"
          >
            Switch to travelling
          </Link>
          {user && (
            <Link href="/profile" aria-label="Your profile" className="rounded-full">
              <Avatar name={user.name} className="size-8 text-sm" />
            </Link>
          )}
          <HostMenu />
        </div>
      </div>
    </header>
  );
}

function HostMenu() {
  const { user, leave } = useAccount();

  return (
    <Menu>
      <Link href="/hosting/reservations" className={MENU_ITEM}>
        <ScrollText size={16} aria-hidden="true" /> All reservations
      </Link>
      <Link href="/become-a-host" className={MENU_ITEM}>
        <HousePlus size={16} aria-hidden="true" /> Create a new listing
      </Link>
      <MenuLine />
      <Link href="/profile" className={MENU_ITEM}>
        <CircleUserRound size={16} aria-hidden="true" /> Profile
      </Link>
      <Link href="/coming-soon" className={MENU_ITEM}>
        <CircleHelp size={16} aria-hidden="true" /> Get help
      </Link>
      <MenuLine />
      <Link href="/" className={MENU_ITEM}>
        Switch to travelling
      </Link>
      {user && (
        <button type="button" onClick={leave} className={MENU_ITEM}>
          Log out
        </button>
      )}
    </Menu>
  );
}
