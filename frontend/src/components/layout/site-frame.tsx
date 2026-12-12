"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { HostHeader } from "./host-header";
import { Logo } from "./logo";
import { HostMobileNav, MobileNav } from "./mobile-nav";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Puts the right header and footer around a page: one set for guests and another for hosts. */
export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // "Add a home" fills the whole screen and has its own buttons.
  if (pathname === "/become-a-host") return <main>{children}</main>;

  // Checkout only has the logo, so nothing distracts from booking.
  if (pathname.startsWith("/book/")) {
    return (
      <>
        <header className="page-x flex h-20 shrink-0 items-center border-b border-line">
          <Logo />
        </header>
        <main className="flex-1">{children}</main>
      </>
    );
  }

  if (pathname.startsWith("/hosting")) {
    return (
      <>
        <HostHeader />
        <main className="flex-1 pb-20 sm:pb-0">{children}</main>
        <HostMobileNav />
      </>
    );
  }

  // The inbox fills the screen, like an app, so it has no footer.
  const isInbox = pathname.startsWith("/messages");

  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      {!isInbox && <SiteFooter />}
      <MobileNav />
    </>
  );
}
