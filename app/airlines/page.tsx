import Link from "next/link";
import type { Metadata } from "next";
import { Backpack } from "@phosphor-icons/react/ssr";
import { AIRLINES, airlinePath } from "@/lib/airlines";
import PageHeader from "@/components/layout/PageHeader";
import styles from "./page.module.css";

const DESCRIPTION =
  "What the cheapest fare includes on the airlines behind most of the low fares we find: the free bag size, cabin and checked bag options, and how changes work.";

export const metadata: Metadata = {
  title: "Airline bag guides: what cheap fares include",
  description: DESCRIPTION,
  alternates: { canonical: "/airlines" },
};

export default function AirlinesIndex() {
  return (
    <main>
      <PageHeader
        title="Airline baggage guides"
        description={DESCRIPTION}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Airline guides", url: "/airlines" },
        ]}
      />
      <div className="container page">
        <ul className={styles.grid}>
          {AIRLINES.map((airline) => (
            <li key={airline.slug}>
              <Link href={airlinePath(airline)} className={styles.card}>
                <span className={styles.name}>{airline.name}</span>
                <span className={styles.label}>
                  <Backpack size={18} aria-hidden="true" />
                  {airline.bags[0].label}
                </span>
                <span className={styles.value}>{airline.bags[0].value}</span>
                <span className={styles.more}>Bags, changes and name changes</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={styles.note}>
          Each guide summarises the airline&rsquo;s own published policies and links to them, with the date we checked. We are
          not affiliated with any airline, and policies change, so check with the airline before you book or fly.
        </p>
      </div>
    </main>
  );
}
