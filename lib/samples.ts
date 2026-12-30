import type { ScentIndexEntry } from "@/lib/catalogue";

type TitleOf = (handle: string) => string | null;

/** What the order says for the free 5 ml: one name per bottle, "House's choice" where none was picked. */
export const sampleNames = (samples: string[], bottles: number, titleOf: TitleOf) => Array.from({ length: bottles }, (_, i) => (samples[i] && titleOf(samples[i])) || "House’s choice");

/**
 * The free 5 ml beside each bag line, for the checkout's summary: the picks
 * in order, as many as the line has bottles ("Divina, Carbon" on a line of
 * two). A line of bottles with no pick at all reads "Chosen by the house".
 * null on a line that brings no 5 ml, and on every line while `samples` is null.
 */
export function samplesByLine(lines: { kind: string; qty: number }[], samples: string[] | null, titleOf: TitleOf): (string | null)[] {
  let slot = 0;
  return lines.map((l) => {
    if (l.kind !== "bottle" || !samples) return null;
    const picks = samples.slice(slot, slot + l.qty).map((h) => (h ? titleOf(h) : null));
    slot += l.qty;
    if (!picks.some(Boolean)) return "Chosen by the house";
    return Array.from({ length: l.qty }, (_, i) => picks[i] ?? "Chosen by the house").join(", ");
  });
}

/** A choice in the bag's 5 ml list: "Carbon · Dior Sauvage · Bergamot, Sichuan pepper, cedar". */
export const sampleOption = (e: Pick<ScentIndexEntry, "title" | "inspiredBy" | "isOriginal" | "notesShort">) =>
  [e.title, e.inspiredBy ?? (e.isOriginal && "Eternal Original"), e.notesShort.join(", ")].filter(Boolean).join(" · ");
