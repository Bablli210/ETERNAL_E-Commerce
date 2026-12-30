"use client";

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { track } from "@/lib/client/analytics";

const noChange = () => () => {};

type Status = "idle" | "sending" | "done" | "invalid" | "error";

/**
 * Stands where a sold-out mystery box's Add button would: one email, one
 * message when the box is back (app/api/restock). It is not the newsletter,
 * and thanks the visitor only once the store has the address.
 */
export function RestockForm({ box }: { box: "him" | "her" }) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  // Off until the script runs: a plain submit before that would put the email in the page's address.
  const ready = useSyncExternalStore(noChange, () => true, () => false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setStatus("sending");
    try {
      const res = await fetch("/api/restock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, box }),
        signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(20_000) : undefined,
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; reason?: string };
      if (res.ok && json.ok) {
        setStatus("done");
        track({ name: "restock_signup", item: `mystery-box-${box}` });
        return;
      }
      setStatus(json.reason === "invalid_email" ? "invalid" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="border border-dune bg-paper p-4">
      <p className="display-m !text-[20px]">Out of stock for now</p>
      {status === "done" ? (
        <p role="status" className="mt-1 text-[14px] leading-snug text-ash">
          Done. We’ll email you when it’s back.
        </p>
      ) : (
        <>
          <p className="mt-1 text-[14px] leading-snug text-ash">Leave your email and we’ll write once, when it’s back.</p>
          <form onSubmit={submit} className="mt-3 flex flex-col gap-2">
            <label htmlFor={id} className="sr-only">
              Email address
            </label>
            <input id={id} type="email" name="email" required autoComplete="email" enterKeyHint="send" placeholder="Email address" aria-invalid={status === "invalid" || undefined} aria-describedby={status === "invalid" || status === "error" ? `${id}-note` : undefined} className="field !text-[16px]" />
            <button type="submit" className="btn w-full" disabled={!ready || status === "sending"}>
              Tell me when it’s back
            </button>
          </form>
          {(status === "invalid" || status === "error") && (
            <p id={`${id}-note`} role="alert" className="mt-2 text-[13px] leading-snug text-gold-text">
              {status === "invalid" ? "That email address doesn’t look right. Please check it and try again." : "We couldn’t save it just now. Please try again in a moment."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
