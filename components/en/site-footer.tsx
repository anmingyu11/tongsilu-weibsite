import TrackedLink from "@/components/analytics/tracked-link";
import { EN_FOOTER } from "@/lib/en-content";
import styles from "./site-footer.module.css";

/**
 * English site footer — shared by /en and /en/partner.
 * Brings its own full-bleed dark background (desktop: logo lockup + inline
 * links; mobile: centred lockup, links and handwritten line above the port
 * artwork). No wrapper / duplicate dark zone is needed by consuming pages.
 */
export default function EnSiteFooter() {
  return (
    <footer className={styles.footer} id="footer" aria-label="Site footer">
      <div className={styles.inner}>
        {/* Desktop: transparent lockup (globe + wordmark + underline + Chinese
            tagline + company name) rendered as one image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.lockup}
          src="/images/brand/en-footer-lockup.png"
          alt="TONG SILU GROUP — 以诚通途 · 利他致远 — Shanghai Tong Silu International Trading Co., Ltd."
          width={482}
          height={127}
          loading="lazy"
        />
        {/* Mobile: separate centred lockup (same text, stacked layout). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.lockupMobile}
          src="/images/brand/en-footer-lockup-mobile.png"
          alt="TONG SILU GROUP — 以诚通途 · 利他致远 — Shanghai Tong Silu International Trading Co., Ltd."
          width={1040}
          height={228}
          loading="lazy"
        />

        <nav className={styles.links} aria-label="Footer">
          {EN_FOOTER.links.map((link) => {
            const tracked =
              link.label === "About Us" || link.label === "Get a Quote";
            const eventName =
              link.label === "Get a Quote" ? "Request a Quote" : link.label;
            return tracked ? (
              <TrackedLink
                key={link.label}
                className={styles.link}
                href={link.href}
                site="en"
                category="button"
                action={eventName}
                label="Footer"
              >
                {link.label}
              </TrackedLink>
            ) : (
              <a key={link.label} className={styles.link} href={link.href}>
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Mobile: handwritten "Good Products / Brighter Business / A More
            Connected World" + globe, delivered as its own image and placed in
            normal flow below the links. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.slogan}
          src="/images/en/m-footer-slogan.png"
          alt=""
          aria-hidden="true"
          width={374}
          height={140}
          loading="lazy"
        />

      </div>
    </footer>
  );
}
