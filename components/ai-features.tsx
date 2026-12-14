import { aiFeatures } from "@/lib/content";
import styles from "./ai-features.module.css";

const featureIcons = [
  { src: "/images/icons/ai-chat.png", w: 48, h: 41 },
  { src: "/images/icons/ai-match.png", w: 43, h: 39 },
  { src: "/images/icons/ai-grapes.png", w: 38, h: 48 },
  { src: "/images/icons/ai-paw.png", w: 44, h: 39 },
];

export default function AiFeatures() {
  return (
    <section className={styles.panel} id="ai" aria-labelledby="ai-title">
      <div className={styles.inner}>
        <div className="sec-head reveal">
          <div className="sec-head__row">
            <span className="sec-head__rule" aria-hidden="true" />
            <h2 className={`sec-head__title ${styles.title}`} id="ai-title">
              AI 智选助手 · 7×24 为你选对好物
            </h2>
            <span
              className="sec-head__rule sec-head__rule--right"
              aria-hidden="true"
            />
          </div>
        </div>

        <ul className={styles.grid}>
          {aiFeatures.features.map((feature, index) => {
            const icon = featureIcons[index] ?? featureIcons[0];
            return (
              <li
                key={feature.title}
                className={`${styles.item} reveal`}
                style={{ "--reveal-delay": `${120 + index * 90}ms` } as React.CSSProperties}
              >
                <span className={styles.iconWrap} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={icon.src}
                    alt=""
                    width={icon.w}
                    height={icon.h}
                    style={{ width: icon.w, height: icon.h }}
                  />
                </span>
                <h3 className={styles.itemTitle}>{feature.title}</h3>
                <p className={styles.itemDesc}>{feature.desc}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
