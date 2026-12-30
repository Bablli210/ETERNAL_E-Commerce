"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { useEffect, useRef } from "react";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { captureAttribution } from "@/lib/client/attribution";
import { ensureQueues, inApp, pageType, takeInitPageView, track, trackVital } from "@/lib/client/analytics";
import { allowed, useConsent } from "@/lib/client/consent";

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GA4 = process.env.NEXT_PUBLIC_GA4_ID;
/** How long the shop is on screen, over the visit's pages, before the visit counts as engaged. */
const ENGAGED_SECONDS = 45;
const ENGAGED_KEY = "eternal.engaged.v1";
/** Vercel Web Analytics: cookieless page views the team dashboard reads. Set to 1 once Analytics is enabled on the Vercel project. */
const VERCEL = process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "1";

const gaPageView = (pathname: string) =>
  window.gtag?.("event", "page_view", { page_location: window.location.href, page_path: pathname, page_type: pageType(pathname), in_app: inApp() });

/**
 * Loads the Meta Pixel and GA4 libraries when their IDs are set, from the
 * first visit, unless the visitor turned them off in Cookie settings (marketing
 * for the pixels, analytics for GA4 and Vercel Web Analytics). Their
 * command queues, with init and the first PageView, come from ensureQueues,
 * which also loads the TikTok pixel (NEXT_PUBLIC_TIKTOK_PIXEL_ID) itself.
 * Also stores the landing campaign for checkout, reports an engaged visit
 * once, and sends a page view on every client navigation, and once more when a
 * purpose is turned back on. Each library counts a page once.
 */
export function Analytics() {
  // A buyer's review page has their personal code in its address, so it is never reported anywhere.
  return usePathname() === "/review" ? null : <Tracking />;
}

function Tracking() {
  const pathname = usePathname();
  const consent = useConsent();
  const counted = useRef({ ga: "", meta: "", tiktok: "" });
  useReportWebVitals(trackVital);

  const pageView = (path: string) => {
    ensureQueues();
    // The pixel's first PageView comes with its init, whichever call created the queue (a page's own event may have, just before).
    const initPath = takeInitPageView();
    // A page visited while a purpose is off clears its marker, so a later yes on a page seen before still counts it.
    if (counted.current.ga !== path) {
      if (allowed("analytics")) {
        counted.current.ga = path;
        gaPageView(path);
      } else counted.current.ga = "";
    }
    if (counted.current.meta !== path) {
      if (allowed("marketing")) {
        counted.current.meta = path;
        if (initPath !== path) window.fbq?.("track", "PageView");
      } else counted.current.meta = "";
    }
    if (counted.current.tiktok !== path) {
      if (allowed("marketing")) {
        counted.current.tiktok = path;
        if (initPath !== path) window.ttq?.page();
      } else counted.current.tiktok = "";
    }
  };

  useEffect(() => {
    captureAttribution();
    pageView(pathname);
  }, [pathname]);

  // A purpose turned back on while on this page: load its libraries and count this page for it.
  const analytics = consent !== "pending" && Boolean(consent?.analytics);
  const marketing = consent !== "pending" && Boolean(consent?.marketing);
  const before = useRef<{ analytics: boolean; marketing: boolean } | null>(null);
  useEffect(() => {
    if (consent === "pending") return;
    const was = before.current;
    before.current = { analytics, marketing };
    if (!was) return;
    if ((analytics && !was.analytics) || (marketing && !was.marketing)) pageView(window.location.pathname);
  }, [consent, analytics, marketing]);

  useEffect(() => {
    const STEP = 5;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      try {
        const seconds = Number(window.sessionStorage.getItem(ENGAGED_KEY) ?? 0) + STEP;
        // Kept past the mark, so the visit is reported once.
        if (seconds > ENGAGED_SECONDS) return window.clearInterval(timer);
        window.sessionStorage.setItem(ENGAGED_KEY, String(seconds));
        if (seconds === ENGAGED_SECONDS) track({ name: "engaged_visit", seconds });
      } catch {
        /* blocked storage: engaged visits are simply not reported */
        window.clearInterval(timer);
      }
    }, STEP * 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      {PIXEL && marketing && <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />}
      {GA4 && analytics && <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4}`} strategy="afterInteractive" />}
      {VERCEL && analytics && <VercelAnalytics />}
    </>
  );
}
