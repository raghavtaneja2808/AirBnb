"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";

// Where the pop-up sits, and where it slides in from.
const WINDOW =
  "mx-auto mt-auto max-h-[90dvh] w-full max-w-none translate-y-full rounded-t-[32px] shadow-panel open:translate-y-0 sm:m-auto sm:w-[calc(100%-64px)] sm:translate-y-8 sm:rounded-[32px] starting:open:translate-y-full sm:starting:open:translate-y-8";
const SCREEN =
  "m-0 h-dvh max-h-none w-full max-w-none translate-y-8 open:translate-y-0 starting:open:translate-y-8";

type Props = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  /**
   * "window" floats over the page and becomes a bottom sheet on phones. "small" is a narrow window.
   * "screen" covers it all.
   */
  size?: "window" | "small" | "screen";
  footer?: ReactNode;
  /** Show the title in the middle of the top bar, as Airbnb's Filters pop-up does. */
  showTitle?: boolean;
  /** Tailwind classes for the background. White unless a pop-up needs a colour. */
  background?: string;
};

/**
 * A pop-up built on the browser's own <dialog>. showModal() keeps the keyboard inside it, closes
 * it with Escape and gives focus back afterwards, so we don't write any of that ourselves.
 */
export function Dialog({
  title,
  isOpen,
  onClose,
  children,
  size = "window",
  footer,
  showTitle = false,
  background = "bg-white",
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Stays true until the closing animation ends, so the pop-up doesn't empty while it slides away.
  const [isShown, setIsShown] = useState(false);

  // Open or close the browser's dialog when isOpen changes.
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isOpen && !element.open) {
      element.showModal();
      // The browser focuses the close button. A pop-up that opens by itself can point at its
      // heading instead, so the close button doesn't show a focus ring nobody asked for.
      element.querySelector<HTMLElement>("[data-first-focus]")?.focus();
    }
    if (!isOpen && element.open) element.close();
  }, [isOpen]);

  let shape = `${WINDOW} sm:max-w-[780px]`;
  if (size === "small") shape = `${WINDOW} sm:max-w-[480px]`;
  if (size === "screen") shape = SCREEN;

  // React also sends us the events of buttons and other dialogs inside this one. Those have a
  // different target.
  function isOurOwn(event: SyntheticEvent) {
    return event.target === dialog.current;
  }

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={(event) => {
        if (isOurOwn(event)) onClose();
      }}
      // The dialog has no padding, so a click on the <dialog> itself is a click on the backdrop.
      onClick={(event) => {
        if (isOurOwn(event)) onClose();
      }}
      onTransitionEnd={(event) => {
        if (isOurOwn(event)) setIsShown(isOpen);
      }}
      className={`opacity-0 transition-[translate,opacity,display,overlay] transition-discrete duration-300 ease-spring backdrop:bg-black/50 open:opacity-100 starting:open:opacity-0 ${shape} ${background}`}
    >
      {(isOpen || isShown) && (
        <div className={`flex flex-col ${size === "screen" ? "h-dvh" : "max-h-[90dvh]"}`}>
          <header
            className={`relative flex h-16 shrink-0 items-center px-6 ${
              showTitle ? "border-b border-line" : ""
            }`}
          >
            {showTitle && (
              <h2 className="absolute inset-x-16 text-center text-base leading-5 font-medium">
                {title}
              </h2>
            )}
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className={`grid size-8 place-items-center rounded-full hover:bg-surface ${
                size === "small" ? "-mr-2 ml-auto" : "-ml-2"
              }`}
            >
              <X size={18} />
            </button>
          </header>
          <div
            className={`flex-1 overflow-y-auto overscroll-contain px-6 pb-8 ${
              size === "small" ? "" : "sm:px-10"
            }`}
          >
            {children}
          </div>
          {footer && <footer className="shrink-0 border-t border-line px-6 py-4">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
