import TrackedLink from "@/components/analytics/tracked-link";
import { categories } from "@/lib/content";
import styles from "./categories.module.css";

export default function Categories() {
  return (
    <section className={styles.section} id="categories" aria-labelledby="cat-title">
      <div className="shell">
        <div className={`sec-head reveal`}>
          <div className={styles.headRow}>
            <span className={`${styles.rule} ${styles.ruleLeft}`} aria-hidden="true" />
            <span className="gold-diamond" aria-hidden="true" />
            <h2 className={styles.title} id="cat-title">
              四大品类 <span className={styles.titleGap}>品质矩阵</span>
            </h2>
            <span className="gold-diamond" aria-hidden="true" />
            <span className={`${styles.rule} ${styles.ruleRight}`} aria-hidden="true" />
          </div>
          <p className={styles.sub}>{categories.subtitle}</p>
        </div>

        <ul className={styles.grid}>
          {categories.items.map((item, index) => {
            return (
              <li
                key={item.name}
                className={`${styles.card} reveal`}
                style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}
              >
                <TrackedLink
                  className={styles.cardLink}
                  href="#categories"
                  site="cn"
                  category="product"
                  action={item.name}
                  label="品类区"
                >
                  <div className={styles.media}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className={styles.image}
                      src={item.image}
                      srcSet={`${item.image} 1x, ${item.image.replace(/\.jpg$/, "@2x.jpg")} 2x`}
                      alt={item.name}
                      width={1200}
                      height={720}
                      loading="lazy"
                    />
                  </div>
                  <div className={styles.body}>
                    <h3 className={styles.name}>{item.name}</h3>
                    <p className={styles.desc}>{item.desc}</p>
                  </div>
                </TrackedLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
