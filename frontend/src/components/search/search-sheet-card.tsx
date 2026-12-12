import type { ReactNode } from "react";

type Props = {
  isOpen: boolean;
  title: string;
  label: string;
  value: string;
  onOpen: () => void;
  children: ReactNode;
};

/** One step of the phone search. Closed, it is a single line with the answer so far. */
export function SearchSheetCard({ isOpen, title, label, value, onOpen, children }: Props) {
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center justify-between rounded-2xl bg-white p-5 font-medium shadow-float"
      >
        <span className="text-muted">{label}</span>
        {value}
      </button>
    );
  }
  return (
    <section className="rounded-3xl bg-white p-6 shadow-panel">
      <h2 className="mb-4 text-[22px] leading-[26px] font-bold">{title}</h2>
      {children}
    </section>
  );
}
