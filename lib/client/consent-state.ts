"use client";

import { CONSENT_COOKIE, CONSENT_MAX_AGE, DEFAULT_CONSENT, VISITOR_COOKIE, VISITOR_ID, cookieValues, latestConsent, type Consent } from "@/lib/consent";

/**
 * Reading the visitor's cookie choice in the browser. Kept apart from
 * lib/client/consent.ts (which keeps the choice and applies it) so the
 * analytics and attribution code can ask without importing it back.
 */
export const readCookie = (name: string) => (typeof document === "undefined" ? null : (cookieValues(document.cookie, name)[0] ?? null));

/** The current choice, or the default (all on) while the visitor has not chosen; null on the server. Of two copies (host and root domain), the newer. */
export const readConsent = (): Consent | null => (typeof document === "undefined" ? null : (latestConsent(cookieValues(document.cookie, CONSENT_COOKIE)) ?? DEFAULT_CONSENT));

/** True unless the visitor turned this purpose off. */
export const allowed = (purpose: "analytics" | "marketing") => Boolean(readConsent()?.[purpose]);

/**
 * This browser's random id for Meta's external_id (lib/consent.ts), made on
 * first use; null when marketing is off, or where it cannot be kept.
 * app/api/meta sets the same value again, so Safari keeps it its full time.
 */
export function visitorId(): string | null {
  if (!allowed("marketing")) return null;
  const kept = readCookie(VISITOR_COOKIE);
  if (kept && VISITOR_ID.test(kept)) return kept;
  if (typeof crypto === "undefined" || !crypto.getRandomValues) return null;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  document.cookie = `${VISITOR_COOKIE}=${id}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
  return readCookie(VISITOR_COOKIE) === id ? id : null;
}
