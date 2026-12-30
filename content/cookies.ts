/**
 * What each cookie choice does, in one place: the cookie settings' switches
 * (components/analytics/ConsentBanner.tsx) and the help page's privacy section
 * both read these, so what a visitor can turn off and what the page explains
 * always say the same thing. Recipients are named by category (analytics
 * providers, advertising partners), never by brand, at the owner's request.
 */
export const cookiePurposes = {
  necessary: {
    label: "Strictly necessary",
    note: "Keep your bag and remember your cookie preferences, so the site works. We also note the name of the campaign link you arrived from, which contains no personal information. These are always on.",
  },
  analytics: {
    label: "Analytics",
    note: "Help us understand how visitors use the site, such as which pages are viewed, so we can improve it. This information is processed by our analytics providers.",
  },
  marketing: {
    label: "Marketing",
    note: "Let our advertising partners record how you use the shop, such as the scents you view, search for, filter by and add to your bag, your Scent Finder answers and your free sample choice, together with technical details such as your IP address, country and a random ID for your browser. We use this to show you relevant advertising on other websites and social media and to measure its results. This includes linking your order to the advertisement you clicked.",
  },
} as const;
