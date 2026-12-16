import type { Metadata } from "next";
import Script from "next/script";
import { Geist_Mono, Inter } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AnalyticsInit from "@/components/analytics/AnalyticsInit";
import CookieBanner from "@/components/analytics/CookieBanner";
import { CONSENT_COUNTRIES, CONSENT_KEY, GA4_ID } from "@/lib/analytics/config";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "FarePockets";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://farepockets.com";
const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: "Compare flight prices and book with our travel partner.",
  robots: ALLOW_INDEXING ? { index: true, follow: true } : { index: false, follow: false },
  // Google Search Console ownership check (HTML-tag method); the code is public by design.
  verification: { google: "Xr_mf9Sh1qzUAD8Ajl7gB3jQ5iVJT_bX6IPpL97BFHY" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable}`}>
      <body>
        <Header />
        {children}
        <Footer />

        {/* No ad cookies anywhere. Analytics cookies wait for consent in the UK, EEA and Switzerland. */}
        {ALLOW_INDEXING && GA4_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('consent', 'default', {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted'});
                gtag('consent', 'default', {analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_COUNTRIES)}});
                try { var c = localStorage.getItem('${CONSENT_KEY}'); if (c === 'granted' || c === 'denied') gtag('consent', 'update', {analytics_storage: c}); } catch (e) {}
                gtag('js', new Date());
                gtag('config', '${GA4_ID}');`}
            </Script>
            <CookieBanner />
          </>
        )}

        {ALLOW_INDEXING && MIXPANEL_TOKEN && <AnalyticsInit />}
      </body>
    </html>
  );
}
