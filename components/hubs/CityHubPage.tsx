import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { listActiveRoutes } from "@/lib/routes/data";
import { buildHubs, findHub, hubCurrency, hubPath, type CityHub, type HubDirection } from "@/lib/cities";
import { getCityImage } from "@/lib/cityImages";
import { relatedGuides } from "@/lib/content/guides";
import { buildCountries, countryForCode, countryPath } from "@/lib/regions";
import { formatPrice, listNames } from "@/lib/format";
import { DESCRIPTION_ENDING, directCount, faresByMarket, fitDescription, fitTitle, pageTitle, placeOgImages, shortList } from "@/lib/seo/metadata";
import { buildSubId, buildWidgetFallback, buildWidgetSrc } from "@/lib/travelpayouts/affiliateLinks";
import PhotoHero from "@/components/layout/PhotoHero";
import GuideGrid from "@/components/guides/GuideGrid";
import HubFareCard from "@/components/hubs/HubFareCard";
import RouteCard from "@/components/routes/RouteCard";
import RouteFAQ from "@/components/route-page/RouteFAQ";
import TravelpayoutsWidget from "@/components/search/TravelpayoutsWidget";
import AffiliateDisclosure from "@/components/layout/AffiliateDisclosure";
import styles from "./CityHubPage.module.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://farepockets.com";
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "FarePockets";

const copy = {
  to: {
    title: (city: string) => `Cheap flights to ${city}`,
    gridHeading: (city: string) => `Flights to ${city} from popular cities`,
    other: (r: CityHubRoute) => r.origin_city,
    count: (n: number) => `${n} ${n === 1 ? "city" : "cities"}`,
  },
  from: {
    title: (city: string) => `Cheap flights from ${city}`,
    gridHeading: (city: string) => `Popular destinations from ${city}`,
    other: (r: CityHubRoute) => r.destination_city,
    count: (n: number) => `${n} ${n === 1 ? "destination" : "destinations"}`,
  },
};

type CityHubRoute = CityHub["routes"][number];

function lead(direction: HubDirection, hub: CityHub): string {
  const n = copy[direction].count(hub.routes.length);
  return direction === "to"
    ? `Compare the lowest recent one-way fares to ${hub.name} from ${n}, then book with our partner Aviasales.`
    : `Compare the lowest recent one-way fares from ${hub.name} to ${n}, then book with our partner Aviasales.`;
}

function buildFaq(direction: HubDirection, hub: CityHub) {
  const items: { question: string; answer: string }[] = [];
  const cheapest = hub.cheapest;
  const price = cheapest && formatPrice(cheapest.cheapest_price, cheapest.cheapest_currency);
  const preposition = direction === "to" ? "to" : "from";

  if (cheapest && price) {
    items.push({
      question: `How much are flights ${preposition} ${hub.name}?`,
      answer: `One-way fares ${preposition} ${hub.name} start from ${price} (${cheapest.origin_city} to ${cheapest.destination_city}), based on recent searches. Prices change often, so confirm the final fare before booking.`,
    });
    if (hub.routes.length > 1) {
      items.push({
        question:
          direction === "to"
            ? `Which city has the cheapest flights to ${hub.name}?`
            : `What is the cheapest destination from ${hub.name}?`,
        answer:
          direction === "to"
            ? `Of the cities we track, ${cheapest.origin_city} currently has the lowest recent fare to ${hub.name}, at ${price} one-way.`
            : `Of the destinations we track, ${cheapest.destination_city} currently has the lowest recent fare from ${hub.name}, at ${price} one-way.`,
      });
    }
  }

  items.push({
    question: "Do you sell plane tickets?",
    answer:
      "No. We compare fares and send you to our travel partner Aviasales, where you choose a booking option and pay. Changes, refunds and support are handled by the airline or agency you book with.",
  });
  return items;
}

export async function hubStaticParams(direction: HubDirection) {
  return buildHubs(await listActiveRoutes(), direction).map((hub) => ({ city: hub.slug }));
}

export async function hubMetadata(direction: HubDirection, slug: string): Promise<Metadata> {
  const hub = findHub(await listActiveRoutes(), direction, slug);
  if (!hub) return {};
  // Search titles carry the airport code ("flights to AYT") and, for international
  // trips from a single country, where from ("flights to Antalya from the UK").
  // No prices: they change twice a day, but Google can show a cached title for
  // weeks. Each route card shows its cheapest date, so the title leads with that.
  const fares = faresByMarket(hub.routes);
  const homeMarket = direction === "to" ? hub.routes[0]?.destination_country : hub.routes[0]?.origin_country;
  const fromMarket =
    direction === "to" && fares.length === 1 && hub.routes.every((r) => r.origin_country !== homeMarket)
      ? ` from ${fares[0].market}`
      : "";
  const base = copy[direction].title(hub.name);
  const flights = direction === "to" ? `Flights to ${hub.name}` : `Flights from ${hub.name}`;
  const extra = direction === "to" ? "Routes" : "Destinations";
  // Cities in our destination countries also name the country, so searches
  // like "flights to Armenia" or "Tbilisi, Georgia" match (and Georgia isn't
  // read as the US state).
  const country = direction === "to" ? countryForCode(hub.routes[0]?.destination_country) : undefined;
  const withCountry = country ? copy[direction].title(`${hub.name}, ${country.name}`) : null;
  const withCountryFlights = country ? `${flights}, ${country.name}` : null;
  const title = fitTitle(
    [
      withCountryFlights && `${withCountryFlights}: Cheapest Dates & ${extra}`,
      withCountryFlights && `${withCountryFlights}: Cheapest Dates`,
      `${flights}: Cheapest Dates & ${extra}`,
      `${flights}: Cheapest Dates`,
      withCountry && `${withCountry} (${hub.code})${fromMarket}`,
      `${base} (${hub.code})`,
      base,
    ].filter((t): t is string => !!t),
  );

  const places = shortList(hub.routes.map(copy[direction].other));
  const single = fares.length === 1 ? `, recently from ${fares[0].price} one-way` : "";
  const description = fitDescription(
    country
      ? `Flight deals to ${hub.name}, ${country.name} (${hub.code}) from ${places}${single}.`
      : `${base} (${hub.code}) ${direction === "to" ? "from" : "to"} ${places}${single}.`,
    fares.length > 1 && `Recent one-way fares start at ${listNames(fares.map((f) => `${f.price} from ${f.market}`))}.`,
    directCount(hub.routes),
    DESCRIPTION_ENDING,
  );
  const url = `${SITE_URL}${hubPath(direction, hub.name)}`;
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url, images: placeOgImages(hub.name) },
  };
}

export default async function CityHubPage({ direction, slug }: { direction: HubDirection; slug: string }) {
  const routes = await listActiveRoutes();
  const hub = findHub(routes, direction, slug);
  if (!hub) notFound();

  const reverse = direction === "to" ? "from" : "to";
  const reverseHub = findHub(routes, reverse, hub.slug);
  const otherHubs = buildHubs(routes, direction).filter((h) => h.slug !== hub.slug);
  const title = copy[direction].title(hub.name);
  // Cities in a country with its own page sit under it, as route pages do:
  // Home › Destinations › Turkey › Cheap flights to Istanbul.
  const country =
    direction === "to"
      ? buildCountries(routes).find((g) => g.hasPage && g.info.code === hub.routes[0]?.destination_country.trim())
      : undefined;
  const destinationCountry = direction === "to" ? hub.routes[0]?.destination_country.trim() : undefined;
  const guides = destinationCountry
    ? relatedGuides({ path: hubPath(direction, hub.name), destinationCountry }, 4)
    : [];
  const widgetSubId = buildSubId(`hub_${direction}_${hub.slug}`);
  // "Flights to Yerevan" fills in the destination; "Flights from London" the origin.
  const widgetSrc = buildWidgetSrc(widgetSubId, hubCurrency(hub), { [direction === "to" ? "destination" : "origin"]: hub.code });
  const widgetFallback = buildWidgetFallback(widgetSubId);

  return (
    <main>
      <PhotoHero
        image={getCityImage(hub.name)}
        breadcrumbs={[
          { name: "Home", url: "/" },
          ...(country
            ? [
                { name: "Destinations", url: "/destinations" },
                { name: country.info.name, url: countryPath(country.info) },
              ]
            : []),
          { name: title, url: hubPath(direction, hub.name) },
        ]}
        kicker={<span>{hub.code}</span>}
        title={title}
        lead={lead(direction, hub)}
        aside={hub.cheapest ? <HubFareCard route={hub.cheapest} label="Cheapest right now" /> : undefined}
      />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>{copy[direction].gridHeading(hub.name)}</h2>
            <p>Lowest one-way fares from recent searches, checked twice a day.</p>
          </div>
          <ul className="card-grid">
            {hub.routes.map((route) => (
              <li key={route.slug}>
                <RouteCard route={route} photoCity={direction === "to" ? route.origin_city : route.destination_city} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section band-surface">
        <div className="container">
          <div className="section-head">
            <h2>Search flights {direction === "to" ? "to" : "from"} {hub.name}</h2>
            <p>Pick your dates to compare live fares from airlines and booking sites.</p>
          </div>
          <TravelpayoutsWidget src={widgetSrc} title="Flight search" fallback={widgetFallback} />
          <div style={{ marginTop: 12 }}>
            <AffiliateDisclosure />
          </div>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>Guides for your trip</h2>
            </div>
            <GuideGrid guides={guides} />
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="faq-wrap">
            <RouteFAQ items={buildFaq(direction, hub)} />
          </div>

          <nav className={styles.explore} aria-label="More city pages">
            <h2>Explore more cities</h2>
            <ul>
              {reverseHub && (
                <li>
                  <Link href={hubPath(reverse, hub.name)} className={styles.primaryChip}>
                    Flights {reverse} {hub.name}
                  </Link>
                </li>
              )}
              {otherHubs.map((h) => (
                <li key={h.slug}>
                  <Link href={hubPath(direction, h.name)}>
                    Flights {direction} {h.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </main>
  );
}
