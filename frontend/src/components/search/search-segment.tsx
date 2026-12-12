import { X } from "lucide-react";
import type { ReactNode } from "react";

type SegmentProps = {
  isOpen: boolean;
  /** Draws a thin line on the left. */
  divider?: boolean;
  children: ReactNode;
};

/** One third of the large search bar: Where, When or Who. */
export function Segment({ isOpen, divider = false, children }: SegmentProps) {
  return (
    <div
      className={`relative rounded-full transition-colors before:absolute before:top-1/2 before:left-0 before:h-8 before:w-px before:-translate-y-1/2 before:transition-colors ${
        divider ? "before:bg-line" : "before:bg-transparent"
      } ${isOpen ? "" : "hover:bg-black/8 hover:before:bg-transparent"}`}
    >
      {children}
    </div>
  );
}

type SegmentButtonProps = {
  label: string;
  value: string;
  /** Shown in grey while there is no value. */
  hint: string;
  onClick: () => void;
  className: string;
};

export function SegmentButton({ label, value, hint, onClick, className }: SegmentButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`block h-full w-full rounded-full pl-[27px] text-left ${className}`}
    >
      <span className="mb-0.5 block text-xs leading-4 font-medium">{label}</span>
      <span className={`block truncate ${value ? "font-medium" : "text-muted"}`}>
        {value || hint}
      </span>
    </button>
  );
}

type ClearButtonProps = { label: string; onClick: () => void };

export function ClearButton({ label, onClick }: ClearButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-full hover:bg-divider"
    >
      <X size={14} strokeWidth={2.5} />
    </button>
  );
}
