import type { ComponentType, ReactNode, SVGProps } from "react";
import type { ApplyBenefitIcon, ApplyCopy } from "@/lib/apply-options";
import type { SiteKey } from "@/lib/catalog";
import {
  ApplyIconRange,
  ApplyIconSupport,
  ApplyIconTeam,
  ApplyIconTrace,
} from "./apply-icons";
import styles from "./apply.module.css";

/** CN home "四大赋能" raster icons (gold, transparent). */
const benefitPng: Partial<
  Record<ApplyBenefitIcon, { src: string; width: number; height: number }>
> = {
  brand: { src: "/images/icons/power-brand.png", width: 54, height: 49 },
  tech: { src: "/images/icons/power-tech.png", width: 56, height: 57 },
  supply: { src: "/images/icons/power-supply.png", width: 50, height: 54 },
  marketing: { src: "/images/icons/power-marketing.png", width: 54, height: 51 },
};

/** EN gold line icons. */
const benefitSvg: Partial<
  Record<ApplyBenefitIcon, ComponentType<SVGProps<SVGSVGElement>>>
> = {
  trace: ApplyIconTrace,
  range: ApplyIconRange,
  support: ApplyIconSupport,
  team: ApplyIconTeam,
};

type ApplyHeroProps = {
  site: SiteKey;
  copy: ApplyCopy;
  /** Optional content rendered above the headline (EN intent switcher). */
  children?: ReactNode;
};

export default function ApplyHero({ site, copy, children }: ApplyHeroProps) {
  return (
    <section
      className={styles.hero}
      data-site={site}
      aria-labelledby={`apply-title-${site}`}
    >
      <div className={styles.heroDecor} aria-hidden="true">
        <div className={styles.heroGlow} />
        <div className={styles.heroGlowWarm} />
        <div className={styles.heroBand} />
        <div className={styles.heroStars} />
        <svg
          className={styles.heroArc}
          viewBox="0 0 900 760"
          fill="none"
          focusable="false"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="applyArcGold"
              x1="140"
              y1="40"
              x2="760"
              y2="700"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#f4dcb4" stopOpacity="0.9" />
              <stop offset="0.5" stopColor="#c89855" stopOpacity="0.55" />
              <stop offset="1" stopColor="#c89855" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="applyArcBlue"
              x1="160"
              y1="0"
              x2="780"
              y2="700"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#8fb0e0" stopOpacity="0.55" />
              <stop offset="1" stopColor="#8fb0e0" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="applyNode" cx="0.5" cy="0.5" r="0.5">
              <stop stopColor="#fff3da" stopOpacity="0.95" />
              <stop offset="1" stopColor="#e3bd82" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="620" cy="360" r="330" stroke="url(#applyArcBlue)" strokeWidth="1.2" />
          <circle cx="620" cy="360" r="420" stroke="url(#applyArcGold)" strokeWidth="1" />
          <circle
            cx="620"
            cy="360"
            r="510"
            stroke="url(#applyArcGold)"
            strokeWidth="1"
            strokeDasharray="1.5 10"
            opacity="0.7"
          />
          <ellipse
            cx="620"
            cy="360"
            rx="560"
            ry="198"
            transform="rotate(-24 620 360)"
            stroke="url(#applyArcGold)"
            strokeWidth="1"
            opacity="0.55"
          />
          <ellipse
            cx="620"
            cy="360"
            rx="560"
            ry="198"
            transform="rotate(28 620 360)"
            stroke="url(#applyArcBlue)"
            strokeWidth="1"
            opacity="0.3"
          />
          {/* Keep the bright nodes / sparkles in the upper-right so they
              never sit behind the headline or the benefit copy. */}
          <circle cx="500" cy="230" r="14" fill="url(#applyNode)" />
          <circle cx="500" cy="230" r="1.6" fill="#fff0d2" />
          <circle cx="620" cy="180" r="11" fill="url(#applyNode)" opacity="0.9" />
          <circle cx="620" cy="180" r="1.3" fill="#fff0d2" />
          <circle cx="700" cy="320" r="9" fill="url(#applyNode)" opacity="0.8" />
          <path
            d="M550 141c1.2 6 2.6 8.2 9 9-6.4.8-7.8 3-9 9-1.2-6-2.6-8.2-9-9 6.4-.8 7.8-3 9-9Z"
            fill="#ffe9c2"
            opacity="0.75"
          />
          <path
            d="M680 231c.9 4.4 2 6 6.6 6.6-4.6.6-5.7 2.2-6.6 6.6-.9-4.4-2-6-6.6-6.6 4.6-.6 5.7-2.2 6.6-6.6Z"
            fill="#ffe9c2"
            opacity="0.55"
          />
          <path
            d="M450 291c.7 3.4 1.5 4.7 5.2 5.2-3.7.5-4.5 1.8-5.2 5.2-.7-3.4-1.5-4.7-5.2-5.2 3.7-.5 4.5-1.8 5.2-5.2Z"
            fill="#ffe9c2"
            opacity="0.45"
          />
        </svg>
      </div>

      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          {children ? <div className={styles.heroTabs}>{children}</div> : null}
          <h1 className={styles.title} id={`apply-title-${site}`}>
            {copy.title}
          </h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>

        <ul className={styles.benefits}>
          {copy.benefits.map((item) => {
            const png = benefitPng[item.icon];
            const SvgIcon = benefitSvg[item.icon];
            return (
              <li key={item.title} className={styles.benefit}>
                <span className={styles.benefitIcon} aria-hidden="true">
                  {png ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={png.src}
                      alt=""
                      width={png.width}
                      height={png.height}
                      className={styles.benefitPng}
                    />
                  ) : SvgIcon ? (
                    <SvgIcon />
                  ) : null}
                </span>
                <div className={styles.benefitText}>
                  <h2 className={styles.benefitTitle}>{item.title}</h2>
                  <p className={styles.benefitDesc}>{item.desc}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
