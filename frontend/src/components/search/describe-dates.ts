import { formatStay } from "@/lib/dates";
import type { Stay } from "@/lib/stay-rules";

/** "20–23 Dec", or nothing at all until both dates are chosen. */
export function describeDates({ checkIn, checkOut }: Stay): string {
  if (!checkIn || !checkOut) return "";
  return formatStay(checkIn, checkOut);
}
