import type { SiteKey } from "@/lib/catalog";
import { PRIVACY_ANCHOR_ID, getApplyCopy } from "@/lib/apply-options";
import { IconShieldLock } from "./apply-icons";
import styles from "./apply.module.css";

/**
 * Static supporting content below the form: the four-step cooperation
 * process and the information-use note (target of the consent link).
 */
export default function ApplySupport({ site }: { site: SiteKey }) {
  const { process, privacy } = getApplyCopy(site);

  return (
    <div className={styles.support} data-site={site}>
      <section
        className={styles.process}
        aria-labelledby={`process-title-${site}`}
      >
        <header className={styles.processHead}>
          <p className={styles.processEyebrow}>
            <span className={styles.processRule} aria-hidden="true" />
            {process.eyebrow}
            <span
              className={`${styles.processRule} ${styles.processRuleRight}`}
              aria-hidden="true"
            />
          </p>
          <h2 className={styles.processTitle} id={`process-title-${site}`}>
            {process.title}
          </h2>
          <p className={styles.processSub}>{process.subtitle}</p>
        </header>

        <ol className={styles.steps}>
          {process.steps.map((step) => (
            <li key={step.no} className={styles.step}>
              <span className={styles.stepNo} aria-hidden="true">
                {step.no}
              </span>
              <div className={styles.stepBody}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        className={styles.privacy}
        id={PRIVACY_ANCHOR_ID}
        aria-labelledby={`privacy-title-${site}`}
      >
        <span className={styles.privacyIcon} aria-hidden="true">
          <IconShieldLock />
        </span>
        <div className={styles.privacyBody}>
          <h2 className={styles.privacyTitle} id={`privacy-title-${site}`}>
            {privacy.title}
          </h2>
          <p className={styles.privacyText}>{privacy.text}</p>
        </div>
        <div className={styles.privacyContact}>
          <span className={styles.privacyContactLabel}>{privacy.contactLabel}</span>
          <a className={styles.privacyEmail} href={`mailto:${privacy.email}`}>
            {privacy.email}
          </a>
        </div>
      </section>
    </div>
  );
}
