// What a host can ask the backend. The login cookie tells the backend who the host is.

import { getJson, sendJson } from "./client";
import type { HomeForm, HostListing, Reservation } from "./types";

export function getMyHomes() {
  return getJson<HostListing[]>("/api/host/listings");
}

export function getMyHome(id: string) {
  return getJson<HomeForm & { id: number }>(`/api/host/listings/${id}`);
}

export function addHome(home: HomeForm) {
  return sendJson<{ id: number }>("POST", "/api/host/listings", home);
}

export function saveHome(id: string, home: HomeForm) {
  return sendJson<null>("PUT", `/api/host/listings/${id}`, home);
}

export function removeHome(id: string) {
  return sendJson<null>("DELETE", `/api/host/listings/${id}`);
}

export function getReservations() {
  return getJson<Reservation[]>("/api/host/reservations");
}
