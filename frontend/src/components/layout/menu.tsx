import { Menu as MenuIcon } from "lucide-react";
import type { ReactNode } from "react";

/** The look of one line in the menu. */
export const MENU_ITEM =
  "flex w-full items-center gap-2 rounded-lg px-4 py-2.5 text-left hover:bg-surface";

/**
 * The round button with three lines, and the menu it opens. It uses the browser's built-in
 * popover, so Escape and clicking outside close it for free.
 */
export function Menu({ children }: { children: ReactNode }) {
  return (
    <>
      <button
        type="button"
        popoverTarget="main-menu"
        aria-label="Main navigation menu"
        className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
      >
        <MenuIcon size={20} strokeWidth={1.8} />
      </button>

      <nav
        id="main-menu"
        popover="auto"
        aria-label="Account"
        onClick={(event) => event.currentTarget.hidePopover()} // choosing something closes the menu
        className="fixed inset-auto top-[84px] right-8 m-0 w-[265px] rounded-xl bg-white p-2 shadow-panel lg:right-12"
      >
        {children}
      </nav>
    </>
  );
}

export function MenuLine() {
  return <hr className="mx-4 my-2 border-divider" />;
}
