import TrackedLink from "@/components/analytics/tracked-link";
import {
  EN_BRAND_BAND,
  EN_CONTACT,
  EN_HOW,
  EN_HOW_ART,
  EN_QUALITY,
  EN_READY,
  EN_ROUTES,
  EN_SHIP_BANNER,
  EN_SOCIAL_LINKS,
  EN_STATS,
  EN_TRUST_DESKTOP,
  EN_TRUST_MOBILE,
  EN_WHY,
} from "@/lib/en-content";
import {
  EnIconArrow,
  EnIconBox,
  EnIconEnvelope,
} from "@/components/en/en-icons";
import styles from "./sections.module.css";

/* ------------------------------------------------------------------ */
/* Trust strip (desktop 3 items / mobile 4 items)                      */
/* ------------------------------------------------------------------ */

export function TrustStrip() {
  return (
    <section className={styles.trust} aria-label="Why buyers trust TONG SILU GROUP">
      <div className={styles.trustMap} aria-hidden="true" />
      <div className={styles.inner}>
        <ul className={styles.trustDesktop}>
          {EN_TRUST_DESKTOP.map((item) => (
            <li key={item.title} className={styles.trustItem}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.trustIcon}
                src={item.icon}
                alt=""
                width={38}
                height={38}
                loading="lazy"
              />
              <span className={styles.trustLabel}>{item.title}</span>
            </li>
          ))}
        </ul>

        <ul className={styles.trustMobile}>
          {EN_TRUST_MOBILE.map((item) => (
            <li key={item.title} className={styles.mTrustItem}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.mTrustIcon}
                src={item.icon}
                alt=""
                width={32}
                height={32}
                loading="lazy"
              />
              <span className={styles.mTrustTitle}>{item.title}</span>
              <span className={styles.mTrustDesc}>{item.desc}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile-only: brand band with social icons                           */
/* ------------------------------------------------------------------ */

export function MobileBrandBand() {
  return (
    <section className={styles.brandBand} aria-label="TONG SILU GROUP">
      <div className={styles.brandBandMap} aria-hidden="true" />
      <div className={styles.brandBandInner}>
        <div className={styles.brandBandLeft}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.brandBandLogo}
            src="/images/brand/en-nav-logo-mobile.png"
            alt="TONG SILU GROUP"
            width={212}
            height={28}
            loading="lazy"
          />
          <p className={styles.brandBandTagline}>{EN_BRAND_BAND.tagline}</p>
        </div>
        <ul className={styles.socials} aria-label="TONG SILU GROUP social channels">
          {EN_SOCIAL_LINKS.map((item) => (
            <li key={item.label}>
              <span
                className={styles.socialIcon}
                role="img"
                aria-label={item.label}
                title={`${item.label} — link coming soon`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.icon} alt="" width={20} height={20} loading="lazy" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile-only: ship banner                                            */
/* ------------------------------------------------------------------ */

export function ShipBanner() {
  return (
    <section className={styles.ship} aria-label="Global sourcing built on trust">
      <div className={styles.shipText}>
        <h2 className={styles.shipTitle}>
          {EN_SHIP_BANNER.titleLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p className={styles.shipEyebrow}>{EN_SHIP_BANNER.eyebrow}</p>
        <span className={styles.shipRule} aria-hidden="true" />
        <p className={styles.shipBody}>
          {EN_SHIP_BANNER.bodyLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Quality You Can Trace                                               */
/* ------------------------------------------------------------------ */

export function Quality() {
  return (
    <section
      className={styles.quality}
      id="quality"
      aria-labelledby="en-quality-title"
    >
      <div className={styles.inner}>
        <header className={`${styles.secHead} reveal`}>
          <h2 className={styles.secTitle} id="en-quality-title">
            {EN_QUALITY.title}
          </h2>
          <p className={styles.secSub}>{EN_QUALITY.subtitle}</p>
        </header>

        <ol className={styles.qualityGrid}>
          {EN_QUALITY.items.map((item, index) => (
            <li
              key={item.title}
              className={`${styles.qNode} reveal`}
              style={{ "--reveal-delay": `${index * 80}ms` } as React.CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.qBadge}
                src={item.icon}
                alt=""
                width={100}
                height={100}
                loading="lazy"
              />
              <h3 className={styles.qTitle}>{item.title}</h3>
              <p className={styles.qDesc}>{item.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why Partner With Us                                                 */
/* ------------------------------------------------------------------ */

export function Why() {
  return (
    <section
      className={styles.why}
      id="why"
      aria-labelledby="en-why-title"
    >
      <div className={styles.inner}>
        <header className={`${styles.secHead} reveal`}>
          <h2 className={styles.secTitle} id="en-why-title">
            {EN_WHY.title}
          </h2>
          <p className={`${styles.secSub} ${styles.whySubDesktop}`}>
            {EN_WHY.subtitleDesktop}
          </p>
          <p className={`${styles.secSub} ${styles.whySubMobile}`}>
            {EN_WHY.subtitleMobile}
          </p>
        </header>

        <ul className={styles.whyGrid}>
          {EN_WHY.items.map((item, index) => (
            <li
              key={item.title}
              className={`${styles.whyCard} reveal`}
              style={{ "--reveal-delay": `${index * 80}ms` } as React.CSSProperties}
            >
              <span className={styles.whyIconWrap} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={styles.whyIcon}
                  src={item.icon}
                  alt=""
                  width={38}
                  height={38}
                  loading="lazy"
                />
              </span>
              <div className={styles.whyText}>
                <h3 className={styles.whyTitle}>{item.title}</h3>
                <p className={styles.whyDesc}>
                  <span className={styles.whyDescDesktop}>{item.descDesktop}</span>
                  <span className={styles.whyDescMobile}>{item.descMobile}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* How We Work (desktop horizontal / mobile vertical + artwork)        */
/* ------------------------------------------------------------------ */

export function HowWeWork() {
  return (
    <section
      className={styles.how}
      id="process"
      aria-labelledby="en-how-title"
    >
      <div className={styles.inner}>
        <header className={`${styles.secHead} reveal`}>
          <h2 className={styles.secTitle} id="en-how-title">
            {EN_HOW.title}
          </h2>
          <p className={`${styles.secSub} ${styles.howSubDesktop}`}>
            {EN_HOW.subtitleDesktop}
          </p>
          <p className={`${styles.secSub} ${styles.howSubMobile}`}>
            {EN_HOW.subtitleMobile}
          </p>
        </header>

        <ol className={styles.howSteps}>
          {EN_HOW.steps.map((step, index) => (
            <li
              key={step.title}
              className={`${styles.howStep} reveal`}
              style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}
            >
              <div className={styles.howArtWrap}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={styles.howImg}
                  src={step.image}
                  alt=""
                  width={140}
                  height={140}
                  loading="lazy"
                />
              </div>
              <span className={styles.howStepLabel}>
                {index + 1}. {step.title}
              </span>
              {index < EN_HOW.steps.length - 1 ? (
                <EnIconArrow
                  className={styles.howArrow}
                  width={34}
                  height={22}
                />
              ) : null}
            </li>
          ))}
        </ol>
      </div>

      {/* mobile layout — numbered list + artwork */}
      <div className={`${styles.inner} ${styles.howMobile}`}>
        <div className={styles.howMobileBody}>
          <ol className={styles.howMobileList}>
            {EN_HOW.steps.map((step, index) => (
              <li key={step.title} className={styles.howMobileStep}>
                <span className={styles.howNum} aria-hidden="true">
                  {index + 1}
                </span>
                <div className={styles.howMobileText}>
                  <span className={styles.howMobileTitle}>{step.title}</span>
                  <span className={styles.howMobileDesc}>{step.desc}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.howMobileArt}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={EN_HOW_ART.image}
              alt={EN_HOW_ART.scriptAlt}
              width={480}
              height={520}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Dark stats strip                                                    */
/* ------------------------------------------------------------------ */

export function StatsStrip() {
  return (
    <section className={styles.stats} aria-label="TONG SILU GROUP strengths">
      <div className={styles.statsBg} aria-hidden="true" />
      <ul className={styles.statsList}>
        {EN_STATS.map((item) => (
          <li key={item.title} className={styles.stat}>
            <span className={styles.statIconWrap} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.statIcon}
                src={item.icon}
                alt=""
                width={64}
                height={64}
                loading="lazy"
              />
            </span>
            <div className={styles.statText}>
              <h3 className={styles.statTitle}>{item.title}</h3>
              <p className={styles.statDesc}>{item.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ready to Source CTA                                                 */
/* ------------------------------------------------------------------ */

export function ReadyCta() {
  return (
    <section
      className={styles.ready}
      aria-labelledby="en-ready-title"
    >
      <div className={styles.readyBg} aria-hidden="true" />
      <div className={styles.inner}>
        <header className={`${styles.readyHead} reveal`}>
          <h2 className={styles.readyTitle} id="en-ready-title">
            {EN_READY.title}
          </h2>
          <p className={styles.readySub}>{EN_READY.subtitle}</p>
        </header>

        <div className={styles.readyActions}>
          <TrackedLink
            className={`en-btn en-btn--gold ${styles.readyBtn} ${styles.readyBtnGold}`}
            href={EN_ROUTES.quote}
            site="en"
            category="button"
            action="Request a Quote"
            label="Ready CTA"
          >
            <EnIconEnvelope className={styles.readyBtnIcon} width={18} height={18} />
            {EN_READY.quoteCta}
          </TrackedLink>
          <a
            className={`en-btn en-btn--light ${styles.readyBtn} ${styles.readyBtnLight}`}
            href={EN_ROUTES.sample}
          >
            <EnIconBox className={styles.readyBtnIcon} width={18} height={18} />
            {EN_READY.sampleCta}
          </a>
        </div>

        <p className={styles.readyContact}>
          <EnIconEnvelope className={styles.readyMailIcon} width={16} height={16} />
          <a className={styles.readyMail} href={`mailto:${EN_CONTACT.email}`}>
            {EN_CONTACT.emailDisplay}
          </a>
          <span className={styles.readyDot} aria-hidden="true">
            ·
          </span>
          <span>{EN_CONTACT.inquiryLabel}</span>
        </p>
      </div>
    </section>
  );
}
