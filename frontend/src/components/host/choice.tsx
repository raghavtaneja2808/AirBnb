import type { ReactNode } from "react";

type Props = {
  isChosen: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
};

/** A box the host can click to choose. The chosen one gets a thick black border. */
export function Choice({ isChosen, onClick, className = "", children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={onClick}
      className={`rounded-xl border p-4 text-left text-base leading-5 transition-[scale] active:scale-97 ${
        isChosen
          ? "border-ink bg-surface ring-1 ring-ink"
          : "border-line hover:border-ink hover:ring-1 hover:ring-ink"
      } ${className}`}
    >
      {children}
    </button>
  );
}
