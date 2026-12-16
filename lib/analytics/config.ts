// The GA4 measurement ID is public by design: it appears in every page's HTML.
// NEXT_PUBLIC_GA4_ID can override it (e.g. to send a test build elsewhere).
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "G-V2GSPPR4MR";

// Where analytics cookies need consent first: the UK, the EEA and Switzerland.
// Visitors from these countries see the cookie banner and are not tracked with
// cookies until they accept; everyone else is tracked by default and can opt
// out through "Cookie settings" in the footer.
export const CONSENT_COUNTRIES = [
  "GB", "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT",
  "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "CH",
];

// localStorage key holding the visitor's choice: "granted" or "denied".
export const CONSENT_KEY = "fp_analytics_consent";
// Fired by the footer's "Cookie settings" link to reopen the banner.
export const OPEN_CONSENT_EVENT = "fp:open-consent";
