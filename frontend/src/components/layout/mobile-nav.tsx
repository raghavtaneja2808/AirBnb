"use client";

import {
  CalendarCheck,
  CalendarDays,
  CircleUserRound,
  Heart,
  House,
  Luggage,
  MessageSquare,
  Search,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/account/account-provider";
import { useUnreadCount } from "@/components/messages/use-unread-count";

type Item = { label: string; href: string; icon: LucideIcon };

const EXPLORE: Item = { label: "Explore", href: "/", icon: Search };
const WISHLISTS: Item = { label: "Wishlists", href: "/wishlists", icon: Heart };
const TRIPS: Item = { label: "Trips", href: "/trips", icon: Luggage };
const MESSAGES: Item = { label: "Messages", href: "/messages", icon: MessageSquare };
// The profile page shows the login form to visitors who are logged out.
const LOG_IN: Item = { label: "Log in", href: "/profile", icon: CircleUserRound };
const PROFILE: Item = { label: "Profile", href: "/profile", icon: CircleUserRound };

const HOSTING: Item[] = [
  { label: "Today", href: "/hosting", icon: CalendarCheck },
  { label: "Calendar", href: "/hosting/calendar", icon: CalendarDays },
  { label: "Listings", href: "/hosting/listings", icon: House },
  { label: "Messages", href: "/hosting/messages", icon: MessageSquare },
  PROFILE,
];

/** The bar at the bottom of the screen on phones. */
export function MobileNav() {
  const pathname = usePathname();
  const { user } = useAccount();
  const items = user ? [EXPLORE, WISHLISTS, TRIPS, MESSAGES, PROFILE] : [EXPLORE, WISHLISTS, LOG_IN];

  // A home's page has its own bar with the price, on tablets too. This space keeps that bar from
  // covering the end of the footer. On phones the footer already leaves room.
  if (pathname.startsWith("/rooms/")) {
    return <div className="hidden h-20 bg-surface sm:block lg:hidden" />;
  }

  return <BottomBar items={items} />;
}

/** The same bar for hosts. */
export function HostMobileNav() {
  return <BottomBar items={HOSTING} />;
}

function BottomBar({ items }: { items: Item[] }) {
  const pathname = usePathname();
  const unread = useUnreadCount();

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center gap-5 border-t border-divider bg-white pt-3 pb-[max(10px,env(safe-area-inset-bottom))] sm:hidden"
    >
      {items.map(({ label, href, icon: Icon }) => (
        <Link
          key={label}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="group relative flex w-[54px] flex-col items-center gap-1 text-[10px] leading-3 text-muted aria-[current]:font-medium aria-[current]:text-brand-dark"
        >
          {label === "Messages" && unread > 0 && (
            <span className="absolute -top-1 left-7 rounded-full bg-brand px-1.5 py-0.5 font-medium text-white">
              {unread}
              <span className="sr-only"> unread</span>
            </span>
          )}
          <Icon
            size={24}
            strokeWidth={1.5}
            className="group-aria-[current]:stroke-[2.25]"
            aria-hidden="true"
          />
          {label}
        </Link>
      ))}
    </nav>
  );
}
