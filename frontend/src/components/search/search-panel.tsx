"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { SearchField } from "./search-bar";

type Props = { open: SearchField | null; contents: Record<SearchField, ReactNode> };

const FIELDS: SearchField[] = ["where", "when", "who"];

// Where the box sits under the search bar, and how wide it is.
const BOX = {
  where: "left-0 w-1/2",
  when: "left-0 w-full",
  who: "left-1/2 w-1/2",
};

/**
 * One white box shared by Where, When and Who. It moves and stretches from one to the next,
 * while the old content fades out and the new content fades in.
 */
export function SearchPanel({ open, contents }: Props) {
  // Remember the last field, so the box still has content while it fades away.
  // `visit` goes up each time the panel opens. As the box's key, it gives us a new box in the
  // right place, instead of one that slides over from wherever it was last time.
  const [shown, setShown] = useState({ field: open, isOpen: open !== null, visit: 0 });
  if (shown.isOpen !== (open !== null) || (open !== null && open !== shown.field)) {
    setShown({
      field: open ?? shown.field,
      isOpen: open !== null,
      visit: open !== null && !shown.isOpen ? shown.visit + 1 : shown.visit,
    });
  }

  if (shown.field === null) return null;
  return (
    <Box key={shown.visit} field={shown.field} isOpen={shown.isOpen} contents={contents} />
  );
}

function Box({
  field,
  isOpen,
  contents,
}: {
  field: SearchField;
  isOpen: boolean;
  contents: Record<SearchField, ReactNode>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  // CSS can't animate towards "as tall as the content", so measure the content in pixels.
  // It is measured again if it changes, for example when typing shortens the suggestions.
  useLayoutEffect(() => {
    const content = box.current!.querySelector<HTMLElement>(`[data-field="${field}"]`)!;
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
        isOpen
          ? "[transition:left_450ms_var(--ease-spring),width_450ms_var(--ease-spring),height_450ms_var(--ease-spring),scale_450ms_var(--ease-spring),opacity_150ms_linear] starting:scale-60 starting:opacity-0"
          : "scale-95 opacity-0 [transition:scale_150ms_ease-in,opacity_100ms_linear]"
      }`}
    >
      {FIELDS.map((name) => (
        <div
          key={name}
          data-field={name}
          inert={name !== field}
          className={`absolute top-0 left-0 ${
            name === "when" ? "w-(--bar-width)" : "w-[calc(var(--bar-width)/2)]"
          } ${
            name === field
              ? "opacity-100 transition-opacity delay-50 duration-150 ease-linear"
              : "opacity-0 transition-opacity duration-75 ease-linear"
          }`}
        >
          {contents[name]}
        </div>
      ))}
    </div>
  );
}
