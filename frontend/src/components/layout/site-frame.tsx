"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { HostHeader } from "./host-header";
import { HostMobileNav, MobileNav } from "./mobile-nav";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Puts the right header and footer around a page: one set for guests and another for hosts. */
export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // "Add a home" fills the whole screen and has its own buttons.
  if (pathname === "/become-a-host") return <main>{children}</main>;

  if (pathname.startsWith("/hosting")) {
    return (
      <>
        <HostHeader />
        <main className="flex-1 pb-20 sm:pb-0">{children}</main>
        <HostMobileNav />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <MobileNav />
    </>
  );
}
