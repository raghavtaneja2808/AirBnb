"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CompactSearch } from "@/components/search/compact-search";
import { SearchBar, type SearchField } from "@/components/search/search-bar";
import { SearchSheet } from "@/components/search/search-sheet";
import { parseSearch } from "@/lib/search";
import { AccountLinks } from "./account-links";
import { Logo } from "./logo";
import { TabChips, Tabs } from "./tabs";

type Props = { hasTabs: boolean; isRoom: boolean };

/**
 * Tall at the top of the tab pages, with tabs and the large search bar. Everywhere else it is
 * short, with a small search button that opens the large bar.
 */
export function Header({ hasTabs, isRoom }: Props) {
  const url = useSearchParams().toString();
  // On a home's page the dates in the URL belong to that home, and may only be our suggestion.
  // They are not a search, so the search bar starts empty there.
  const query = isRoom ? "" : url;
  const search = parseSearch(new URLSearchParams(query));

  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  // Keeps its value after closing, so the panel isn't empty while it fades out.
  const [field, setField] = useState<SearchField>("where");
  // Lets the search bar start with a new panel each time. See SearchPanel's key there.
  const [timesOpened, setTimesOpened] = useState(0);
  // CSS needs the small bar's width as a number to animate from. The bar measures itself.
  const [compactWidth, setCompactWidth] = useState(374);

  function openSearch(newField: SearchField) {
    if (!isOpen) setTimesOpened(timesOpened + 1);
    setField(newField);
    setIsOpen(true);
  }

  // Scrolling shrinks the header and closes the search.
  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 50);
      setIsOpen(false);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes the search.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const restsTall = hasTabs && !isScrolled;
  const isTall = restsTall || isOpen;

  let barColour = "bg-white shadow-float";
  if (isTall) barColour = "bg-white shadow-search";
  if (isOpen) barColour = "bg-divider";

  return (
    <>
      {/* Covers the page while the search is open. A click on it closes the search. */}
      <div
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-30 hidden transition-opacity duration-150 sm:block ${
          isOpen ? "" : "pointer-events-none opacity-0"
        } ${restsTall ? "" : "bg-black/25"}`}
      />

      {/* A home's page has its own bar that follows you down, so there this one scrolls away. */}
      <header
        className={`${isRoom ? "absolute" : "fixed"} inset-x-0 top-0 z-40 hidden border-b border-line bg-linear-to-b from-white to-[#f8f8f8] transition-[height] duration-450 ease-spring sm:block ${
          isTall ? "h-[201px]" : "h-[97px]"
        }`}
      >
        <div className="page-x flex h-24 items-center justify-between">
          <Logo />
          <AccountLinks />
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
          style={{ width: isTall ? "var(--bar-width)" : compactWidth + 2 }} // 2 for the borders
          className={`absolute left-1/2 -translate-x-1/2 rounded-full border border-line [--bar-width:min(850px,100vw-64px)] [transition:top_450ms_var(--ease-spring),width_450ms_var(--ease-spring),height_450ms_var(--ease-spring),background-color_150ms_linear,box-shadow_150ms_linear] ${
            isTall ? "top-[102px] h-[66px]" : "top-6 h-12 hover:shadow-search"
          } ${barColour}`}
        >
          <CompactSearch
            search={search}
            isVisible={!isTall}
            onOpen={openSearch}
            onWidthChange={setCompactWidth}
          />
          {/* The key starts a fresh draft whenever the search in the URL changes. */}
          <SearchBar
            key={query}
            initial={search}
            isVisible={isTall}
            isOpen={isOpen}
            field={field}
            timesOpened={timesOpened}
            onOpen={openSearch}
            onClose={() => setIsOpen(false)}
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
