import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, addMonths, countNights, formatStay, isDay, monthSquares } from "./dates.ts";
import { canCheckIn, canCheckOut, pickDay } from "./stay-rules.ts";

const today = "2026-12-12";
const booked = new Set(["2026-12-20", "2026-12-21"]);

test("days never shift, whatever the time zone", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(countNights("2026-12-20", "2026-12-23"), 3);
  assert.equal(addMonths("2026-12", 1), "2027-01");
});

test("December 2026 starts on a Tuesday and has 31 days", () => {
  const squares = monthSquares("2026-12");
  assert.deepEqual(squares.slice(0, 3), [null, null, "2026-12-01"]);
  assert.equal(squares.at(-1), "2026-12-31");
});

test("only real days are accepted from the URL", () => {
  assert.equal(isDay("2026-12-20"), true);
  assert.equal(isDay("2026-02-31"), false);
  assert.equal(isDay("tomorrow"), false);
});

test("stays are written the way Airbnb writes them", () => {
  assert.equal(formatStay("2026-12-20", "2026-12-23"), "20–23 Dec");
  assert.equal(formatStay("2026-12-30", "2027-01-02"), "30 Dec – 2 Jan");
});

test("guests can't arrive in the past, on a booked night, or over a year ahead", () => {
  assert.equal(canCheckIn("2026-12-11", today, booked), false);
  assert.equal(canCheckIn("2026-12-12", today, booked), true);
  assert.equal(canCheckIn("2026-12-20", today, booked), false);
  assert.equal(canCheckIn("2026-12-22", today, booked), true);
  assert.equal(canCheckIn("2027-12-13", today, booked), false);
});

test("guests can leave on the day the next guest arrives, but not later", () => {
  assert.equal(canCheckOut("2026-12-20", "2026-12-18", booked), true);
  assert.equal(canCheckOut("2026-12-21", "2026-12-18", booked), false);
  assert.equal(canCheckOut("2026-12-18", "2026-12-18", booked), false);
  assert.equal(canCheckOut("2027-01-21", "2026-12-22", booked), true); // 30 nights
  assert.equal(canCheckOut("2027-01-22", "2026-12-22", booked), false);
});

test("the first click is check-in, the second check-out, and the third starts again", () => {
  const first = pickDay({ checkIn: null, checkOut: null }, "2026-12-14", booked);
  const second = pickDay(first, "2026-12-16", booked);
  const third = pickDay(second, "2026-12-17", booked);
  assert.deepEqual(second, { checkIn: "2026-12-14", checkOut: "2026-12-16" });
  assert.deepEqual(third, { checkIn: "2026-12-17", checkOut: null });
});

test("clicking an earlier day moves the check-in", () => {
  const stay = pickDay({ checkIn: "2026-12-16", checkOut: null }, "2026-12-14", booked);
  assert.deepEqual(stay, { checkIn: "2026-12-14", checkOut: null });
});
