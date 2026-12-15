import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowSquareOut, Backpack, Suitcase, SuitcaseRolling } from "@phosphor-icons/react/ssr";
import { AIRLINES, airlinePath, getAirline, routesForAirline } from "@/lib/airlines";
import { listActiveRoutes } from "@/lib/routes/data";
import { formatDate } from "@/lib/format";
import { pageTitle } from "@/lib/seo/metadata";
import { articleSchema } from "@/lib/seo/schema";
import { buildSubId, buildWidgetFallback, buildWidgetSrc } from "@/lib/travelpayouts/affiliateLinks";
import Breadcrumbs from "@/components/route-page/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import RouteListItem from "@/components/home/RouteListItem";
import TravelpayoutsWidget from "@/components/search/TravelpayoutsWidget";
import AffiliateDisclosure from "@/components/layout/AffiliateDisclosure";
import guide from "@/app/guides/[slug]/page.module.css";
import styles from "./page.module.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://farepockets.com";
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "FarePockets";
const MAX_ROUTES = 8;
const BAG_ICONS = [Backpack, SuitcaseRolling, Suitcase];

export const dynamicParams = false;

export function generateStaticParams() {
  return AIRLINES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/airlines/[slug]">): Promise<Metadata> {
  const airline = getAirline((await params).slug);
  if (!airline) return {};
  const url = `${SITE_URL}${airlinePath(airline)}`;
  return {
    title: pageTitle(airline.title),
    description: airline.description,
    alternates: { canonical: url },
    openGraph: { title: `${airline.title} | ${SITE_NAME}`, description: airline.description, url, type: "article" },
  };
}

export default async function AirlinePage({ params }: PageProps<"/airlines/[slug]">) {
  const airline = getAirline((await params).slug);
  if (!airline) notFound();

  const path = airlinePath(airline);
  const checked = formatDate(airline.checkedOn);
  const routes = routesForAirline(await listActiveRoutes(), airline);
  const currency = routes[0]?.currency.trim();
  const widgetSubId = buildSubId(`airline_${airline.slug}`);
  const widgetSrc = buildWidgetSrc(widgetSubId, currency);
  const widgetFallback = buildWidgetFallback(widgetSubId);
  const others = AIRLINES.filter((a) => a.slug !== airline.slug);
  const short = airline.name.replace(/ Airlines$/, "");

  return (
    <main>
      <JsonLd
        data={articleSchema({
          title: airline.title,
          description: airline.description,
          url: path,
          imageUrl: null,
          publishedAt: airline.checkedOn,
          updatedAt: airline.checkedOn,
          author: { name: SITE_NAME, type: "Organization" },
        })}
      />
      <div className={`container ${guide.top}`}>
        <Breadcrumbs
          items={[
            { name: "Home", url: "/" },
            { name: "Airline guides", url: "/airlines" },
            { name: airline.name, url: path },
          ]}
        />
      </div>

      <div className={`container ${guide.layout}`}>
        <article className={guide.article}>
          <header>
            <p className={guide.kicker}>Airline guide</p>
            <h1 className={guide.title}>{airline.title}</h1>
            <div className={guide.metaRow}>
              <p className={guide.meta}>
                <span className={guide.author}>by {SITE_NAME}</span>
                {checked && (
                  <span>
                    Checked against {short}&rsquo;s website on <time dateTime={airline.checkedOn}>{checked}</time>
                  </span>
                )}
              </p>
            </div>
          </header>

          <p className={guide.lead}>{airline.summary}</p>

          <section className={styles.section} aria-labelledby="bags">
            <h2 id="bags">What the cheapest fare includes</h2>
            <ul className={styles.bags}>
              {airline.bags.map((bag, i) => {
                const Icon = BAG_ICONS[i] ?? Suitcase;
                return (
                  <li key={bag.label} className={styles.bag}>
                    <span className={styles.icon} aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <span className={styles.label}>{bag.label}</span>
                    <span className={styles.value}>{bag.value}</span>
                    <span className={styles.detail}>{bag.detail}</span>
                  </li>
                );
              })}
            </ul>
            {airline.bagNotes.length > 0 && (
              <ul className={`prose ${styles.list}`}>
                {airline.bagNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
          </section>

          <section className={`prose ${styles.section}`} aria-labelledby="changes">
            <h2 id="changes">Changing or cancelling a flight</h2>
            <ul>
              {airline.flightChanges.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className={`prose ${styles.section}`} aria-labelledby="names">
            <h2 id="names">Changing a passenger name</h2>
            <ul>
              {airline.nameChanges.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>
              Booked through a travel agency rather than with {short} directly? Changes usually go through the agency, which may
              add its own fee.
            </p>
          </section>

          {routes.length > 0 && (
            <section className={styles.section} aria-labelledby="routes">
              <h2 id="routes">Routes where {short} has some of the cheapest fares</h2>
              <p className={styles.intro}>
                Routes we track where {short} sells some of the cheapest fares in recent searches. The price shown is the cheapest
                fare on the route, which may be with another airline.
                {airline.fareNamesNote ? ` ${airline.fareNamesNote}` : ""}
              </p>
              <ul className={styles.routes}>
                {routes.slice(0, MAX_ROUTES).map((route) => (
                  <li key={route.slug}>
                    <RouteListItem route={route} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.sources} aria-labelledby="sources">
            <h2 id="sources">Sources</h2>
            <p>
              Checked on {checked} against {short}&rsquo;s own pages:
            </p>
            <ul>
              {airline.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer nofollow">
                    {source.label}
                    <ArrowSquareOut size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <p className={styles.disclaimer}>
              {SITE_NAME} is an independent flight comparison site, not affiliated with, endorsed or sponsored by {airline.name}.{" "}
              {airline.name} is a trademark of its owner. This page summarises {short}&rsquo;s published policies as we read them on
              the date above, and {short}&rsquo;s own terms are what apply. Policies and fees change, so check {short}&rsquo;s
              website before you book or fly.
            </p>
          </section>

          <nav className={styles.more} aria-label="Other airline guides">
            <h2>Other airline guides</h2>
            <ul>
              {others.map((a) => (
                <li key={a.slug}>
                  <Link href={airlinePath(a)}>{a.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>

        <aside className={guide.sidebar} aria-label="Find flights">
          <div className={guide.sticky}>
            <div className={guide.searchCard}>
              <h2 className={guide.searchTitle}>Search cheap flights</h2>
              <p className={guide.searchText}>Compare airlines and booking sites in one search.</p>
              <TravelpayoutsWidget src={widgetSrc} title="Flight search" fallback={widgetFallback} />
              <AffiliateDisclosure className={guide.note} />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
