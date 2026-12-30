import type { Metadata } from "next";
import { getScentIndex } from "@/lib/catalogue";
import { findInvite } from "@/lib/reviews/invites";
import { copy, type Lang } from "./copy";
import { ReviewForm, type ReviewItem } from "./ReviewForm";

/** A buyer's own page, reached from their message: never indexed, and its address (which holds their code) is never passed on. */
export const metadata: Metadata = { title: "Your review", robots: { index: false, follow: false }, referrer: "no-referrer" };

const fromHandle = (h: string) => h.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

/** /review?c=CODE, in Arabic; add &l=en for English. The code decides which scents it asks about. */
export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ c?: string | string[]; l?: string | string[] }> }) {
  const { c, l } = await searchParams;
  const lang: Lang = l === "en" ? "en" : "ar";
  const invite = await findInvite(c);
  const t = copy[lang];

  let items: ReviewItem[] = [];
  if (invite) {
    const index = await getScentIndex();
    // A scent that has since left the shop can still be reviewed by whoever bought it.
    items = invite.handles.map((handle) => {
      const e = index.find((x) => x.handle === handle);
      return { handle, title: e?.title ?? fromHandle(handle), image: e?.image ?? null, world: e?.world ?? null };
    });
  }

  return (
    <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`review wrap max-w-[640px]! py-8 lg:py-16`}>
      {invite && typeof c === "string" ? (
        <ReviewForm code={c} lang={lang} items={items} />
      ) : (
        <div className="py-10">
          <h1 className="display-l">{t.badTitle}</h1>
          <p className="body-l mt-5 text-ash">{t.badText}</p>
        </div>
      )}
    </div>
  );
}
