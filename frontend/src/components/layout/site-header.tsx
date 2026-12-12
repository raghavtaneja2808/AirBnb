import { Globe, Menu } from "lucide-react";
import Link from "next/link";
import { SearchBar } from "@/components/search/search-bar";
import { Logo } from "./logo";

const TABS = [
  { label: "Homes", icon: "🏡", href: "/" },
  { label: "Experiences", icon: "🎈", href: "/coming-soon" },
  { label: "Services", icon: "🛎️", href: "/coming-soon" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-divider bg-linear-to-b from-white to-[#fbfbfb]">
      <div className="page-x flex h-20 items-center justify-center sm:grid sm:grid-cols-[1fr_auto_1fr] lg:h-24">
        <div className="hidden sm:block">
          <Logo />
        </div>

        <nav className="flex items-center gap-8" aria-label="Main">
          {TABS.map((tab, index) => (
            <Link
              key={tab.label}
              href={tab.href}
              aria-current={index === 0 ? "page" : undefined}
              className="group flex items-center gap-2 border-b-[3px] border-transparent py-2 font-medium text-muted hover:text-ink aria-[current]:border-ink aria-[current]:text-ink"
            >
              <span
                className="text-[26px] leading-9 transition-transform group-hover:scale-110 sm:text-[32px]"
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-end gap-2 sm:flex">
          <Link
            href="/coming-soon"
            className="hidden rounded-full px-3 py-2.5 font-medium hover:bg-surface md:block"
          >
            Become a host
          </Link>
          <Link
            href="/coming-soon"
            aria-label="Language"
            className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
          >
            <Globe size={16} />
          </Link>
          <Link
            href="/coming-soon"
            aria-label="Menu"
            className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
          >
            <Menu size={16} />
          </Link>
        </div>
      </div>

      <div className="page-x pb-5 sm:pb-8">
        <SearchBar />
      </div>
    </header>
  );
}
