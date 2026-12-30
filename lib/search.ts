import type { ScentIndexEntry } from "./catalogue";
import { families, moods, type LineKey } from "@/content/taxonomy";
import { synonyms } from "@/content/search-synonyms";
import { track } from "@/lib/client/analytics";

/** Text as search compares it: lower case, no accents or Arabic vowel marks, one form of each Arabic letter, no leading "ال". */
const norm = (s: string) =>
  s
    .toLowerCase()
    // Splits é into e and its accent, and أ, إ and آ into ا and theirs; the accents then go.
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^a-z0-9\u0621-\u064a]+/g, " ")
    .trim()
    .replace(/(^| )ال(?=[\u0621-\u064a]{3})/g, "$1");

/** The synonyms by their normalised words, with the word count of the longest. */
const MEANS = new Map(synonyms.flatMap((s) => s.typed.map((t) => [norm(t), norm(s.means)] as const)));
const LONGEST = Math.max(...[...MEANS.keys()].map((k) => k.split(" ").length));

/** A query's words, with what shoppers type turned into the catalogue's own words, the longest match first. */
function wordsOf(query: string): string[] {
  const words = norm(query).split(" ").filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < words.length; ) {
    let n = Math.min(LONGEST, words.length - i);
    while (n > 0 && !MEANS.has(words.slice(i, i + n).join(" "))) n--;
    out.push(...(n ? MEANS.get(words.slice(i, i + n).join(" "))!.split(" ") : [words[i]]));
    i += n || 1;
  }
  return [...new Set(out)];
}

/** True when a word of the text starts with the term: "oud" is not in "Cloud". Both already normalised. */
const startsWord = (text: string, term: string) => ` ${text}`.includes(` ${term}`);

/** True when the text holds every word of the query, each at the start of a word (the tales in the search panel). */
export function matchesQuery(text: string, query: string): boolean {
  const words = wordsOf(query);
  const t = norm(text);
  return words.length > 0 && words.every((w) => startsWord(t, w));
}

/** A search for a present rather than a scent: when nothing matches, the answer is the finder. */
export const isGiftSearch = (query: string) => wordsOf(query).includes("gift");
/** What that answer says. */
export const GIFT_ANSWER = "Buying a gift? The scent finder asks who will wear it, then gives you three matches.";

/** Words that join a query ("for", "of the") and name nothing. */
const STOP = new Set(["for", "the", "by", "of", "and", "de", "di", "a", "an", "to"]);

/** Who a query is for: the audience words, and the line names that carry them. */
const AUDIENCE: Record<string, LineKey> = {
  her: "eterna", hers: "eterna", women: "eterna", woman: "eterna", womens: "eterna", ladies: "eterna", female: "eterna", feminine: "eterna", eterna: "eterna",
  him: "eterno", his: "eterno", men: "eterno", man: "eterno", mens: "eterno", male: "eterno", masculine: "eterno", eterno: "eterno",
  unisex: "eternal", both: "eternal", everyone: "eternal", eternal: "eternal",
};

/**
 * Predictive search over the catalogue: names, the original each scent is
 * inspired by, notes, families and moods. The inspired-by name is the
 * dominant intent ("Blue Talisman"), so it scores as high as the name. In a
 * query of several words the short ones ("di" in "Acqua di Gio") are dropped,
 * so they cannot match unrelated names, and joining words ("for") never match.
 * A word matches from its start only, and Arabic or a common misspelling is
 * read as the catalogue's own word first (content/search-synonyms.ts).
 *
 * Audience words ("for her", "men", "unisex", or a line's own name) choose the
 * line: alone they list that line; with other words they keep the matches in
 * that line, or every match when the line has none ("wayne for her").
 */
export function searchIndex(index: ScentIndexEntry[], query: string, limit = 6): { entry: ScentIndexEntry; matchedInspiredBy: boolean }[] {
  if (norm(query).length < 2) return [];
  const words = wordsOf(query);
  const audience = new Set(words.map((w) => AUDIENCE[w]).filter((k): k is LineKey => Boolean(k)));
  const rest = words.filter((w) => !AUDIENCE[w] && !STOP.has(w));
  // A lone joining word ("for", typed on the way to "for him") still searches.
  const base = rest.length || audience.size ? rest : words;
  const terms = base.length > 1 && base.some((t) => t.length >= 3) ? base.filter((t) => t.length >= 3) : base;
  const forAudience = (e: ScentIndexEntry) => Boolean(e.line && audience.has(e.line));

  if (!terms.length) {
    // Only an audience: that line, real sellers and the house's picks first.
    return index
      .filter(forAudience)
      .sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || Number(b.isPick) - Number(a.isPick) || a.title.localeCompare(b.title))
      .slice(0, limit)
      .map((entry) => ({ entry, matchedInspiredBy: false }));
  }

  const scored = index
    .map((entry) => {
      const title = norm(entry.title);
      const inspired = entry.inspiredBy ? norm(entry.inspiredBy) : "";
      const notes = norm(entry.notesShort.join(" "));
      const kinds = norm([...entry.families.map((f) => families[f].label), ...entry.moods.map((m) => moods[m].label), ...entry.tags].join(" "));
      let score = 0;
      let matchedInspiredBy = false;
      for (const t of terms) {
        if (startsWord(title, t)) score += 6;
        if (startsWord(inspired, t)) {
          score += 5;
          matchedInspiredBy = true;
        }
        if (startsWord(notes, t)) score += 2;
        if (startsWord(kinds, t)) score += 1.5;
      }
      if (terms.every((t) => startsWord(title, t) || startsWord(inspired, t))) score += 3;
      return { entry, score, matchedInspiredBy };
    })
    .filter((r) => r.score > 0);
  const inLine = audience.size ? scored.filter((r) => forAudience(r.entry)) : scored;
  return (inLine.length ? inLine : scored)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map(({ entry, matchedInspiredBy }) => ({ entry, matchedInspiredBy }));
}

const reported = new Set<string>();

/**
 * Sends one search event per distinct term per visit, with how many scents
 * matched. The terms that match nothing are the originals visitors look for
 * and the catalogue does not name yet.
 */
export function reportSearch(term: string, results: number) {
  const key = norm(term);
  if (key.length < 2 || reported.has(key)) return;
  reported.add(key);
  track({ name: "search", term: term.trim(), results });
}
