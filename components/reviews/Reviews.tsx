import Link from "next/link";
import { SectionHead } from "@/components/ui/Primitives";
import type { PublicReview, Rating } from "@/lib/reviews/public";
import { Slider } from "./Slider";
import { reviewCount, Stars } from "./Stars";

const month = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", month: "short", year: "numeric" }).format(new Date(iso));

/** Said wherever reviews are read: who wrote them, and that they were given something for it. */
function HowCollected() {
  return <p className="mt-6 max-w-[64ch] text-[13px] leading-relaxed text-ash">Reviews from verified buyers, who received a discount for their feedback.</p>;
}

function ReviewCard({ review, scent }: { review: PublicReview; scent?: { title: string; handle: string } }) {
  return (
    <figure className="flex h-full flex-col bg-paper p-5 lg:p-6">
      <Stars rating={review.rating} />
      {review.text && (
        <blockquote lang={review.lang} dir="auto" className="mt-4 text-[16px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">
          {review.text}
        </blockquote>
      )}
      <figcaption className="mt-auto pt-5 text-[13px] text-ash">
        <span className="font-medium text-night">
          <bdi>{review.name ?? "Name withheld"}</bdi>
        </span>{" "}
        · Verified buyer · {month(review.date)}
        {scent && (
          <Link href={`/products/${scent.handle}`} className="mt-1 flex min-h-11 items-center self-start">
            <span className="serif text-[20px] text-night hover:text-sea">{scent.title}</span>
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

/** A product page's reviews: its own average, then each one. */
export function ProductReviews({ reviews, rating, index }: { reviews: PublicReview[]; rating: Rating; index: string }) {
  return (
    <section id="reviews" className="section border-t border-dune">
      <div className="wrap">
        <SectionHead index={index} title="What buyers say" sub={`${rating.average.toFixed(1)} out of 5, from ${reviewCount(rating.count)}`} />
        <div className="mt-8 lg:mt-12">
          <Slider label="Reviews from buyers">
            {reviews.map((r) => (
              <ReviewCard key={r.key} review={r} />
            ))}
          </Slider>
        </div>
        <HowCollected />
      </div>
    </section>
  );
}

const HOME_MIN = 3;
const HOME_MAX = 12;

/** The home page's slider: the newest written reviews across the house. Below three there is nothing to slide, so it waits. */
export function HomeReviews({ reviews, titles }: { reviews: PublicReview[]; titles: Map<string, string> }) {
  const shown = reviews.filter((r) => r.text && titles.has(r.handle)).slice(0, HOME_MAX);
  if (shown.length < HOME_MIN) return null;
  return (
    <section className="border-t border-dune py-10 lg:py-24">
      <div className="wrap">
        <h2 className="display-l">What buyers say</h2>
        <div className="mt-6 lg:mt-12">
          <Slider label="Reviews from buyers">
            {shown.map((r) => (
              <ReviewCard key={r.key} review={r} scent={{ title: titles.get(r.handle) ?? "", handle: r.handle }} />
            ))}
          </Slider>
        </div>
        <HowCollected />
      </div>
    </section>
  );
}
