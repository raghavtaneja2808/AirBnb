"use client";

import { CircleUserRound, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchBar, type SearchField } from "@/components/search/search-bar";
import { SearchSheet } from "@/components/search/search-sheet";
import { formatStay } from "@/lib/dates";
import { describeGuests, parseSearch, type Search as SearchValues } from "@/lib/search";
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

  const restsTall = isHome && !isScrolled;
  const isTall = restsTall || openField !== null;

  return (
    // This box keeps its height while the fixed header inside it grows and shrinks,
    // so the page below never jumps.
    <div className={isHome ? "h-[140px] sm:h-[201px]" : "h-20 sm:h-[97px]"}>
      {openField && (
        <div
          className={`fixed inset-0 z-30 hidden sm:block ${restsTall ? "" : "bg-black/25"}`}
          onClick={() => setOpenField(null)}
        />
      )}

      <header
        className={`fixed inset-x-0 top-0 z-40 hidden border-b border-line bg-linear-to-b from-white to-[#f8f8f8] transition-[height] duration-200 sm:block ${
          isTall ? "h-[201px]" : "h-[97px]"
        }`}
      >
        <div className="page-x relative flex h-24 items-center justify-between">
          <Logo />
          <div className="absolute left-1/2 -translate-x-1/2">
            {isTall ? (
              <Tabs className="gap-7 lg:gap-9" />
            ) : (
              <CompactSearch search={search} onOpen={setOpenField} />
            )}
          </div>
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

        {isTall && (
          <div className="page-x pt-[6px]">
            {/* The key starts a fresh draft whenever the search in the URL changes. */}
            <SearchBar
              key={params.toString()}
              initial={search}
              open={openField}
              onOpen={setOpenField}
            />
          </div>
        )}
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

function CompactSearch({
  search,
  onOpen,
}: {
  search: SearchValues;
  onOpen: (field: SearchField) => void;
}) {
  const { checkIn, checkOut, guests, location } = search;
  const fields: { name: SearchField; text: string }[] = [
    { name: "where", text: location ? `Homes in ${location}` : "Anywhere" },
    { name: "when", text: checkIn && checkOut ? formatStay(checkIn, checkOut) : "Anytime" },
    { name: "who", text: describeGuests(guests) || "Add guests" },
  ];

  return (
    <div className="flex h-12 items-center rounded-full border border-line bg-white pr-2 pl-3 shadow-float transition-shadow hover:shadow-search">
      <span className="text-2xl leading-8" aria-hidden="true">
        🏡
      </span>
      {fields.map(({ name, text }, index) => (
        <button
          key={name}
          type="button"
          onClick={() => onOpen(name)}
          className={`max-w-44 truncate border-line px-4 py-1 font-medium whitespace-nowrap ${
            index > 0 ? "border-l" : "pl-2"
          }`}
        >
          {text}
        </button>
      ))}
      <button
        type="button"
        aria-label="Search"
        onClick={() => onOpen("where")}
        className="grid size-8 place-items-center rounded-full bg-brand-dark text-white"
      >
        <Search size={12} strokeWidth={4} />
      </button>
    </div>
  );
}
