"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CompactSearch } from "@/components/search/compact-search";
import { SearchBar, type SearchField } from "@/components/search/search-bar";
import { SearchSheet } from "@/components/search/search-sheet";
import { parseSearch } from "@/lib/search";
import { Logo } from "./logo";
import { MainMenu } from "./main-menu";

const TABS = [
  { label: "Homes", icon: "🏡", href: "/" },
  { label: "Experiences", icon: "🎈", href: "/coming-soon" },
  { label: "Services", icon: "🛎️", href: "/coming-soon" },
];

/**
 * Tall at the top of the home page, with tabs and the large search bar. Everywhere else it is
 * short, with a small search button that opens the large bar.
 */
export function SiteHeader() {
  const isHome = usePathname() === "/";
  const params = useSearchParams();
  const search = parseSearch(new URLSearchParams(params));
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

  const restsTall = isHome && !isScrolled;
  const isTall = restsTall || openField !== null;

  return (
    // This box keeps its height while the fixed header inside it grows and shrinks,
    // so the page below never jumps.
    <div className={isHome ? "h-[140px] sm:h-[201px]" : "h-20 sm:h-[97px]"}>
      <div
        onClick={() => setOpenField(null)}
        className={`fixed inset-0 z-30 hidden transition-opacity duration-150 sm:block ${
          openField ? "" : "pointer-events-none opacity-0"
        } ${restsTall ? "" : "bg-black/25"}`}
      />

      <header
        className={`fixed inset-x-0 top-0 z-40 hidden border-b border-line bg-linear-to-b from-white to-[#f8f8f8] transition-[height] duration-450 ease-spring sm:block ${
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
          className={`absolute top-0 left-1/2 flex h-24 -translate-x-1/2 items-center [transition:translate_450ms_var(--ease-spring),opacity_175ms_linear] ${
            isTall ? "" : "-translate-y-[87px] opacity-0"
          }`}
        >
          <Tabs className="gap-7 lg:gap-9" />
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
            key={params.toString()}
            initial={search}
            isVisible={isTall}
            open={openField}
            onOpen={setOpenField}
          />
        </div>
      </header>

      <div className="sm:hidden">
        <div className="fixed inset-x-0 top-0 z-40 bg-white px-6 pt-3 pb-3">
          <SearchSheet key={params.toString()} initial={search} />
        </div>
        {isHome && <Tabs className="no-scrollbar gap-2.5 overflow-x-auto px-6 pt-[86px] pb-3" chips />}
      </div>
    </div>
  );
}

/** Underlined tabs on larger screens, raised chips on phones. */
function Tabs({ className, chips = false }: { className: string; chips?: boolean }) {
  const style = chips
    ? "shrink-0 gap-1.5 rounded-full px-4 py-2 shadow-chip aria-[current]:shadow-chip-pressed"
    : "gap-2.5 border-b-[3px] border-transparent pt-2 pb-1.5 text-muted hover:text-ink aria-[current]:border-ink aria-[current]:text-ink";

  return (
    <nav className={`flex items-center ${className}`} aria-label="Main">
      {TABS.map((tab, index) => (
        <Link
          key={tab.label}
          href={tab.href}
          aria-current={index === 0 ? "page" : undefined}
          className={`group flex items-center font-medium ${style}`}
        >
          <span
            aria-hidden="true"
            className={
              chips
                ? "text-lg leading-5"
                : "text-[34px] leading-10 transition-transform group-hover:scale-110"
            }
          >
            {tab.icon}
          </span>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
