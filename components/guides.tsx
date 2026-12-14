import { guides } from "@/lib/content";
import styles from "./guides.module.css";

export default function Guides() {
  return (
    <section className={styles.section} id="guides" aria-labelledby="guides-title">
      <div className="shell">
        <div className={`sec-head reveal`}>
          <h2 className={`sec-head__title ${styles.title}`} id="guides-title">
            {guides.title}
          </h2>
          <p className={`sec-head__sub ${styles.sub}`}>{guides.subtitle}</p>
        </div>

        <ul className={styles.grid}>
          {guides.items.map((item, index) => (
            <li
              key={item.title}
              className={`${styles.card} reveal`}
              style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}
            >
              <a className={styles.cardLink} href="#guides">
                <div className={styles.media}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className={styles.image}
                    src={item.image}
                    srcSet={`${item.image} 1x, ${item.image.replace(/\.jpg$/, "@2x.jpg")} 2x`}
                    alt={item.title}
                    width={1200}
                    height={720}
                    loading="lazy"
                  />
                </div>
                <div className={styles.body}>
                  <h3 className={styles.name}>{item.title}</h3>
                  <p className={styles.desc}>{item.desc}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
