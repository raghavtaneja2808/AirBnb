import { Search } from "lucide-react";

/** A round button that widens to show the word "Search" while a panel is open. */
export function SubmitButton({ isWide }: { isWide: boolean }) {
  return (
    <button
      type="submit"
      aria-label="Search"
      className={`absolute top-1/2 right-[9px] h-12 -translate-y-1/2 overflow-hidden rounded-full bg-brand-dark text-base leading-5 font-medium text-white transition-[width] duration-450 ease-spring ${
        isWide ? "w-[102px]" : "w-12"
      }`}
    >
      <span
        aria-hidden="true"
        className={`cta absolute inset-0 transition-opacity duration-150 ${isWide ? "" : "opacity-0"}`}
      />
      <span className="absolute inset-y-0 left-[15px] flex items-center gap-1.5">
        <Search size={18} strokeWidth={2.7} className="shrink-0" aria-hidden="true" />
        <span className={`transition-opacity duration-150 ${isWide ? "" : "opacity-0"}`}>
          Search
        </span>
      </span>
    </button>
  );
}
