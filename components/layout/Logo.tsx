import Link from "next/link";
import styles from "./Logo.module.css";

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "FarePockets";

// The logo is a ready-made image (public/brand), drawn at 3x for sharp screens.
// `inverse` is the white-text version for dark backgrounds such as the footer.
export default function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className={styles.logo} aria-label={`${SITE_NAME} home`}>
      {/* A plain img: the site's image loader only serves the pre-made city photos. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={inverse ? "/brand/farepockets-logo-white.png" : "/brand/farepockets-logo.png"}
        alt={SITE_NAME}
        width={181}
        height={32}
        className={styles.image}
      />
    </Link>
  );
}
