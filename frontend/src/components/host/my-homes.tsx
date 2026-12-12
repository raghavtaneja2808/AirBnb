"use client";

import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, Plus, Rows3, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/components/account/account-provider";
import { LoadProblem } from "@/components/ui/load-problem";
import { getMyHomes } from "@/lib/api/hosting";
import { loadDraft } from "@/lib/home-draft";
import { HomeCard, HomeRow, type HomeItem } from "./home-item";

const ROUND_BUTTON =
  "grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider aria-pressed:bg-divider";

/** "Your listings", as photo cards or as rows. */
export function MyHomes() {
  const { user } = useAccount();
  const [view, setView] = useState<"cards" | "rows">("cards");
  const [isSearching, setIsSearching] = useState(false);
  const [search, setSearch] = useState("");
  const query = useQuery({ queryKey: ["my-homes"], queryFn: getMyHomes });
  if (query.isError) return <LoadProblem onRetry={query.refetch} />;
  if (!query.data || !user) return <div className="min-h-[60dvh]" />;

  const items: HomeItem[] = query.data.map((home) => ({
    href: `/hosting/listings/${home.id}`,
    title: home.title,
    place: `${home.city}, ${home.state}`,
    photo: home.photo,
    status: home.is_listed ? "Listed" : "Unlisted",
  }));

  // A home the host started but didn't finish comes first.
  const draft = loadDraft(user.id)?.home;
  if (draft) {
    items.unshift({
      href: "/become-a-host",
      title: draft.title || `Your ${draft.property_type.toLowerCase() || "new"} listing`,
      place: draft.city && `${draft.city}, ${draft.state}`,
      photo: draft.photos[0],
      status: "In progress",
    });
  }

  const words = search.toLowerCase();
  const found = items.filter((item) => `${item.title} ${item.place}`.toLowerCase().includes(words));

  return (
    <div className="page-x py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[32px] leading-9 font-semibold">Your listings</h1>
        <div className="flex gap-3">
          <button
            type="button"
            aria-label="Search your listings"
            aria-pressed={isSearching}
            onClick={() => {
              setIsSearching(!isSearching);
              setSearch("");
            }}
            className={ROUND_BUTTON}
          >
            <Search size={16} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            aria-label={view === "cards" ? "Show as rows" : "Show as cards"}
            onClick={() => setView(view === "cards" ? "rows" : "cards")}
            className={ROUND_BUTTON}
          >
            {view === "cards" ? <Rows3 size={16} /> : <LayoutGrid size={16} />}
          </button>
          <Link href="/become-a-host" aria-label="Create a new listing" className={ROUND_BUTTON}>
            <Plus size={18} strokeWidth={2.5} />
          </Link>
        </div>
      </div>

      {isSearching && (
        <input
          type="search"
          aria-label="Search by name or place"
          placeholder="Search by name or place"
          autoFocus
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mt-6 h-12 w-full rounded-full border border-line px-5 text-base focus:border-ink focus:outline-none"
        />
      )}

      {found.length === 0 && (
        <p className="py-24 text-center text-base text-muted">
          {items.length === 0 ? "You don't have any listings yet. Press + to add one." : "No matches."}
        </p>
      )}
      {view === "cards" && (
        <ul className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {found.map((item) => (
            <HomeCard key={item.href} item={item} />
          ))}
        </ul>
      )}
      {view === "rows" && found.length > 0 && (
        <div className="mt-8">
          <div className="hidden grid-cols-[2fr_1fr_1fr] gap-6 px-3 py-3 text-xs leading-4 font-medium sm:grid">
            <span>Listing</span>
            <span>Location</span>
            <span>Status</span>
          </div>
          <ul>
            {found.map((item) => (
              <HomeRow key={item.href} item={item} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
