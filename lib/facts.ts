import { site } from "@/content/site";
import { formatMoney } from "@/lib/format";

/**
 * The placeholder gate. Facts the owner has not confirmed are written in
 * [square brackets] in content/site.ts; a bracketed or empty value is not a
 * fact, so it renders nothing. Components read facts from here, never the
 * raw strings, and hide the element that needs a fact until it is real.
 * /launch-checklist lists everything still waiting.
 */
const BRACKET = /\[[^\]]*\]/;

export const isConfirmed = (v: unknown): v is string => typeof v === "string" && v.trim() !== "" && !BRACKET.test(v);
export const confirmed = (v: string | null | undefined): string | null => (isConfirmed(v) ? v.trim() : null);

/** Confirmed facts, or null. */
export const facts = {
  announcement: confirmed(site.announcement),
  /** e.g. "1–2 working days in Cairo, Giza, Alexandria & Beheira, 3–5 elsewhere, Sunday to Thursday". */
  deliveryTime: confirmed(site.deliveryTime),
  returnsPolicy: confirmed(site.returnsPolicy),
  returnsDetail: confirmed(site.returnsDetail),
  returnsBox: confirmed(site.returnsBox),
  returnsBoxDetail: confirmed(site.returnsBoxDetail),
  returnsStrip: confirmed(site.returnsStrip),
  returnsTerms: confirmed(site.returnsTerms),
  longevityClaim: confirmed(site.longevityClaim),
  firstOrderOffer: confirmed(site.firstOrderOffer),
  codFee: confirmed(site.codFee),
  /** The fee as a sentence on its own: "No extra fee for cash on delivery". */
  codLine: isConfirmed(site.codFee) ? `${site.codFee.trim()} for cash on delivery` : null,
  freeSamples: confirmed(site.freeSamples),
  sampleCredit: confirmed(site.sampleCredit),
  freeShippingThreshold: site.freeShippingThreshold,
  /** "EGP 2,200", for "Free delivery over EGP 2,200". */
  freeDeliveryOver: site.freeShippingThreshold !== null ? formatMoney({ amount: site.freeShippingThreshold, currencyCode: site.currency }) : null,
  deliveryIncluded: site.deliveryIncluded,
  /** The flat delivery charge, e.g. 100, or null when it differs by place (or is included). */
  deliveryFee: site.deliveryIncluded !== true ? site.deliveryFee : null,
  /** "Delivery EGP 100, free over EGP 2,190": what delivery costs, in one phrase, wherever it is mentioned. */
  deliveryCost:
    site.deliveryIncluded === true
      ? "Delivery included"
      : site.deliveryFee !== null
        ? `Delivery ${formatMoney({ amount: site.deliveryFee, currencyCode: site.currency })}${site.freeShippingThreshold !== null ? `, free over ${formatMoney({ amount: site.freeShippingThreshold, currencyCode: site.currency })}` : ""}`
        : site.freeShippingThreshold !== null
          ? `Free delivery over ${formatMoney({ amount: site.freeShippingThreshold, currencyCode: site.currency })}`
          : null,
  whatsapp: site.whatsapp,
  paymentMethods: site.paymentMethods.filter(isConfirmed),
  instapayAddress: confirmed(site.instapayAddress),
  deliveryCutoff: confirmed(site.deliveryCutoff),
  whatsappHours: confirmed(site.whatsappHours),
  legalName: confirmed(site.legalName),
  companyRegistration: confirmed(site.companyRegistration),
  taxId: confirmed(site.taxId),
  address: confirmed(site.address),
  origin: confirmed(site.origin),
  contactEmail: confirmed(site.contactEmail),
  founded: confirmed(site.founded),
  founderNote: confirmed(site.founderNote),
  founderName: confirmed(site.founderName),
} as const;

export type PendingFact = { key: string; value: string; note: string };

const NOTES: Record<string, string> = {
  announcement: "The one offer in the bar above the header, matched to the ads.",
  deliveryTime: "Delivery days by zone, from the courier.",
  returnsPolicy: "One line for a scent's page, e.g. \"Free returns, even if opened\".",
  returnsDetail: "Its conditions in a few words, e.g. \"within 14 days\" (at least the legal minimum).",
  returnsBox: "The same line for the mystery box.",
  returnsBoxDetail: "The mystery box's conditions in a few words.",
  returnsStrip: "Returns in the home page's marquee.",
  returnsTerms: "The return terms in full, as the refund policy states them.",
  longevityClaim: "From a wear test, e.g. \"7–8 hours on skin\".",
  firstOrderOffer: "Shown in the newsletter band; null hides it.",
  codFee: "The cash-on-delivery fee as it reads after \"Cash on delivery ·\", e.g. \"No extra fee\" or \"EGP 20 fee\".",
  freeSamples: "The free 5 ml that ships with each bottle, e.g. \"A free 5 ml with every bottle\".",
  sampleCredit: "e.g. \"Its price comes off your 55 ml within 60 days\".",
  paymentMethods: "Only the methods that are live at checkout.",
  deliveryCutoff: "The courier's daily cut-off, e.g. \"Order by 2 pm for next-day delivery in Cairo & Giza\".",
  whatsappHours: "When WhatsApp is answered.",
  legalName: "Shown in the footer with the registration number, tax id and address.",
  origin: "Where the bottles are filled, only if literally true (playbook 4.7), e.g. \"Bottled in Cairo\".",
  contactEmail: "The address customers can write to; /help offers it under Talk to us.",
  founded: "The year the house began, e.g. \"2025\"; /about says \"since …\".",
  founderNote: "Two or three sentences in the founder's own voice for /about, shown beside public/images/house-founder.",
  founderName: "The name the founder's note on /about is signed with.",
};

/** Every site fact still in brackets, for /launch-checklist and the build check. */
export function pendingFacts(): PendingFact[] {
  const out: PendingFact[] = [];
  for (const [key, value] of Object.entries(site)) {
    if (typeof value === "string" && BRACKET.test(value)) out.push({ key, value, note: NOTES[key] ?? "" });
    if (Array.isArray(value)) for (const v of value) if (typeof v === "string" && BRACKET.test(v)) out.push({ key, value: v, note: NOTES[key] ?? "" });
  }
  if (site.whatsapp === null) out.push({ key: "whatsapp", value: "null", note: "The WhatsApp number, international format without +. Every WhatsApp button stays hidden until it is set." });
  return out;
}
