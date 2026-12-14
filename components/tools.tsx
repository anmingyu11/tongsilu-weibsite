import { IconArrow } from "@/components/icons";
import { tools } from "@/lib/content";
import styles from "./tools.module.css";

const toolIcons = [
  "/images/icons/tool-pairing.png",
  "/images/icons/tool-match.png",
  "/images/icons/tool-knowledge.png",
];

export default function Tools() {
  return (
    <section className={styles.section} aria-labelledby="tools-title">
      <div className="shell">
        <div className="sec-head reveal">
          <h2 className={`sec-head__title ${styles.title}`} id="tools-title">
            {tools.title}
          </h2>
          <p className={`sec-head__sub ${styles.sub}`}>{tools.subtitle}</p>
        </div>

        <ul className={styles.grid}>
          {tools.items.map((item, index) => (
            <li
              key={item.title}
              className={`${styles.card} reveal`}
              style={{ "--reveal-delay": `${index * 110}ms` } as React.CSSProperties}
            >
              <span className={styles.iconRing} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={toolIcons[index]}
                  alt=""
                  width={81}
                  height={79}
                  style={{ width: 81, height: 79 }}
                />
              </span>
              <h3 className={styles.name}>{item.title}</h3>
              <p className={styles.desc}>{item.desc}</p>
              <a className={styles.arrow} href="#ai" aria-label={`了解${item.title}`}>
                <IconArrow className={styles.arrowIcon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
