import { House } from "lucide-react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

/** The chosen category lives in the URL, so it can be shared and works with the Back button. */
export function CategoryStrip({ selected }: { selected?: string }) {
  const items = [{ slug: undefined, label: "All homes", icon: House }, ...CATEGORIES];

  return (
    <nav className="sticky top-0 z-20 bg-white shadow-[0_1px_0_var(--color-divider)]" aria-label="Categories">
      <ul className="page-x no-scrollbar flex gap-8 overflow-x-auto pt-4 lg:justify-center lg:gap-10">
        {items.map(({ slug, label, icon: Icon }) => (
          <li key={label}>
            <Link
              href={slug ? `/?category=${slug}` : "/"}
              scroll={false}
              prefetch={false}
              aria-current={slug === selected ? "true" : undefined}
              className="flex flex-col items-center gap-2 border-b-2 border-transparent pb-3 text-xs leading-4 font-medium whitespace-nowrap text-muted hover:border-line hover:text-ink aria-[current]:border-ink aria-[current]:text-ink"
            >
              <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
