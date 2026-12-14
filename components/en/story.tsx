import TrackedLink from "@/components/analytics/tracked-link";
import { EnIconArrow } from "@/components/en/en-icons";
import { EN_STORY } from "@/lib/en-content";
import styles from "./story.module.css";

/**
 * Our Story / Our Mission (added to the EN home page).
 *
 * Presentation mirrors the dark, gold-light-trail brand band of the CN site:
 * deep navy starfield + champagne light trails, a glass mission card and a
 * four-column icon / title / description row (the "power" row treatment).
 * Only the visual treatment is reused — all copy is written for the EN B2B
 * audience and focuses on TONG SILU's China-rooted experience, strict quality
 * control and long-term, broad trade with overseas buyers.
 */
export default function Story() {
  return (
    <section className={styles.story} id="about" aria-labelledby="en-story-title">
      <div className={styles.bg} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.head}>
          <div className={`${styles.copy} reveal`}>
            <p className={styles.eyebrow}>{EN_STORY.eyebrow}</p>
            <h2 className={styles.title} id="en-story-title">
              {EN_STORY.titleLines.map((line, index) => (
                <span
                  key={line}
                  className={`${styles.titleLine} ${
                    index === EN_STORY.titleLines.length - 1 ? styles.titleGold : ""
                  }`}
                >
                  {line}
                </span>
              ))}
            </h2>
            <p className={styles.lead}>{EN_STORY.lead}</p>
            <div className={styles.actions}>
              <TrackedLink
                className={`en-btn en-btn--gold ${styles.primary}`}
                href={EN_STORY.primaryHref}
                site="en"
                category="button"
                action="Partnership Application"
                label="Our Story"
              >
                {EN_STORY.primaryCta}
                <EnIconArrow width={18} height={18} />
              </TrackedLink>
              <a className={styles.secondary} href={EN_STORY.secondaryHref}>
                {EN_STORY.secondaryCta}
                <EnIconArrow width={16} height={16} />
              </a>
            </div>
          </div>

          <aside
            className={`${styles.mission} reveal`}
            aria-labelledby="en-mission-tagline"
            style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
          >
            <p className={styles.missionEyebrow}>{EN_STORY.missionEyebrow}</p>
            <img
              className={styles.slogan}
              src="/images/en/story-mission-slogan.png"
              alt={EN_STORY.missionSlogan}
              width={434}
              height={51}
              loading="lazy"
            />
            <h3 className={styles.missionTagline} id="en-mission-tagline">
              {EN_STORY.missionTaglineLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h3>
            <p className={styles.missionDesc}>{EN_STORY.missionDesc}</p>
            <span className={styles.missionRule} aria-hidden="true" />
            <p className={styles.missionFoot}>{EN_STORY.missionFoot}</p>
          </aside>
        </div>

        <div className={`${styles.pillarsWrap} reveal`} style={{ "--reveal-delay": "60ms" } as React.CSSProperties}>
          <ul className={styles.pillars}>
            {EN_STORY.pillars.map((item, index) => (
              <li
                key={item.title}
                className={`${styles.pillar} reveal`}
                style={{ "--reveal-delay": `${120 + index * 70}ms` } as React.CSSProperties}
              >
                <span className={styles.pillarIcon} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.icon} alt="" width={46} height={46} loading="lazy" />
                </span>
                <div className={styles.pillarText}>
                  <h3 className={styles.pillarTitle}>{item.title}</h3>
                  <p className={styles.pillarDesc}>{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
