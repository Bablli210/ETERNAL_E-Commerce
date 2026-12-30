/**
 * Facts about the house. A value still in [square brackets] is a fact to
 * confirm: lib/facts.ts treats it as missing, so the element that needs it
 * renders nothing on the site, and /launch-checklist lists it. Replace the
 * whole string (brackets included) with the confirmed wording to switch it on.
 */
/** The tagline as the home hero sets it, on three lines. */
const taglineLines = ["Some things are", "never meant", "to fade."];

export const site = {
  name: "eternal",
  tagline: taglineLines.join(" "),
  taglineLines,
  /**
   * The meta and link-preview description on every page, so it states nothing still waiting for the owner.
   * It says what people search for ("Egyptian perfume", "Cairo", "inspired by") in the house's own words.
   */
  description: "eternal is an Egyptian perfume house from Cairo: eau de parfum for her, for him and unisex, inspired by the fragrances you love. Cash on delivery across Egypt.",
  /** The home page's search title after the name: what the house is, in the words people search with. */
  searchTitle: "Egyptian perfume brand · Eau de parfum from Cairo",
  /**
   * The address in canonical links, the sitemap and link previews. Set
   * NEXT_PUBLIC_SITE_URL once the custom domain is live; until then each
   * Vercel project uses its own production address, so neither points at the other.
   * An empty value counts as unset (a blank field in Vercel would otherwise break every page).
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://eternal-storefront.vercel.app"),
  currency: "EGP",
  locale: "en-EG",

  /**
   * One confirmed offer for the bar above the header, matched to the running ads.
   * It names the delivery charge too, so checkout never shows a cost the site kept quiet about.
   */
  announcement: "Delivery EGP 100 · free over EGP 2,190",
  /**
   * The free 5 ml that ships with each bottle, so the customer tries another
   * scent. Shown in the hero, on a bottle's buy box and in the bag (one per
   * bottle in it).
   */
  freeSamples: "A free 5 ml with every bottle",
  /** How the 5 ml sample price comes back. Shown once 5 ml variants and credit codes exist. */
  sampleCredit: "[Its price comes off your 55 ml within 60 days]",

  /**
   * Delivery on bottles: true = included on every bottle, false = charged at
   * checkout below the free-delivery threshold, null = not decided (nothing
   * is said about delivery cost).
   */
  deliveryIncluded: false as boolean | null,
  /**
   * Free delivery from this bag subtotal, in EGP. It must match the free rate
   * in Shopify (the automatic discount "Free delivery over EGP …", minimum
   * subtotal 2,190; the announcement above says the same). null hides the bag
   * meter and every free-delivery line.
   */
  freeShippingThreshold: 2190 as number | null,
  /**
   * Delivery below the free-delivery threshold, in EGP, the same to every governorate. It must match
   * every rate in Shopify (Settings > Shipping and delivery > General profile, one per zone). The bag
   * adds it to the total and the Checkout button shows that total, so it must be what checkout charges.
   * null when rates differ by place: then no figure is named and checkout shows the cost.
   */
  deliveryFee: 100 as number | null,
  /**
   * Couriers deliver Sunday to Thursday; Friday and Saturday are off. Said as the Shopify zones say it
   * (Settings > Shipping and delivery): "Cairo & Alex" (Cairo, Giza, 6th of October, Helwan, Alexandria)
   * and "Beheira" 1–2 business days, every other zone 3–5, which checkout shows under "Delivery".
   */
  deliveryTime: "1–2 working days in Cairo, Giza, Alexandria & Beheira, 3–5 elsewhere, Sunday to Thursday",
  /**
   * The same promise in figures, for the dashboard's on-time measure (working days after the order day).
   * The fast governorates are Shopify's names in the 1–2 day zones: change them with the zones and deliveryTime.
   */
  deliveryPromise: { fastDays: 2, otherDays: 5, fastGovernorates: ["Cairo", "Giza", "6th of October", "Helwan", "Alexandria", "Beheira"] },
  /*
   * Returns, as the refund policy on Shopify states them (Settings > Policies): change the two together. Free
   * within 14 days of delivery; an opened bottle too, with 50 of its 55 ml or more left and its original box, one
   * per customer. The mystery box only while it is sealed.
   */
  /** Under a scent's Add button, with returnsDetail after a dot. */
  returnsPolicy: "Free returns, even if opened",
  returnsDetail: "within 14 days · 50 ml or more left",
  /** The same row on the mystery box's page. */
  returnsBox: "Free returns on sealed boxes",
  returnsBoxDetail: "within 14 days of delivery",
  /** In the home page's marquee. */
  returnsStrip: "Try it. Free returns within 14 days",
  /** The terms in full. Reads after "returns are free" on /help, /about and in the answers. */
  returnsTerms: "within 14 days of delivery, even if you opened the bottle, as long as 50 ml or more is left and you have its original box. One opened bottle per customer.",
  longevityClaim: "[Longevity on skin, from a wear test]",
  /** Where the bottles are made, only if literally true (playbook 4.7). The home page's house section names it. */
  origin: "Made in Egypt",
  firstOrderOffer: "[First-order offer]",
  /** Reads after "Cash on delivery ·" on product pages, and as "… for cash on delivery" elsewhere. */
  codFee: "No extra fee",

  /** e.g. "Order by 2 pm for next-day delivery in Cairo & Giza". Shown under the buy button. */
  deliveryCutoff: "[Delivery cut-off]",
  /** WhatsApp reply hours, e.g. "Every day, 10 am – 10 pm". */
  whatsappHours: "Every day, 10 am to 10 pm",
  /** Company details for the footer: legal name, commercial registration, tax id, address. */
  legalName: "[Legal company name]",
  companyRegistration: "[Commercial registration no.]",
  taxId: "[Tax id]",
  address: "[Registered address, Cairo]",

  /** The year the house began, e.g. "2025". /about says "since …" and Google's brand data gets foundingDate once confirmed. */
  founded: "[Year the house was founded]",
  /** /about's founder section: two or three sentences in the founder's own voice, signed with their name, beside public/images/house-founder (which must be the founder). Shown only once both are real. */
  founderNote: "[Two or three sentences in the founder’s voice]",
  founderName: "[Founder’s name]",

  /** The address that answers shoppers' questions, e.g. "hello@eternal.example". /help offers it under "Talk to us" once confirmed. */
  contactEmail: "[Contact email]",
  /** International format without +, e.g. "201001234567". null hides WhatsApp buttons. */
  whatsapp: "201116766614" as string | null,
  instagram: "https://www.instagram.com/myeternal.eg/",
  tiktok: "https://tiktok.com/",

  /**
   * Only methods that are live at checkout; bracketed ones stay hidden.
   * InstaPay is a manual payment method in Shopify, whose instructions give
   * the transfer details on the order confirmation.
   */
  paymentMethods: ["Cash on delivery", "InstaPay"],
  /** The InstaPay address buyers transfer to. They then send the screenshot on WhatsApp, and the order ships once it is checked. */
  instapayAddress: "my.eternal@instapay",

  scentCount: 43,
  sampleSizeMl: 5,
  bottleSizeMl: 55,
} as const;

export const nav = [
  { label: "Shop", href: "/shop" },
  { label: "Eternal Originals", href: "/shop/originals" },
  { label: "Find your scent", href: "/finder" },
  { label: "Tales", href: "/tales" },
] as const;

/** The line names differ by one letter, so each one travels with its audience; `line` draws the name as its logotype after the label. */
export const footerColumns = [
  {
    title: "Shop",
    links: [
      { label: "For her", line: "eterna", href: "/shop/her" },
      { label: "For him", line: "eterno", href: "/shop/him" },
      { label: "Unisex", line: "eternal", href: "/shop/unisex" },
      { label: "Eternal Originals", href: "/shop/originals" },
      { label: "Mystery box", href: "/products/mystery-box" },
      { label: "Find your scent", href: "/finder" },
      { label: "Where to start", href: "/shop/bestsellers" },
      { label: "New", href: "/shop/new" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping & delivery", href: "/help#delivery" },
      { label: "Returns", href: "/help#returns" },
      { label: "Track my order", href: "/help#track" },
      { label: "FAQ", href: "/help" },
    ],
  },
  {
    title: "The house",
    links: [
      { label: "About eternal", href: "/about" },
      { label: "Tales", href: "/tales" },
    ],
  },
] as const;
