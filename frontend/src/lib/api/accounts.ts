// Signing up, logging in and logging out. The backend answers with a cookie that keeps you logged
// in. The browser saves it and sends it with every request, so we never touch it here.

import { getJson, sendJson } from "./client";
import type { Account } from "./types";

/** The person who is logged in, or null. */
export function getMe() {
  return getJson<Account | null>("/api/auth/me");
}

export function checkEmail(email: string) {
  return sendJson<{ has_account: boolean }>("POST", "/api/auth/check-email", { email });
}

export function signUp(name: string, email: string, password: string) {
  return sendJson<Account>("POST", "/api/auth/signup", { name, email, password });
}

export function logIn(email: string, password: string) {
  return sendJson<Account>("POST", "/api/auth/login", { email, password });
}

export function logOut() {
  return sendJson<null>("POST", "/api/auth/logout");
}
