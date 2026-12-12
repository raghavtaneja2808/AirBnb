"use client";

import { CircleUserRound, Heart, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { label: "Explore", href: "/", icon: Search },
  { label: "Wishlists", href: "/coming-soon?page=wishlists", icon: Heart },
  { label: "Log in", href: "/coming-soon?page=login", icon: CircleUserRound },
];

/** The bar at the bottom of the screen on phones. */
export function MobileNav() {
  const pathname = usePathname();
  // A home's page has its own bar with the price, on tablets too. This space keeps that bar from
  // covering the end of the footer. On phones the footer already leaves room.
  if (pathname.startsWith("/rooms/")) {
    return <div className="hidden h-20 bg-surface sm:block lg:hidden" />;
  }

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center gap-6 border-t border-divider bg-white pt-3 pb-[max(10px,env(safe-area-inset-bottom))] sm:hidden"
    >
      {ITEMS.map(({ label, href, icon: Icon }) => (
        <Link
          key={label}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="group flex w-[54px] flex-col items-center gap-1 text-[10px] leading-3 text-muted aria-[current]:font-medium aria-[current]:text-brand-dark"
        >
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
