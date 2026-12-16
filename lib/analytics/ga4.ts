"use client";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackAffiliateClick(params: { subId: string; routeSlug: string | null; pagePath: string }): void {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "affiliate_click", {
    sub_id: params.subId,
    route_slug: params.routeSlug ?? undefined,
    page_path: params.pagePath,
  });
}

// A search submitted in the Aviasales widget, which opens results on Aviasales.
export function trackWidgetSearch(params: { subId: string | null; pagePath: string }): void {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "widget_search", {
    sub_id: params.subId ?? undefined,
    page_path: params.pagePath,
  });
}

export function setAnalyticsConsent(granted: boolean): void {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
}
