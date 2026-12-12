"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { CompactSearch } from "@/components/search/compact-search";
import { SearchBar, type SearchField } from "@/components/search/search-bar";
import { SearchSheet } from "@/components/search/search-sheet";
import { parseSearch } from "@/lib/search";
import { Logo } from "./logo";
import { MainMenu } from "./main-menu";
import { TabChips, Tabs } from "./tabs";

/** The pages behind the tabs. Only these show the tabs at the top. */
const TAB_PAGES = ["/", "/homes", "/experiences", "/services"];

/**
 * Keeps room for the header, which floats above the page. The room never changes size while the
 * header grows and shrinks, so the page below doesn't jump.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const hasTabs = TAB_PAGES.includes(pathname);
  // A home's page has its own bar that follows you down, so there this one scrolls away.
  // On phones that page starts with the photos instead of a header.
  const isRoom = pathname.startsWith("/rooms/");
  const room = isRoom ? "max-sm:hidden sm:h-[97px]" : "h-20 sm:h-[97px]";

  return (
    <div className={hasTabs ? "h-[140px] sm:h-[201px]" : room}>
      {/* The header reads the search in the URL, which isn't known yet for pages built in advance. */}
      <Suspense>
        <Header hasTabs={hasTabs} isRoom={isRoom} />
      </Suspense>
    </div>
  );
}

/**
 * Tall at the top of the tab pages, with tabs and the large search bar. Everywhere else it is
 * short, with a small search button that opens the large bar.
 */
function Header({ hasTabs, isRoom }: { hasTabs: boolean; isRoom: boolean }) {
  const url = useSearchParams().toString();
  // On a home's page the dates in the URL belong to that home, and may only be our suggestion.
  // They are not a search, so the search bar starts empty there.
  const query = isRoom ? "" : url;
  const search = parseSearch(new URLSearchParams(query));
  const [isScrolled, setIsScrolled] = useState(false);
  const [openField, setOpenField] = useState<SearchField | null>(null);

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 50);
      setOpenField(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenField(null);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // The small bar is as wide as its text, which changes with the search. CSS needs a number
  // to animate from, so measure it.
  const compactBar = useRef<HTMLDivElement>(null);
  const [compactWidth, setCompactWidth] = useState(376);
  useEffect(() => {
    const bar = compactBar.current!;
    const observer = new ResizeObserver(() => setCompactWidth(bar.offsetWidth + 2)); // + borders
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  const restsTall = hasTabs && !isScrolled;
  const isTall = restsTall || openField !== null;

  return (
    <>
      <div
        onClick={() => setOpenField(null)}
        className={`fixed inset-0 z-30 hidden transition-opacity duration-150 sm:block ${
          openField ? "" : "pointer-events-none opacity-0"
        } ${restsTall ? "" : "bg-black/25"}`}
      />

      <header
        className={`${isRoom ? "absolute" : "fixed"} inset-x-0 top-0 z-40 hidden border-b border-line bg-linear-to-b from-white to-[#f8f8f8] transition-[height] duration-450 ease-spring sm:block ${
          isTall ? "h-[201px]" : "h-[97px]"
        }`}
      >
        <div className="page-x flex h-24 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <Link
              href="/coming-soon"
              className="hidden rounded-full px-3 py-[11px] font-medium hover:bg-surface lg:block"
            >
              Become a host
            </Link>
            <Link
              href="/coming-soon"
              aria-label="Log in or sign up"
              className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
            >
              <CircleUserRound size={20} strokeWidth={1.75} />
            </Link>
            <MainMenu />
          </div>
        </div>

        {/* The tabs slide up and out of view when the header shrinks. */}
        <div
          inert={!isTall}
          className={`absolute top-0 left-1/2 flex h-24 w-max -translate-x-1/2 items-center [transition:translate_450ms_var(--ease-spring),opacity_175ms_linear] ${
            isTall ? "" : "-translate-y-[87px] opacity-0"
          }`}
        >
          <Tabs />
        </div>

        {/* One white shape that grows from the small bar into the large one. */}
        <div
          style={{ width: isTall ? "var(--bar-width)" : compactWidth }}
          className={`absolute left-1/2 -translate-x-1/2 rounded-full border border-line [--bar-width:min(850px,100vw-64px)] [transition:top_450ms_var(--ease-spring),width_450ms_var(--ease-spring),height_450ms_var(--ease-spring),background-color_150ms_linear,box-shadow_150ms_linear] ${
            isTall ? "top-[102px] h-[66px]" : "top-6 h-12 hover:shadow-search"
          } ${openField ? "bg-divider" : `bg-white ${isTall ? "shadow-search" : "shadow-float"}`}`}
        >
          <CompactSearch
            ref={compactBar}
            search={search}
            isVisible={!isTall}
            onOpen={setOpenField}
          />
          {/* The key starts a fresh draft whenever the search in the URL changes. */}
          <SearchBar
            key={query}
            initial={search}
            isVisible={isTall}
            open={openField}
            onOpen={setOpenField}
          />
        </div>
      </header>

      <div className="sm:hidden">
        <div className="fixed inset-x-0 top-0 z-40 bg-white px-6 pt-3 pb-3">
          <SearchSheet key={query} initial={search} />
        </div>
        {hasTabs && <TabChips />}
      </div>
    </>
  );
}
