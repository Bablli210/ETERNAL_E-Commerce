import "server-only";
import { createDecipheriv, scrypt } from "node:crypto";
import invites from "@/content/review-invites.json";

/**
 * Who may leave a review: buyers holding the personal code from their message
 * (/review?c=CODE). The codes are never in the repository, only what
 * scripts/review-invites.mjs makes of them.
 */
const CODE = /^[A-Z0-9]{2,24}-[A-Z0-9]{4,12}$/;
const entries = invites.entries as Record<string, string>;

export type Invite = {
  /** Stands for the code in stored reviews, so the code itself is never kept. */
  id: string;
  handles: string[];
  /** The house's own code for trying the page. */
  test: boolean;
};

export async function findInvite(raw: unknown): Promise<Invite | null> {
  const code = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  if (!CODE.test(code)) return null;
  const key = await new Promise<Buffer>((resolve, reject) =>
    scrypt(code, Buffer.from(invites.salt, "base64url"), 48, { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }, (err, k) => (err ? reject(err) : resolve(k))),
  );
  const id = key.subarray(0, 16).toString("base64url");
  if (!Object.hasOwn(entries, id)) return null;
  const sealed = Buffer.from(entries[id], "base64url");
  const open = createDecipheriv("aes-256-gcm", key.subarray(16), sealed.subarray(0, 12));
  open.setAuthTag(sealed.subarray(12, 28));
  const bought = JSON.parse(Buffer.concat([open.update(sealed.subarray(28)), open.final()]).toString("utf8")) as Omit<Invite, "id">;
  return { id, ...bought };
}
