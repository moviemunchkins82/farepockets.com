"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CONSENT_COUNTRIES, CONSENT_KEY, OPEN_CONSENT_EVENT } from "@/lib/analytics/config";
import { setAnalyticsConsent } from "@/lib/analytics/ga4";
import styles from "./CookieBanner.module.css";

function storedChoice(): string | null {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

// Cloudflare's trace endpoint reports the visitor's country ("loc=GB"). If it
// can't be reached, assume consent is needed rather than tracking without it.
async function needsConsent(): Promise<boolean> {
  try {
    const res = await fetch("/cdn-cgi/trace", { cache: "no-store" });
    const loc = (await res.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
    return !loc || CONSENT_COUNTRIES.includes(loc);
  } catch {
    return true;
  }
}

// Asks UK, EEA and Swiss visitors before Google Analytics sets cookies. The
// consent defaults themselves are set in app/layout.tsx, before GA loads.
export default function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!storedChoice()) {
      needsConsent().then((needed) => {
        if (!cancelled && needed) setOpen(true);
      });
    }
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => {
      cancelled = true;
      window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
    };
  }, []);

  function choose(granted: boolean) {
    try {
      localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
    } catch {
      // Private browsing can block storage; the choice still applies to this page.
    }
    setAnalyticsConsent(granted);
    setOpen(false);
  }

  if (!open) return null;

  return (
    <section className={styles.banner} role="region" aria-label="Cookie choices">
      <p className={styles.text}>
        We&apos;d like to use Google Analytics cookies to see which pages help people find cheap flights. No advertising
        cookies. <Link href="/privacy">Privacy policy</Link>
      </p>
      <div className={styles.actions}>
        <button type="button" className="button button-secondary" onClick={() => choose(false)}>
          Reject
        </button>
        <button type="button" className="button" onClick={() => choose(true)}>
          Accept
        </button>
      </div>
    </section>
  );
}
