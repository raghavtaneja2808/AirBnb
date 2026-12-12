import { CircleHelp, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/** Uses the browser's built-in popover, so Escape and clicking outside close it for free. */
export function MainMenu() {
  return (
    <>
      <button
        type="button"
        popoverTarget="main-menu"
        aria-label="Main navigation menu"
        className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
      >
        <Menu size={20} strokeWidth={1.8} />
      </button>

      <nav
        id="main-menu"
        popover="auto"
        aria-label="Account"
        className="fixed inset-auto top-[84px] right-8 m-0 w-[265px] rounded-xl bg-white p-2 shadow-panel lg:right-12"
      >
        <MenuLink href="/coming-soon">
          <CircleHelp size={16} aria-hidden="true" /> Help Centre
        </MenuLink>
        <hr className="mx-4 my-2 border-divider" />
        <Link href="/coming-soon" className="flex gap-3 rounded-lg px-4 py-2.5 hover:bg-surface">
          <span className="flex-1">
            <span className="block font-medium">Become a host</span>
            <span className="mt-0.5 block text-xs leading-4 text-muted">
              It&apos;s easy to start hosting and earn extra income.
            </span>
          </span>
          <Image src="/icons/homes.webp" alt="" width={44} height={44} unoptimized className="size-11" />
        </Link>
        <hr className="mx-4 my-2 border-divider" />
        <MenuLink href="/coming-soon">Log in or sign up</MenuLink>
      </nav>
    </>
  );
}

function MenuLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2 rounded-lg px-4 py-2.5 hover:bg-surface">
      {children}
    </Link>
  );
}
