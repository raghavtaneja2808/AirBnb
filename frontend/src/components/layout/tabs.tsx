"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const TABS = [
  { label: "All", icon: "/icons/all.webp", href: "/" },
  { label: "Homes", icon: "/icons/homes.webp", href: "/homes" },
  { label: "Experiences", icon: "/icons/experiences.webp", href: "/coming-soon" },
  { label: "Services", icon: "/icons/services.webp", href: "/coming-soon" },
];

/** Search results only show homes, so they count as part of the Homes tab. */
function useCurrentTab() {
  const pathname = usePathname();
  return pathname === "/s" ? "/homes" : pathname;
}

/** The tabs on larger screens. One underline is shared by all of them and slides across. */
export function Tabs() {
  const current = useCurrentTab();
  const nav = useRef<HTMLElement>(null);
  const [line, setLine] = useState<{ left: number; width: number } | null>(null);

  // Find the current tab's place. This runs at the start, when the current tab changes, and
  // when the tabs change size.
  useEffect(() => {
    const element = nav.current!;
    const observer = new ResizeObserver(() => {
      const tab = element.querySelector<HTMLElement>("[aria-current]");
      setLine(tab && { left: tab.offsetLeft, width: tab.offsetWidth });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [current]);

  return (
    <nav ref={nav} aria-label="Main" className="relative flex gap-5 md:gap-8 lg:gap-[35px]">
      {TABS.map(({ label, icon, href }, index) => (
        <Link
          key={label}
          href={href}
          aria-current={href === current ? "true" : undefined}
          className="group flex items-center gap-2 pt-2 pr-1 pb-[9px] font-medium text-muted transition-colors hover:text-ink aria-[current]:text-ink"
        >
          <Image
            src={icon}
            alt=""
            width={44}
            height={44}
            unoptimized
            style={{ animationDelay: `${index * 160}ms` }}
            className="-m-0.5 animate-pop-in transition-[scale] duration-200 group-hover:scale-110"
          />
          {label}
        </Link>
      ))}
      {line && (
        <span
          aria-hidden="true"
          style={line}
          className="absolute bottom-0 h-[3px] rounded-full bg-ink transition-[left,width] duration-300 ease-[cubic-bezier(0.2,0,0,1)]"
        />
      )}
    </nav>
  );
}

/** The same tabs on phones, as raised chips that scroll sideways. */
export function TabChips() {
  const current = useCurrentTab();

  return (
    <nav
      aria-label="Main"
      className="no-scrollbar flex gap-2.5 overflow-x-auto px-6 pt-[86px] pb-3"
    >
      {TABS.map(({ label, icon, href }) => (
        <Link
          key={label}
          href={href}
          aria-current={href === current ? "true" : undefined}
          className="flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 font-medium shadow-chip aria-[current]:shadow-chip-pressed"
        >
          <Image src={icon} alt="" width={24} height={24} unoptimized />
          {label}
        </Link>
      ))}
    </nav>
  );
}
