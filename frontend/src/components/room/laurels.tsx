import Image from "next/image";
import type { ReactNode } from "react";

/** Puts its content between two golden laurels. The right one is the left one, mirrored. */
export function Laurels({ height, children }: { height: number; children: ReactNode }) {
  const laurel = {
    src: "/icons/laurel.webp",
    width: Math.round(height * 0.48),
    height,
    unoptimized: true,
  };
  return (
    <div className="flex items-center justify-center gap-1">
      <Image {...laurel} alt="" />
      {children}
      <Image {...laurel} alt="" className="-scale-x-100" />
    </div>
  );
}
