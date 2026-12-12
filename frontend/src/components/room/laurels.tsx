import Image from "next/image";
import type { ReactNode } from "react";

/** Puts its content between two dark silver laurels. The right one is the left one, mirrored. */
export function Laurels({ className, children }: { className: string; children: ReactNode }) {
  const laurel = {
    src: "/icons/laurel.webp",
    width: 87,
    height: 132,
    unoptimized: true,
    className,
  };
  return (
    <div className="flex justify-center">
      <Image {...laurel} alt="" />
      {children}
      <Image {...laurel} alt="" className={`${className} -scale-x-100`} />
    </div>
  );
}
