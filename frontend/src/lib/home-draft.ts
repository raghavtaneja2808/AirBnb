import type { HomeForm } from "./api/types";

/** A home that isn't published yet, and the step the host is on. */
export type Draft = { home: HomeForm; step: number };

const EMPTY_HOME: HomeForm = {
  property_type: "",
  room_type: "",
  city: "",
  state: "",
  lat: 0,
  lng: 0,
  max_guests: 4,
  bedrooms: 1,
  beds: 1,
  bathrooms: 1,
  amenities: [],
  photos: [],
  title: "",
  description: "",
  nightly_price: 4_000_00, // paise, so this is ₹4,000
  cleaning_fee: 0,
  is_listed: true,
};

export const EMPTY_DRAFT: Draft = { home: EMPTY_HOME, step: 0 };

// Drafts stay in this browser's localStorage. Each account has its own.
const keyFor = (userId: number) => `home-draft-${userId}`;

export function loadDraft(userId: number): Draft | null {
  const saved = localStorage.getItem(keyFor(userId));
  return saved ? JSON.parse(saved) : null;
}

export function saveDraft(userId: number, draft: Draft) {
  localStorage.setItem(keyFor(userId), JSON.stringify(draft));
}

export function deleteDraft(userId: number) {
  localStorage.removeItem(keyFor(userId));
}
