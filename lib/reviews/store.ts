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
  createdAt: string;
  updatedAt: string;
};
export type ReviewsDoc = { v: 1; reviews: Review[] };

const DOC = "reviews";

/** Every review, straight from the store. Throws when it cannot be reached. */
export const readReviews = async () => (await readDoc<ReviewsDoc>(DOC))?.data.reviews ?? [];

/** Adds these reviews, replacing earlier ones with the same id. Retries when someone else saved meanwhile. */
export async function saveReviews(incoming: Omit<Review, "createdAt" | "updatedAt">[]) {
  const now = new Date().toISOString();
  for (let attempt = 0; ; attempt++) {
    const current = await readDoc<ReviewsDoc>(DOC);
    const before = current?.data.reviews ?? [];
    const ids = new Set(incoming.map((r) => r.id));
    const added = incoming.map((r) => ({ ...r, createdAt: before.find((b) => b.id === r.id)?.createdAt ?? now, updatedAt: now }));
    try {
      await writeDoc<ReviewsDoc>(DOC, { v: 1, reviews: [...before.filter((r) => !ids.has(r.id)), ...added] }, current?.etag ?? null);
      return;
    } catch (err) {
      if (!(err instanceof StoreConflict) || attempt >= 5) throw err;
      await new Promise((r) => setTimeout(r, 100 + Math.random() * 300));
    }
  }
}
