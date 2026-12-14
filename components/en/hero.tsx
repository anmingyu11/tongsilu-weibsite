import TrackedLink from "@/components/analytics/tracked-link";
import AssistantCard from "@/components/en/assistant-card";
import { EnIconArrow } from "@/components/en/en-icons";
import { EN_HERO, EN_ROUTES } from "@/lib/en-content";
import styles from "./hero.module.css";

export default function EnHero() {
  return (
    <section className={styles.hero} id="top" aria-labelledby="en-hero-title">
      <div className={styles.stage}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{EN_HERO.eyebrow}</p>
          <h1 className={styles.title} id="en-hero-title">
            <span className={styles.titleDesktop}>
              {EN_HERO.titleLines.map((line, index) => (
                <span
                  key={line}
                  className={`${styles.titleLine} ${index === 2 ? styles.titleLineLast : ""}`}
                >
                  {line}
                </span>
              ))}
            </span>
            <span className={styles.titleMobile}>
              {EN_HERO.titleLinesMobile.map((line) => (
                <span key={line} className={styles.titleLine}>
                  {line}
                </span>
              ))}
            </span>
          </h1>
          <p className={styles.subtitle}>
            <span className={styles.subtitleDesktop}>
              {EN_HERO.subtitleDesktopLines.map((line) => (
                <span key={line} className={styles.subtitleLine}>
                  {line}
                </span>
              ))}
            </span>
            <span className={styles.subtitleMobile}>
              {EN_HERO.subtitleMobileLines.map((line) => (
                <span key={line} className={styles.subtitleLine}>
                  {line}
                </span>
              ))}
            </span>
          </p>

          <div className={styles.actions}>
            <TrackedLink
              className={`en-btn en-btn--gold ${styles.cta}`}
              href={EN_ROUTES.quote}
              site="en"
              category="button"
              action="Request a Quote"
              label="Hero"
            >
              {EN_HERO.primaryCta}
              <EnIconArrow width={19} height={19} />
            </TrackedLink>
            <a className={styles.browse} href="#products">
              {EN_HERO.secondaryCta}
              <EnIconArrow width={17} height={17} />
            </a>
          </div>
        </div>

        <div className={styles.cardSlot}>
          <AssistantCard />
        </div>
      </div>
    </section>
  );
}
