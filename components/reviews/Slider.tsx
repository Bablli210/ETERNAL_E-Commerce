"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

/** A row that swipes on a phone and moves with two arrows on a wide screen. The arrows show only when there is more than fits. */
export function Slider({ label, children }: { label: string; children: ReactNode[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const read = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, []);

  const move = (way: 1 | -1) => {
    const el = row.current;
    const card = el?.firstElementChild;
    // One card at a time; the row's scroll-behavior decides whether it glides.
    if (el && card) el.scrollBy({ left: way * (card.getBoundingClientRect().width + 16) });
  };

  return (
    <div role="region" aria-label={label}>
      <ul ref={row} tabIndex={0} className="review-row -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 lg:mx-0 lg:px-0">
        {children.map((child, i) => (
          <li key={i} className="w-[84%] shrink-0 snap-center sm:w-[46%] lg:w-[calc((100%-32px)/3)] lg:snap-start">
            {child}
          </li>
        ))}
      </ul>
      {!(edge.start && edge.end) && (
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn btn-secondary btn-sm px-3!" onClick={() => move(-1)} disabled={edge.start} aria-label="Previous reviews">
            <Icon name="arrow-left" size={18} />
          </button>
          <button type="button" className="btn btn-secondary btn-sm px-3!" onClick={() => move(1)} disabled={edge.end} aria-label="More reviews">
            <Icon name="arrow-right" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
