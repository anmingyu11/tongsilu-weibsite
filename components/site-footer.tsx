import TrackedLink from "@/components/analytics/tracked-link";
import { footer } from "@/lib/content";
import styles from "./site-footer.module.css";

const valueIcons = [
  { src: "/images/icons/foot-globe.png", w: 52, h: 53 },
  { src: "/images/icons/foot-box.png", w: 47, h: 52 },
  { src: "/images/icons/foot-shield.png", w: 45, h: 54 },
  { src: "/images/icons/foot-ai.png", w: 52, h: 51 },
];

export default function SiteFooter({ linksBase = "" }: { linksBase?: string }) {
  return (
    <footer className={styles.footer} id="footer">
      <div className={styles.inner}>
        <ul className={styles.values}>
          {footer.values.map((item, index) => {
            const icon = valueIcons[index] ?? valueIcons[0];
            return (
              <li key={item.title} className={styles.value}>
                <span className={styles.valueIcon} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={icon.src}
                    alt=""
                    width={icon.w}
                    height={icon.h}
                    style={{ width: icon.w, height: icon.h }}
                  />
                </span>
                <div className={styles.valueText}>
                  <h3 className={styles.valueTitle}>{item.title}</h3>
                  <p className={styles.valueDesc}>{item.desc}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className={styles.divider} aria-hidden="true" />

        <div className={styles.brandRow}>
          <div className={styles.brandCol}>
            <div className={styles.brandLockup} aria-label="通丝路 TONG SILU GROUP">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.brandEmblem}
                src="/images/brand/footer-emblem.png"
                alt=""
                width={74}
                height={73}
              />
              <span className={styles.brandText}>
                <span className={styles.brandName}>通丝路</span>
                <span className={styles.brandLatin}>TONG SILU GROUP</span>
              </span>
            </div>
            <p className={styles.slogan}>{footer.slogan}</p>
            <p className={styles.company}>{footer.company}</p>
          </div>

          <nav className={styles.links} aria-label="页脚导航">
            {footer.linkColumns.map((column) => (
              <ul key={column[0].label} className={styles.linkCol}>
                {column.map((link) => {
                  const href = link.href.startsWith("#")
                    ? `${linksBase}${link.href}`
                    : link.href;
                  return (
                    <li key={link.label}>
                      {link.label === "关于我们" ? (
                        <TrackedLink
                          className={styles.link}
                          href={href}
                          site="cn"
                          category="button"
                          action="关于我们"
                          label="页脚"
                        >
                          {link.label}
                        </TrackedLink>
                      ) : (
                        <a className={styles.link} href={href}>
                          {link.label}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
