"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { SearchField } from "./search-bar";

// Where the box sits under the search bar, and how wide it is.
const BOX = {
  where: "left-0 w-1/2",
  when: "left-0 w-full",
  who: "left-1/2 w-1/2",
};

const OPEN =
  "[transition:left_450ms_var(--ease-spring),width_450ms_var(--ease-spring),height_450ms_var(--ease-spring),scale_450ms_var(--ease-spring),opacity_150ms_linear] starting:scale-60 starting:opacity-0";
const CLOSED = "scale-95 opacity-0 [transition:scale_150ms_ease-in,opacity_100ms_linear]";

type Props = {
  field: SearchField;
  isOpen: boolean;
  /** One PanelContent for each field. */
  children: ReactNode;
};

/**
 * One white box shared by Where, When and Who. It moves and stretches from one to the next,
 * while the old content fades out and the new content fades in.
 */
export function SearchPanel({ field, isOpen, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  // CSS can't animate towards "as tall as the content", so measure the content in pixels.
  // It is measured again if it changes, for example when typing shortens the suggestions.
  // useLayoutEffect runs before the browser paints. With useEffect the box flickers as it opens.
  useLayoutEffect(() => {
    const content = box.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
    if (!content) return;
    const measure = () => setHeight(content.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [field]);

  return (
    <div
      ref={box}
      inert={!isOpen}
      style={{ height }}
      className={`absolute top-0 max-h-[calc(100dvh-200px)] origin-top overflow-x-hidden overflow-y-auto rounded-[32px] bg-white shadow-panel ${BOX[field]} ${
        isOpen ? OPEN : CLOSED
      }`}
    >
      {children}
    </div>
  );
}

type PanelContentProps = { name: SearchField; isShown: boolean; children: ReactNode };

/** The three contents lie on top of each other. Only one of them is visible and clickable. */
export function PanelContent({ name, isShown, children }: PanelContentProps) {
  return (
    <div
      data-field={name}
      inert={!isShown}
      className={`absolute top-0 left-0 ${
        name === "when" ? "w-(--bar-width)" : "w-[calc(var(--bar-width)/2)]"
      } ${
        isShown
          ? "opacity-100 transition-opacity delay-50 duration-150 ease-linear"
          : "opacity-0 transition-opacity duration-75 ease-linear"
      }`}
    >
      {children}
    </div>
  );
}
