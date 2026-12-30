import type { Rating } from "@/lib/reviews/public";

const STAR = "m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.3 6.4 20.3l1.2-6.3L3 9.6l6.3-.8L12 3Z";

/** Five stars, filled as far as the rating goes. */
export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5 text-gold" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width={size} height={size} viewBox="0 0 24 24" fill={n <= rating ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden="true">
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

export const reviewCount = (n: number) => `${n} ${n === 1 ? "review" : "reviews"}`;

/** A scent's average in one short line, "★ 4.5 (2)", for a card or beside a name. */
export function RatingLine({ rating, className = "" }: { rating: Rating; className?: string }) {
  const average = rating.average.toFixed(1);
  return (
    <span className={`tnum inline-flex items-center gap-1 whitespace-nowrap ${className}`}>
      <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor" className="text-gold" aria-hidden="true">
        <path d={STAR} />
      </svg>
      <span aria-hidden="true">
        <span className="font-medium text-night">{average}</span> ({rating.count})
      </span>
      <span className="sr-only">{`Rated ${average} out of 5, ${reviewCount(rating.count)}`}</span>
    </span>
  );
}
