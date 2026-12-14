import AiCard from "@/components/ai-card";
import { IconArrow } from "@/components/icons";
import { hero } from "@/lib/content";
import styles from "./hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} id="top" aria-label="通丝路集团">
      <div className={styles.stage}>
        <div className={styles.art} aria-hidden="true" />
        <div className={styles.glow} aria-hidden="true" />

        <div className={styles.copy}>
          <p className={styles.eyebrow}>{hero.eyebrow}</p>
          <h1 className={styles.title}>{hero.title}</h1>
          <p className={styles.subtitle}>
            {hero.subtitleLines.map((line) => (
              <span key={line} className={styles.subtitleLine}>
                {line}
              </span>
            ))}
          </p>

          <div className={styles.actions}>
            <a className={`btn btn--outline ${styles.cta}`} href="#ai">
              {hero.cta}
              <IconArrow className="btn__arrow" />
            </a>
            <a className="link-underline" href="#categories">
              {hero.secondary}
            </a>
          </div>
        </div>

        <AiCard />
      </div>
    </section>
  );
}
