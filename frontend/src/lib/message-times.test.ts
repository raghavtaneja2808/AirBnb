import assert from "node:assert/strict";
import { test } from "node:test";
import { dayHeading, localDay, shortWhen } from "./message-times.ts";

// 8 pm on 12 December, in the time zone the tests run in.
const now = new Date(2026, 11, 12, 20, 0);
const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 5).toISOString();

test("messages are grouped by the reader's own calendar day", () => {
  assert.equal(localDay(at(12, 0)), "2026-12-12");
  assert.equal(localDay(at(12, 23)), "2026-12-12");
});

test("day headings say today, yesterday, or the date", () => {
  assert.equal(dayHeading(at(12, 9), now), "Today");
  assert.equal(dayHeading(at(11, 23), now), "Yesterday");
  assert.equal(dayHeading(at(10, 9), now), "Thu, 10 Dec");
});

test("the inbox shows a time for today and a date before that", () => {
  assert.match(shortWhen(at(12, 9), now), /^9:05\sam$/i);
  assert.equal(shortWhen(at(10, 9), now), "10 Dec");
});
