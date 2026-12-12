import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-brand" aria-label="Stays home page">
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" aria-hidden="true">
        <path
          d="M5 14.5 16 5l11 9.5V25a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V14.5Z"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M16 23.5s-5-3-5-6.2a2.7 2.7 0 0 1 5-1.4 2.7 2.7 0 0 1 5 1.4c0 3.2-5 6.2-5 6.2Z"
          fill="currentColor"
        />
      </svg>
      <span className="hidden text-[22px] font-bold tracking-tight lg:inline">stays</span>
    </Link>
  );
}
