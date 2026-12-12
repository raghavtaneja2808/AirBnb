import Image from "next/image";

/** Above the booking card, so nobody expects extra costs at checkout. */
export function FeesNote() {
  return (
    <p className="flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 leading-5 font-medium shadow-search">
      <Image src="/icons/tag.webp" alt="" width={24} height={24} unoptimized />
      Prices include all fees
    </p>
  );
}
