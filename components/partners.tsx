import TrackedLink from "@/components/analytics/tracked-link";
import { IconArrow } from "@/components/icons";
import { partners } from "@/lib/content";
import styles from "./partners.module.css";

const channelIcons = [
  { src: "/images/icons/channel-dealer.png", w: 72, h: 50 },
  { src: "/images/icons/channel-gift.png", w: 55, h: 53 },
  { src: "/images/icons/channel-global.png", w: 75, h: 55 },
];

const powerIcons = [
  { src: "/images/icons/power-brand.png", w: 54, h: 49 },
  { src: "/images/icons/power-tech.png", w: 56, h: 57 },
  { src: "/images/icons/power-supply.png", w: 50, h: 54 },
  { src: "/images/icons/power-marketing.png", w: 54, h: 51 },
];

export default function Partners() {
  return (
    <section
      className={styles.section}
      id="partners"
      aria-labelledby="partners-title"
    >
      <div className="shell">
        <div className="sec-head reveal">
          <h2 className={styles.title} id="partners-title">
            {partners.title}
          </h2>
          <p className={styles.sub}>{partners.subtitle}</p>
        </div>

        <ul className={styles.channels}>
          {partners.channels.map((item, index) => {
            const icon = channelIcons[index] ?? channelIcons[0];
            return (
              <li
                key={item.title}
                className={`${styles.channel} reveal`}
                style={{ "--reveal-delay": `${index * 100}ms` } as React.CSSProperties}
              >
                <span className={styles.channelIcon} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={icon.src}
                    alt=""
                    width={icon.w}
                    height={icon.h}
                    style={{ width: icon.w, height: icon.h }}
                  />
                </span>
                <h3 className={styles.channelTitle}>{item.title}</h3>
                <p className={styles.channelDesc}>{item.desc}</p>
              </li>
            );
          })}
        </ul>

        <div className={`${styles.powersHead} reveal`}>
          <span className={styles.powersRule} aria-hidden="true" />
          <span className={styles.powersDot} aria-hidden="true" />
          <h3 className={styles.powersTitle}>{partners.powersTitle}</h3>
          <span className={styles.powersDot} aria-hidden="true" />
          <span
            className={`${styles.powersRule} ${styles.powersRuleRight}`}
            aria-hidden="true"
          />
        </div>

        <div className={styles.powersWrap}>
          <ul className={styles.powers}>
            {partners.powers.map((item, index) => {
            const icon = powerIcons[index] ?? powerIcons[0];
            return (
              <li
                key={item.title}
                className={`${styles.power} reveal`}
                style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}
              >
                <span className={styles.powerIcon} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={icon.src}
                    alt=""
                    width={icon.w}
                    height={icon.h}
                    style={{ width: icon.w, height: icon.h }}
                  />
                </span>
                  <div className={styles.powerText}>
                    <h4 className={styles.powerTitle}>{item.title}</h4>
                    <p className={styles.powerDesc}>{item.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <span className={`${styles.powerDivider} ${styles.powerDivider1}`} aria-hidden="true" />
          <span className={`${styles.powerDivider} ${styles.powerDivider2}`} aria-hidden="true" />
          <span className={`${styles.powerDivider} ${styles.powerDivider3}`} aria-hidden="true" />
        </div>

        <div className={`${styles.ctaRow} reveal`}>
          <TrackedLink
            className={`btn btn--gold ${styles.cta}`}
            href="/partner"
            site="cn"
            category="button"
            action={partners.cta}
            label="渠道合作区"
          >
            {partners.cta}
            <span className="btn__arrow-badge" aria-hidden="true">
              <IconArrow className={styles.btnArrow} />
            </span>
          </TrackedLink>
          <a className={styles.consult} href="/partner">
            {partners.link}
          </a>
        </div>
      </div>
    </section>
  );
}
