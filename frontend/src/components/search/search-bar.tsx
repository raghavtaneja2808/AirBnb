import { Search } from "lucide-react";

/** The look of the search bar. The search phase makes the fields open and work. */
export function SearchBar() {
  return (
    <>
      <button
        type="button"
        className="flex h-14 w-full items-center justify-center gap-2 rounded-full border border-line bg-white font-medium shadow-search sm:hidden"
      >
        <Search size={16} strokeWidth={2.5} />
        Start your search
      </button>

      <div className="mx-auto hidden h-[66px] max-w-[850px] items-center rounded-full border border-line bg-white shadow-search sm:flex">
        <Field label="Where" hint="Search destinations" className="flex-[2] pl-8" />
        <Divider />
        <Field label="When" hint="Add dates" className="flex-[1.6] px-6" />
        <Divider />
        <div className="relative flex flex-[1.8] items-center">
          <Field label="Who" hint="Add guests" className="w-full px-6" />
          <button
            type="button"
            aria-label="Search"
            className="absolute right-2 grid size-12 place-items-center rounded-full bg-brand-dark text-white"
          >
            <Search size={18} strokeWidth={3} />
          </button>
        </div>
      </div>
    </>
  );
}

function Field({ label, hint, className }: { label: string; hint: string; className: string }) {
  return (
    <button
      type="button"
      className={`h-16 rounded-full text-left transition-colors hover:bg-divider ${className}`}
    >
      <span className="block text-xs leading-4 font-medium">{label}</span>
      <span className="block text-muted">{hint}</span>
    </button>
  );
}

function Divider() {
  return <span className="h-8 w-px shrink-0 bg-line" aria-hidden="true" />;
}
