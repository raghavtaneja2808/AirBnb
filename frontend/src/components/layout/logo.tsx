import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-1.5 text-brand" aria-label="Stays home page">
      <LogoMark />
      <span className="hidden text-[27px] leading-8 font-bold tracking-[-0.045em] lg:inline">
        stays
      </span>
    </Link>
  );
}

/** Our own mark: one line that draws a house and loops into a heart for its door. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 27.2c-3.600-2.700-6.400-5.200-6.400-8.300a3.400 3.400 0 0 1 6.400-1.600 3.400 3.400 0 0 1 6.400 1.600c0 3.100-2.800 5.600-6.400 8.300Zm0 0c1.800 1.500 3.800 2.600 6.200 2.600 4.300 0 6.700-2.700 6.700-6.700v-7.700c0-2.100-.8-3.800-2.400-5.200l-7.600-6.700c-1.800-1.500-4-1.500-5.800 0L5.500 10.200c-1.600 1.400-2.400 3.100-2.400 5.200v7.700c0 4 2.400 6.700 6.700 6.700 2.400 0 4.400-1.100 6.200-2.600Z" />
    </svg>
  );
}
