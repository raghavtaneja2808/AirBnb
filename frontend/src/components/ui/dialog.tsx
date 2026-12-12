"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  /** "window" floats over the page and becomes a bottom sheet on phones. "screen" covers it all. */
  size?: "window" | "screen";
  footer?: ReactNode;
};

/**
 * A pop-up built on the browser's own <dialog>. showModal() keeps the keyboard inside it, closes
 * it with Escape and gives focus back afterwards, so we don't write any of that ourselves.
 */
export function Dialog({ title, isOpen, onClose, children, size = "window", footer }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Stays true until the closing animation ends, so the pop-up doesn't empty while it slides away.
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const element = dialog.current!;
    if (isOpen && !element.open) element.showModal();
    if (!isOpen && element.open) element.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      // React also sends us the close event of a dialog inside this one, so check whose it is.
      onClose={(event) => event.target === dialog.current && onClose()}
      // The dialog has no padding, so a click on the <dialog> itself is a click on the backdrop.
      onClick={(event) => event.target === dialog.current && onClose()}
      // Transitions of buttons inside the pop-up arrive here too. Only the pop-up's own one counts.
      onTransitionEnd={(event) => event.target === dialog.current && setIsShown(isOpen)}
      className={`opacity-0 transition-[translate,opacity,display,overlay] transition-discrete duration-300 ease-spring backdrop:bg-black/50 open:opacity-100 starting:open:opacity-0 ${
        size === "screen"
          ? "m-0 h-dvh max-h-none w-full max-w-none translate-y-8 bg-white open:translate-y-0 starting:open:translate-y-8"
          : "mx-auto mt-auto max-h-[90dvh] w-full max-w-none translate-y-full rounded-t-[32px] bg-white shadow-panel open:translate-y-0 sm:m-auto sm:w-[calc(100%-64px)] sm:max-w-[780px] sm:translate-y-8 sm:rounded-[32px] starting:open:translate-y-full sm:starting:open:translate-y-8"
      }`}
    >
      {(isOpen || isShown) && (
        <div className={`flex flex-col ${size === "screen" ? "h-dvh" : "max-h-[90dvh]"}`}>
          <header className="flex h-16 shrink-0 items-center px-6">
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="-ml-2 grid size-8 place-items-center rounded-full hover:bg-surface"
            >
              <X size={18} />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-8 sm:px-10">
            {children}
          </div>
          {footer && <footer className="shrink-0 border-t border-line px-6 py-4">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
