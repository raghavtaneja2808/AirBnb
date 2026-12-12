import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type Props = { page: number; pages: number; hrefFor: (page: number) => string };

export function Pagination({ page, pages, hrefFor }: Props) {
  if (pages <= 1) return null;

  // Show the first page, the last page, and the current one with its neighbours.
  const shown: number[] = [];
  for (let number = 1; number <= pages; number++) {
    const isNearby = Math.abs(number - page) <= 1;
    if (number === 1 || number === pages || isNearby) shown.push(number);
  }

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-2 pt-12">
      <Step label="Previous page" href={page > 1 ? hrefFor(page - 1) : undefined}>
        <ChevronLeft size={16} />
      </Step>
      {shown.map((number, index) => (
        <span key={number} className="flex items-center gap-2">
          {/* Pages were left out before this one. */}
          {index > 0 && number - shown[index - 1] > 1 && <span aria-hidden="true">…</span>}
          <Link
            href={hrefFor(number)}
            prefetch={false}
            aria-current={number === page ? "page" : undefined}
            className="grid size-8 place-items-center rounded-full font-medium hover:bg-surface aria-[current]:bg-ink aria-[current]:text-white"
          >
            {number}
          </Link>
        </span>
      ))}
      <Step label="Next page" href={page < pages ? hrefFor(page + 1) : undefined}>
        <ChevronRight size={16} />
      </Step>
    </nav>
  );
}

function Step({ label, href, children }: { label: string; href?: string; children: ReactNode }) {
  const style = "grid size-8 place-items-center rounded-full";
  if (!href) return <span className={`${style} text-line`}>{children}</span>;
  return (
    <Link href={href} prefetch={false} aria-label={label} className={`${style} hover:bg-surface`}>
      {children}
    </Link>
  );
}
