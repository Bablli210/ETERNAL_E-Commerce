import "server-only";
import { readDoc, StoreConflict, writeDoc } from "@/lib/dashboard/store";

/**
 * Customer reviews: one private document in the same Blob store as the
 * dashboard's accounts (lib/dashboard/store.ts), separate per environment, so
 * a test on a preview never reaches the live site's reviews.
 */
export type PublishChoice = "name" | "anonymous" | "no";
export type Review = {
  /** `<invite id>.<product handle>`: one review per buyer and scent; sending again replaces it. */
  id: string;
  handle: string;
  rating: number;
  text: string;
  /** What the customer allowed on the site. "no" is for the team's eyes only. */
  publish: PublishChoice;
  /** Kept only when they chose to show it. */
  name: string | null;
  lang: "ar" | "en";
  /** They were offered a discount for their time; wherever the review shows, that is said. */
  rewarded: true;
  /** Sent with the house's own test code: never published. */
  test: boolean;
  /** Taken off the site by the team (an insult, a phone number), never for a low rating. */
  hidden?: boolean;
  createdAt: string;
  updatedAt: string;
};
export type ReviewsDoc = { v: 1; reviews: Review[] };

const DOC = "reviews";

/** Every review, straight from the store. Throws when it cannot be reached. */
export const readReviews = async () => (await readDoc<ReviewsDoc>(DOC))?.data.reviews ?? [];

/** Read, change, write back only if nobody saved meanwhile; otherwise read again and retry. */
async function changeReviews(change: (reviews: Review[]) => Review[]) {
  for (let attempt = 0; ; attempt++) {
    const current = await readDoc<ReviewsDoc>(DOC);
    try {
      await writeDoc<ReviewsDoc>(DOC, { v: 1, reviews: change(current?.data.reviews ?? []) }, current?.etag ?? null);
      return;
    } catch (err) {
      if (!(err instanceof StoreConflict) || attempt >= 5) throw err;
      await new Promise((r) => setTimeout(r, 100 + Math.random() * 300));
    }
  }
}

/** Adds these reviews, replacing earlier ones with the same id. One the team took off the site stays off. */
export async function saveReviews(incoming: Omit<Review, "createdAt" | "updatedAt" | "hidden">[]) {
  const now = new Date().toISOString();
  const ids = new Set(incoming.map((r) => r.id));
  await changeReviews((before) => [
    ...before.filter((r) => !ids.has(r.id)),
    ...incoming.map((r) => {
      const old = before.find((b) => b.id === r.id);
      return { ...r, ...(old?.hidden ? { hidden: true } : {}), createdAt: old?.createdAt ?? now, updatedAt: now };
    }),
  ]);
}

export const setHidden = (id: string, hidden: boolean) => changeReviews((all) => all.map((r) => (r.id === id ? { ...r, hidden } : r)));
