import assert from "node:assert/strict";
import { test } from "node:test";
import { addFilters, countFilters, NO_FILTERS, parseFilters, toggle } from "./filters.ts";
import { toUrlParams } from "./search.ts";

/** The filters written into a URL, as text. */
function written(filters: typeof NO_FILTERS): string {
  const params = new URLSearchParams();
  addFilters(params, filters);
  return params.toString();
}

test("filters survive the trip into the URL and back", () => {
  const filters = {
    minPrice: 100000,
    maxPrice: 500000,
    roomType: "entire_home" as const,
    propertyTypes: ["Villa", "Farm stay"],
    amenities: ["wifi", "pool"],
  };
  const url = written(filters);
  assert.equal(
    url,
    "min_price=100000&max_price=500000&room_type=entire_home" +
      "&property_type=Villa&property_type=Farm+stay&amenities=wifi&amenities=pool",
  );
  assert.deepEqual(parseFilters(new URLSearchParams(url)), filters);
});

test("no filters add nothing to the URL", () => {
  assert.equal(written(NO_FILTERS), "");
  assert.deepEqual(parseFilters(new URLSearchParams("location=Goa")), NO_FILTERS);
});

test("invalid filters from an edited link are ignored", () => {
  const url = new URLSearchParams(
    "min_price=-5&max_price=cheap&room_type=castle&property_type=Spaceship&property_type=Villa" +
      "&amenities=&amenities=wifi&amenities=wifi",
  );
  assert.deepEqual(parseFilters(url), { ...NO_FILTERS, propertyTypes: ["Villa"], amenities: ["wifi"] });
  assert.equal(parseFilters(new URLSearchParams("min_price=12.5")).minPrice, null);
  assert.equal(parseFilters(new URLSearchParams("max_price=0")).maxPrice, 0);
});

test("a maximum below the minimum is left out of the URL", () => {
  assert.equal(written({ ...NO_FILTERS, minPrice: 500000, maxPrice: 200000 }), "min_price=500000");
  assert.equal(written({ ...NO_FILTERS, maxPrice: 200000 }), "max_price=200000");
});

test("repeated URL parameters from Next.js are all kept", () => {
  const params = toUrlParams({ location: "Goa", amenities: ["wifi", "pool"], page: undefined });
  assert.equal(params.toString(), "location=Goa&amenities=wifi&amenities=pool");
});

test("the badge counts each choice, and the price range once", () => {
  assert.equal(countFilters(NO_FILTERS), 0);
  const filters = {
    minPrice: null,
    maxPrice: 300000,
    roomType: "private_room" as const,
    propertyTypes: ["Cabin"],
    amenities: ["wifi", "pool"],
  };
  assert.equal(countFilters(filters), 5);
});

test("toggle adds a choice, or takes it away", () => {
  assert.deepEqual(toggle(["wifi"], "pool"), ["wifi", "pool"]);
  assert.deepEqual(toggle(["wifi", "pool"], "wifi"), ["pool"]);
});
