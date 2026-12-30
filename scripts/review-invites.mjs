/**
 * Turns a private { CODE: [product handle, …] } file into content/review-invites.json,
 * which is safe to commit: `node scripts/review-invites.mjs <private.json>`.
 * A code that starts with TEST is the house's own: its reviews are marked as tests and never published.
 *
 * Each code goes through scrypt (slow on purpose: the codes are short). Half of
 * the result names the entry; the other half encrypts what that person bought.
 * Without the code itself, an entry gives away neither a code nor a purchase.
 * The numbers here must match lib/reviews/invites.ts.
 */
import { createCipheriv, randomBytes, scryptSync } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const input = process.argv[2];
if (!input) throw new Error("Usage: node scripts/review-invites.mjs <private codes file>");
const codes = Object.entries(JSON.parse(readFileSync(input, "utf8")));

const salt = randomBytes(16);
const entries = {};
for (const [code, handles] of codes) {
  if (!/^[A-Z0-9]{2,24}-[A-Z0-9]{4,12}$/.test(code) || !Array.isArray(handles) || !handles.length) throw new Error("A code or its scents are not in the expected shape.");
  const key = scryptSync(code, salt, 48, { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key.subarray(16), iv);
  // Padded, so the length does not hint at how many scents someone bought.
  const body = Buffer.concat([cipher.update(JSON.stringify({ handles, test: code.startsWith("TEST") }).padEnd(400)), cipher.final()]);
  entries[key.subarray(0, 16).toString("base64url")] = Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}
const sorted = Object.fromEntries(Object.entries(entries).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(new URL("../content/review-invites.json", import.meta.url), `${JSON.stringify({ salt: salt.toString("base64url"), entries: sorted }, null, 1)}\n`);
console.log(`${codes.length} invites written.`);
