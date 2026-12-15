import Link from "next/link";
import Logo from "@/components/layout/Logo";
import MobileMenu, { type MenuDestination } from "@/components/layout/MobileMenu";
import { listActiveRoutes } from "@/lib/routes/data";
import { buildHubs, hubPath } from "@/lib/cities";
import { formatPrice } from "@/lib/format";
import { AIRLINES, airlinePath } from "@/lib/airlines";
import { CaretDown } from "@phosphor-icons/react/ssr";
import styles from "./Header.module.css";

export default async function Header() {
  const routes = await listActiveRoutes();
  const destinations: MenuDestination[] = buildHubs(routes, "to")
    .slice(0, 6)
    .map((hub) => ({
      name: hub.name,
      href: hubPath("to", hub.name),
      price: hub.cheapest ? formatPrice(hub.cheapest.cheapest_price, hub.cheapest.cheapest_currency) : null,
    }));

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Logo />
        <nav className={styles.nav} aria-label="Main">
          <Link href="/destinations" className={styles.link}>
            Destinations
          </Link>
          <Link href="/flights" className={styles.link}>
            Deals
          </Link>
          <Link href="/guides" className={styles.link}>
            Guides
          </Link>
          {/* Opens on hover or keyboard focus; the link itself goes to the full list. */}
          <div className={styles.dropdown}>
            <Link href="/airlines" className={styles.link}>
              Airlines
              <CaretDown size={12} weight="bold" className={styles.caret} aria-hidden="true" />
            </Link>
            <div className={styles.menu}>
              <p className={styles.menuTitle}>Baggage and change guides</p>
              <ul className={styles.menuList}>
                {AIRLINES.map((airline) => (
                  <li key={airline.slug}>
                    <Link href={airlinePath(airline)} className={styles.menuLink}>
                      {airline.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/airlines" className={styles.menuAll}>
                All airline guides
              </Link>
            </div>
          </div>
          <Link href="/search" className={`button ${styles.cta}`}>
            <span className={styles.ctaLong}>Search flights</span>
            <span className={styles.ctaShort}>Search</span>
          </Link>
          <MobileMenu destinations={destinations} />
        </nav>
      </div>
    </header>
  );
}
