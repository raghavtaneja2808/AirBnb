const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 1450000 paise becomes "₹14,500". */
export function formatPrice(paise: number): string {
  return rupees.format(paise / 100);
}

/** plural(2, "night") gives "2 nights". */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

const YEAR = 365.25 * 24 * 60 * 60 * 1000;

/** How long ago something was, such as "3 years" or "5 months". */
export function timeSince(timestamp: string): string {
  const years = (Date.now() - new Date(timestamp).getTime()) / YEAR;
  if (years >= 1) return plural(Math.floor(years), "year");
  const months = Math.floor(years * 12);
  return plural(Math.max(months, 1), "month"); // never "0 months"
}

/** "2026-10-04T12:30:00Z" becomes "October 2026". */
export function formatMonth(timestamp: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(timestamp));
}
