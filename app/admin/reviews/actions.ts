"use server";

import { updateTag } from "next/cache";
import { currentViewer, sameOriginPost } from "@/lib/dashboard/accounts";
import { REVIEWS_TAG } from "@/lib/reviews/public";
import { setHidden } from "@/lib/reviews/store";

/** Takes a review off the site, or puts it back. Owners and team only. */
export async function toggleReview(fd: FormData) {
  if (!(await sameOriginPost())) return;
  const viewer = await currentViewer();
  if (!viewer || viewer.role === "client") return;
  await setHidden(String(fd.get("id") ?? ""), fd.get("hide") === "1");
  updateTag(REVIEWS_TAG);
}
