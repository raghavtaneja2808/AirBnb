"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Header } from "./header";

/** The pages behind the tabs. Only these show the tabs at the top. */
const TAB_PAGES = ["/", "/homes", "/experiences", "/services"];

/**
 * Keeps room for the header, which floats above the page. The room never changes size while the
 * header grows and shrinks, so the page below doesn't jump.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const hasTabs = TAB_PAGES.includes(pathname);
  const isRoom = pathname.startsWith("/rooms/");

  let height = "h-20 sm:h-[97px]";
  if (hasTabs) height = "h-[140px] sm:h-[201px]";
  // On phones these pages have no header. A home's page starts with its photos instead.
  if (isRoom || pathname === "/profile") height = "max-sm:hidden sm:h-[97px]";

  return (
    <div className={height}>
      {/* The header reads the search in the URL, which isn't known yet for pages built in advance. */}
      <Suspense>
        <Header hasTabs={hasTabs} isRoom={isRoom} />
      </Suspense>
    </div>
  );
}
