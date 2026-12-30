"use server";

import { updateTag } from "next/cache";
import { findInvite } from "@/lib/reviews/invites";
import { REVIEWS_TAG } from "@/lib/reviews/public";
import { saveReviews, type PublishChoice } from "@/lib/reviews/store";
import type { ReviewError } from "./copy";

export type ReviewState = { ok: true; trial?: true } | { error: ReviewError } | null;

const MAX_TEXT = 1500;
const clean = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");

/** Takes a buyer's reviews. A public endpoint, so the code is checked again here and only scents it bought are read. */
export async function sendReview(_: ReviewState, fd: FormData): Promise<ReviewState> {
  try {
    const invite = await findInvite(fd.get("code"));
    if (!invite) return { error: "failed" };

    const rows = invite.handles
      .map((handle) => ({ handle, rating: Number(fd.get(`rating:${handle}`) ?? 0), text: clean(fd.get(`text:${handle}`), MAX_TEXT) }))
      .filter((r) => r.rating || r.text);
    if (!rows.length) return { error: "empty" };
    if (rows.some((r) => !Number.isInteger(r.rating) || r.rating < 1 || r.rating > 5)) return { error: "stars" };

    const publish = fd.get("publish");
    if (publish !== "name" && publish !== "anonymous" && publish !== "no") return { error: "publish" };
    const name = publish === "name" ? clean(fd.get("name"), 40).replace(/\s+/g, " ") : null;
    if (name === "") return { error: "name" };

    // Previews have no store: the house can walk through the page there, and is told that nothing was kept.
    if (invite.test && process.env.VERCEL_ENV === "preview") return { ok: true, trial: true };

    const lang = fd.get("lang") === "en" ? "en" : "ar";
    await saveReviews(rows.map((r) => ({ id: `${invite.id}.${r.handle}`, ...r, publish: publish as PublishChoice, name, lang, rewarded: true as const, test: invite.test })));
    updateTag(REVIEWS_TAG);
    return { ok: true };
  } catch (err) {
    console.error("[review] not saved:", err instanceof Error ? err.message : err);
    return { error: "failed" };
  }
}
