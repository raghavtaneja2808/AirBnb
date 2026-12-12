// Times of messages, shown in the reader's own time zone (unlike stay dates, which are in India).

/** "2026-12-12": the reader's calendar day. Messages are grouped under one heading per day. */
export function localDay(timestamp: string | Date): string {
  return new Intl.DateTimeFormat("en-CA").format(new Date(timestamp)); // en-CA writes 2026-12-12
}

/** "Today", "Yesterday" or "Sat, 12 Dec". */
export function dayHeading(timestamp: string, now = new Date()): string {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const day = localDay(timestamp);
  if (day === localDay(now)) return "Today";
  if (day === localDay(yesterday)) return "Yesterday";
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(timestamp));
}

/** "4:05 pm" */
export function clockTime(timestamp: string): string {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(
    new Date(timestamp),
  );
}

/** For the inbox list: the time for today's messages, otherwise the date, such as "12 Dec". */
export function shortWhen(timestamp: string, now = new Date()): string {
  if (localDay(timestamp) === localDay(now)) return clockTime(timestamp);
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(
    new Date(timestamp),
  );
}
