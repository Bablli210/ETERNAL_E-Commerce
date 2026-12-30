"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ProductImage } from "@/components/product/ProductImage";
import { Icon } from "@/components/ui/Icon";
import type { ScentIndexEntry } from "@/lib/catalogue";
import { sendReview } from "./actions";
import { copy, type Lang } from "./copy";

export type ReviewItem = { handle: string; title: string; image: string | null; world: ScentIndexEntry["world"] | null };

export function ReviewForm({ code, lang, items }: { code: string; lang: Lang; items: ReviewItem[] }) {
  const t = copy[lang];
  const [state, action, pending] = useActionState(sendReview, null);
  const [publish, setPublish] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const sent = state !== null && "ok" in state;

  useEffect(() => {
    if (sent) {
      window.scrollTo({ top: 0, behavior: "instant" });
      done.current?.focus({ preventScroll: true });
    }
  }, [sent]);

  // Sent from here rather than the form's action, which would clear everything typed after a mistake.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };

  if (sent)
    return (
      <div className="py-10">
        <h1 ref={done} tabIndex={-1} className="display-l outline-none">
          {t.thanks}
        </h1>
        <p className="body-l mt-5 text-ash">{t.after}</p>
        {"trial" in state && <p className="mt-5 border border-gold-text bg-paper px-4 py-3 text-[15px]">{t.trial}</p>}
        <Link href="/shop" className="btn mt-8">
          {t.shop}
        </Link>
      </div>
    );

  return (
    <form action={action} onSubmit={submit}>
      <h1 className="display-l">{t.title}</h1>
      <p className="body-l mt-4 text-ash">{t.intro}</p>
      {items.length > 1 && <p className="mt-2 text-[15px] text-ash">{t.many}</p>}
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="lang" value={lang} />

      <div className="mt-8 grid gap-5">
        {items.map((item) => (
          <ScentFields key={item.handle} item={item} lang={lang} />
        ))}
      </div>

      <fieldset className="mt-10">
        <legend className="text-[17px] font-semibold">{t.publish}</legend>
        <div className="mt-3 grid gap-2">
          {(
            [
              ["name", t.yesName],
              ["anonymous", t.yesAnon],
              ["no", t.no],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex min-h-[52px] cursor-pointer items-center gap-3 border border-dune bg-paper px-4 has-checked:border-night">
              <input type="radio" name="publish" value={value} required checked={publish === value} onChange={() => setPublish(value)} className="h-5 w-5 shrink-0 accent-night" />
              {label}
            </label>
          ))}
        </div>
        {publish === "name" && (
          <label className="mt-4 block">
            <span className="mb-2 block text-[14px] font-medium">{t.name}</span>
            <input name="name" required maxLength={40} autoComplete="given-name" className="field" />
          </label>
        )}
        <p className="mt-3 text-[13px] leading-relaxed text-ash">{t.note}</p>
      </fieldset>

      {state && "error" in state && (
        <p role="alert" className="mt-6 border border-gold-text bg-paper px-4 py-3 text-[15px]">
          {t.errors[state.error]}
        </p>
      )}
      <button type="submit" className="btn btn-block mt-6 text-[16px]" disabled={pending} aria-busy={pending || undefined}>
        {pending ? t.sending : t.send}
      </button>
    </form>
  );
}

function ScentFields({ item, lang }: { item: ReviewItem; lang: Lang }) {
  const t = copy[lang];
  const [rating, setRating] = useState(0);
  return (
    <fieldset className="min-w-0 bg-paper p-4 sm:p-5">
      <legend className="sr-only">{item.title}</legend>
      <div className="flex items-center gap-4">
        {item.world && <ProductImage src={item.image} alt="" world={item.world} sizes="72px" className="h-[72px] w-[72px] shrink-0" />}
        <p className="display-m" dir="ltr" aria-hidden="true">
          {item.title}
        </p>
      </div>
      <fieldset className="mt-4">
        <legend className="text-[14px] font-medium">{t.rating}</legend>
        <div className="-mx-1.5 mt-1 flex items-center">
          {t.stars.map((word, i) => (
            <label key={word} className="relative flex h-12 w-12 cursor-pointer items-center justify-center has-focus-visible:outline-2 has-focus-visible:outline-gold-text">
              <input type="radio" name={`rating:${item.handle}`} value={i + 1} checked={rating === i + 1} onChange={() => setRating(i + 1)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={`${i + 1}/5 ${word}`} />
              <Icon name="star" size={30} className={i < rating ? "fill-gold text-gold" : "text-stone"} />
            </label>
          ))}
          <span className="ms-2 text-[14px] text-ash" aria-hidden="true">
            {rating ? t.stars[rating - 1] : ""}
          </span>
        </div>
      </fieldset>
      <label className="mt-3 block">
        <span className="mb-2 block text-[14px] font-medium">{t.text}</span>
        <textarea name={`text:${item.handle}`} rows={3} maxLength={1500} placeholder={t.hint} className="field h-auto! resize-y py-3 leading-relaxed" />
      </label>
    </fieldset>
  );
}
