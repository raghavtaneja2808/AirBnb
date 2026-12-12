import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, todayInIndia } from "./dates.ts";
import { fitGuests, parseSearch, searchParams } from "./search.ts";

const inDays = (count: number) => addDays(todayInIndia(), count);
const datesFrom = (checkIn: string, checkOut: string) =>
  parseSearch(new URLSearchParams({ check_in: checkIn, check_out: checkOut })).checkIn;

test("a search survives the trip into the URL and back", () => {
  const search = {
    location: "Goa",
    checkIn: inDays(3),
    checkOut: inDays(5),
    guests: { adults: 2, children: 1, infants: 0, pets: 1 },
  };
  assert.deepEqual(parseSearch(searchParams(search)), search);
});

test("dates from an old or edited link are ignored if nobody could book them", () => {
  assert.equal(datesFrom(inDays(1), inDays(3)), inDays(1));
  assert.equal(datesFrom(inDays(-5), inDays(-3)), null);
  assert.equal(datesFrom(inDays(3), inDays(1)), null);
  assert.equal(datesFrom(inDays(1), inDays(32)), null); // 31 nights
  assert.equal(datesFrom(inDays(366), inDays(368)), null);
  assert.equal(datesFrom("2026-02-31", "soon"), null);
});

test("guests are changed to fit the home", () => {
  const guests = { adults: 0, children: 4, infants: 1, pets: 2 };
  assert.deepEqual(fitGuests(guests, 4, false), { adults: 1, children: 3, infants: 1, pets: 0 });
  assert.deepEqual(fitGuests({ ...guests, adults: 9 }, 4, true), {
    adults: 4,
    children: 0,
    infants: 1,
    pets: 2,
  });
});
