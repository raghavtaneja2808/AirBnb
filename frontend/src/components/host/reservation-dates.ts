import type { Reservation } from "@/lib/api/types";
import { countNights, todayInIndia } from "@/lib/dates";
import { plural } from "@/lib/format";

/** Guests who arrive, stay or leave today. */
export function isToday({ check_in, check_out, is_cancelled }: Reservation): boolean {
  const today = todayInIndia();
  return !is_cancelled && check_in <= today && check_out >= today;
}

export function isUpcoming({ check_in, is_cancelled }: Reservation): boolean {
  return !is_cancelled && check_in > todayInIndia();
}

export function isCompleted({ check_out, is_cancelled }: Reservation): boolean {
  return !is_cancelled && check_out < todayInIndia();
}

/** "Riya's group of 3 arrives in 2 days" or "Riya stays for 1 more day". */
export function describeVisit({ guest_name, guest_count, check_in, check_out }: Reservation) {
  const firstName = guest_name.split(" ")[0];
  const who = guest_count === 1 ? firstName : `${firstName}'s group of ${guest_count}`;

  const today = todayInIndia();
  if (check_in === today) return `${who} arrives today`;
  if (check_in > today) return `${who} arrives in ${plural(countNights(today, check_in), "day")}`;
  if (check_out === today) return `${who} leaves today`;
  return `${who} stays for ${plural(countNights(today, check_out), "more day")}`;
}
