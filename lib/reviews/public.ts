import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { storeReady } from "@/lib/dashboard/store";
import { readReviews, type Review } from "./store";

/** Refreshed (updateTag) as soon as a review is sent, taken off or put back. */
export const REVIEWS_TAG = "reviews";

/** What a shopper may see of a review: nothing that points back to the buyer or their code. */
export type PublicReview = Pick<Review, "handle" | "rating" | "text" | "lang"> & { key: string; name: string | null; date: string };
export type Rating = { average: number; count: number };

const publishable = (r: Review) => r.publish !== "no" && !r.test && !r.hidden;

const load = unstable_cache(
  async (): Promise<PublicReview[]> =>
    (await readReviews())
      .filter(publishable)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => ({ key: `${r.createdAt}-${r.handle}`, handle: r.handle, rating: r.rating, text: r.text, lang: r.lang, name: r.publish === "name" ? r.name : null, date: r.createdAt })),
  ["public-reviews-v1"],
  { revalidate: 3600, tags: [REVIEWS_TAG] },
);

/**
 * Every review its writer allowed us to publish, newest first, whatever its
 * rating. A store that cannot be reached costs the page its reviews, never the page.
 */
export const getPublicReviews = cache(async (): Promise<PublicReview[]> => {
  if (!storeReady()) return [];
  try {
    return await load();
  } catch (err) {
    console.error("[reviews] not shown:", err instanceof Error ? err.message : err);
    return [];
  }
});

/** Each reviewed scent's average and count, by handle. */
export const getRatings = cache(async (): Promise<Map<string, Rating>> => {
  const by = new Map<string, number[]>();
  for (const r of await getPublicReviews()) by.set(r.handle, [...(by.get(r.handle) ?? []), r.rating]);
  return new Map([...by].map(([handle, all]) => [handle, { average: all.reduce((a, b) => a + b, 0) / all.length, count: all.length }]));
});
