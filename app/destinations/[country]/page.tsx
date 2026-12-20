import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { listActiveRoutes } from "@/lib/routes/data";
import { hubPath } from "@/lib/cities";
import { getCityImage } from "@/lib/cityImages";
import { formatPrice, formatShortDate, listNames } from "@/lib/format";
import { faresByMarket, fitDescription, fitTitle, pageTitle, placeOgImages } from "@/lib/seo/metadata";
import { buildCountries, buildMarkets, countryHref, countryPath, findCountry, type CountryGroup } from "@/lib/regions";
import { buildSubId, buildWidgetFallback, buildWidgetSrc } from "@/lib/travelpayouts/affiliateLinks";
import PhotoHero from "@/components/layout/PhotoHero";
import HubFareCard from "@/components/hubs/HubFareCard";
import RouteCard from "@/components/routes/RouteCard";
import RouteFAQ from "@/components/route-page/RouteFAQ";
import TravelpayoutsWidget from "@/components/search/TravelpayoutsWidget";
import AffiliateDisclosure from "@/components/layout/AffiliateDisclosure";
import SectionHeader from "@/components/home/SectionHeader";
import GuideGrid from "@/components/guides/GuideGrid";
import { listGuides } from "@/lib/content/guides";
import { routeFacts } from "@/lib/routeFacts";
import styles from "./page.module.css";


const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://farepockets.com";
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "FarePockets";

// Only the pages built from our data exist; any other URL gets the prebuilt 404
// instead of a render attempt, so junk URLs cost no Worker CPU.
export const dynamicParams = false;

export async function generateStaticParams() {
  return buildCountries(await listActiveRoutes())
    .filter((g) => g.hasPage)
    .map((g) => ({ country: g.info.slug }));
}

// "the UK" when every route departs from one country, so titles can say where from.
function originLabel(group: CountryGroup): string | null {
  return group.markets.length === 1 ? group.markets[0].name : null;
}

export async function generateMetadata({ params }: PageProps<"/destinations/[country]">): Promise<Metadata> {
  const group = findCountry(await listActiveRoutes(), (await params).country);
  if (!group) return {};
  const name = group.info.name;
  const from = originLabel(group);
  // Cities by how many routes we track (a stable order, unlike price), so the
  // title names the main airports: it also tells Georgia the country from the US state.
  // No prices in titles: they change daily, and the description carries them.
  const cities = [...group.cities].sort((a, b) => b.routes.length - a.routes.length || a.name.localeCompare(b.name)).map((c) => c.name);
  const candidates: string[] = [];
  for (let k = cities.length; k >= 1; k--) {
    const list = cities.slice(0, k).join(", ");
    if (from) candidates.push(`Cheap flights to ${name} from ${from}: ${list}`);
    candidates.push(`Cheap flights to ${name}: ${list}`);
  }
  candidates.push(`Cheap flights to ${name}`);
  const title = fitTitle(candidates);

  const fares = faresByMarket(group.routes);
  const single = fares.length === 1 ? `, recently from ${fares[0].price} one-way` : "";
  const description = fitDescription(
    `Compare cheap flights to ${listNames(cities)}${from ? ` from ${from}` : ""}${single}.`,
    fares.length > 1 && `Recent one-way fares start at ${listNames(fares.map((f) => `${f.price} from ${f.market}`))}.`,
    [`See which city, departure airport and month are cheapest to fly to ${name}.`, "See which city and airport are cheapest."],
    "Fares checked twice a day.",
  );
  const url = `${SITE_URL}${countryPath(group.info)}`;
  return {
    title: pageTitle(title),
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url, images: placeOgImages(group.info.photoCity) },
  };
}

function buildFaq(group: CountryGroup) {
  const items: { question: string; answer: string }[] = [];
  const name = group.info.name;
  // Each market's fares are in its own currency, so quote them separately.
  const fromEach = group.markets
    .filter((m) => m.cheapest)
    .map((m, i) => {
      const r = m.cheapest!;
      const price = formatPrice(r.cheapest_price, r.cheapest_currency);
      const fares = i === 0 ? `one-way fares to ${name} start at` : "they start at";
      return `From ${m.name}, ${fares} ${price} (${r.origin_city} to ${r.destination_city}).`;
    });
  if (fromEach.length > 0) {
    items.push({
      question: `How much are flights to ${name}?`,
      answer: `${fromEach.join(" ")} These are based on recent searches. Prices change often, so confirm the final fare before booking.`,
    });
  }
  const pricedCities = group.cities.filter((c) => c.cheapest);
  if (pricedCities.length > 1) {
    const [first] = pricedCities;
    const others = pricedCities
      .slice(1)
      .map((c) => `${c.name} from ${formatPrice(c.cheapest!.cheapest_price, c.cheapest!.cheapest_currency)}`)
      .join(", ");
    items.push({
      question: `Which city in ${name} is cheapest to fly to?`,
      answer: `Of the cities we track, ${first.name} currently has the lowest fare, from ${formatPrice(first.cheapest!.cheapest_price, first.cheapest!.cheapest_currency)} one-way. For comparison: ${others}.`,
    });
  }
  for (const market of group.markets) {
    if (market.byOrigin.length < 2) continue;
    const [best, ...rest] = market.byOrigin;
    items.push({
      question: `Which ${group.markets.length > 1 ? `airport in ${market.name}` : "airport"} has the cheapest flights to ${name}?`,
      answer: `${best.origin_city} currently has the lowest fare to ${name}, from ${formatPrice(best.cheapest_price, best.cheapest_currency)} to ${best.destination_city}. ${rest
        .map((r) => `${r.origin_city} from ${formatPrice(r.cheapest_price, r.cheapest_currency)}`)
        .join(", ")}.`,
    });
  }
  items.push({
    question: "Do you sell plane tickets?",
    answer: `No. ${SITE_NAME} compares fares and links you to our travel partner Aviasales, where you book directly with an airline or agency. We may earn a commission at no extra cost to you.`,
  });
  return items;
}

export default async function CountryPage({ params }: PageProps<"/destinations/[country]">) {
  const routes = await listActiveRoutes();
  const group = findCountry(routes, (await params).country);
  if (!group) notFound();

  const { info, markets } = group;
  const byMarket = markets.length > 1;
  const title = `Cheap flights to ${info.name}`;
  const cityNames = group.cities.map((c) => c.name);
  const origins = new Set(group.routes.map((r) => r.origin_city));
  // Neighbours in the same region first, then the rest.
  const others = buildCountries(routes)
    .filter((g) => g.info.code !== info.code)
    .sort((a, b) => Number(b.info.region === info.region) - Number(a.info.region === info.region));
  const guides = listGuides().filter((g) => g.countries.includes(info.code));
  const currency = group.routes[0]?.currency.trim();
  const widgetSubId = buildSubId(`country_${info.slug}`);
  const widgetSrc = buildWidgetSrc(widgetSubId, currency);
  const widgetFallback = buildWidgetFallback(widgetSubId);

  return (
    <main>
      <PhotoHero
        image={getCityImage(info.photoCity)}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Destinations", url: "/destinations" },
          { name: info.name, url: countryPath(info) },
        ]}
        kicker={<span>{group.cities.map((c) => c.code).join(" · ")}</span>}
        title={title}
        lead={`Compare the lowest recent one-way fares to ${listNames(cityNames)} from ${origins.size} ${
          origins.size === 1 ? "airport" : "airports"
        } in ${listNames(markets.map((m) => m.name))}, then book with our partner Aviasales.`}
        aside={group.cheapest ? <HubFareCard route={group.cheapest} label="Cheapest right now" /> : undefined}
      />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Where to fly in {info.name}</h2>
            <p>The lowest one-way fare we&apos;ve found to each city, cheapest first.</p>
          </div>
          <ul className={styles.cities}>
            {group.cities.map((city) => {
              const photo = getCityImage(city.name);
              const price = city.cheapest && formatPrice(city.cheapest.cheapest_price, city.cheapest.cheapest_currency);
              return (
                <li key={city.slug}>
                  <Link href={hubPath("to", city.name)} className={styles.city}>
                    <span className={styles.cityPhoto}>
                      {photo && <Image src={photo.src} alt="" fill sizes="96px" placeholder="blur" className={styles.img} />}
                    </span>
                    <span className={styles.cityText}>
                      <span className={styles.cityName}>{city.name}</span>
                      <span className={styles.cityMeta}>
                        {city.code} · {city.routes.length} {city.routes.length === 1 ? "route" : "routes"} from{" "}
                        {listNames(buildMarkets(city.routes).map((m) => m.name))}
                      </span>
                      <span className={styles.cityPrice}>{price ? `From ${price}` : "Checking fares"}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <table className={styles.compare}>
            <caption>
              {info.name} cities compared: lowest one-way fare and direct flights in recent searches
            </caption>
            <thead>
              <tr>
                <th scope="col">City</th>
                <th scope="col">Airport</th>
                <th scope="col">Lowest fare</th>
                <th scope="col">From</th>
                <th scope="col">Direct flights</th>
              </tr>
            </thead>
            <tbody>
              {group.cities.map((city) => {
                const cheapest = city.cheapest;
                const withFacts = city.routes.filter((r) => routeFacts(r));
                const direct = withFacts.filter((r) => routeFacts(r)?.nonstop).length;
                return (
                  <tr key={city.slug}>
                    <th scope="row">
                      <Link href={hubPath("to", city.name)}>{city.name}</Link>
                    </th>
                    <td>{city.code}</td>
                    <td className={styles.comparePrice}>
                      {cheapest ? formatPrice(cheapest.cheapest_price, cheapest.cheapest_currency) : "–"}
                    </td>
                    <td>{cheapest ? cheapest.origin_city : "–"}</td>
                    <td>
                      {withFacts.length === 0
                        ? "–"
                        : direct === 0
                          ? "None found"
                          : withFacts.length === 1
                            ? "Yes"
                            : `On ${direct} of ${withFacts.length} routes`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {(byMarket || markets[0].byOrigin.length > 1) && (
        <section className="section band-surface">
          <div className="container">
            <div className="section-head">
              <h2>Cheapest airport to fly from</h2>
              <p>
                The lowest fare to {info.name} from each departure city we track
                {byMarket ? ", ranked within each country" : ""}.
              </p>
            </div>
            {markets.filter((m) => m.byOrigin.length > 0).map((market) => (
              <div key={market.code} className={styles.market}>
                {byMarket && <h3 className={styles.marketHeading}>From {market.name}</h3>}
                <ol className={styles.origins}>
                  {market.byOrigin.map((route, i) => {
                    const departs = formatShortDate(route.cheapest_depart_date);
                    return (
                      <li key={route.slug}>
                        <Link href={`/flights/${route.slug}`} className={styles.origin}>
                          <span className={styles.rank}>{i + 1}</span>
                          <span className={styles.originText}>
                            <span className={styles.originName}>From {route.origin_city}</span>
                            <span className={styles.originMeta}>
                              to {route.destination_city}
                              {departs ? `, departs ${departs}` : ""}
                            </span>
                          </span>
                          <span className={styles.originPrice}>
                            {formatPrice(route.cheapest_price, route.cheapest_currency)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>All flights to {info.name}</h2>
            <p>Every route we track, with its cheapest one-way fare. Each route page shows the cheapest days to fly.</p>
          </div>
          {markets.map((market) => (
            <div key={market.code} className={styles.market}>
              {byMarket && <h3 className={styles.marketHeading}>From {market.name}</h3>}
              <ul className="card-grid">
                {market.routes.map((route) => (
                  <li key={route.slug}>
                    <RouteCard route={route} photoCity={route.destination_city} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section band-surface">
        <div className="container">
          <div className="section-head">
            <h2>Search flights to {info.name}</h2>
            <p>Pick your dates to compare live fares from airlines and booking sites.</p>
          </div>
          <TravelpayoutsWidget src={widgetSrc} title="Flight search" fallback={widgetFallback} />
          <div className={styles.note}>
            <AffiliateDisclosure />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {guides.length > 0 && (
            <div className={styles.guides}>
              <SectionHeader title={`Guides for ${info.name}`} href="/guides" linkLabel="All guides" />
              <GuideGrid guides={guides} />
            </div>
          )}
          <div className="faq-wrap">
            <RouteFAQ items={buildFaq(group)} />
          </div>
          {others.length > 0 && (
            <nav className={styles.explore} aria-label="More destinations">
              <h2>More destinations</h2>
              <ul>
                {others.map((g) => (
                  <li key={g.info.code}>
                    <Link href={countryHref(g)}>Flights to {g.info.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>
    </main>
  );
}
