import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { MainMenu } from "./main-menu";

/** The right side of the header. */
export function AccountLinks() {
  return (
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
  );
}
