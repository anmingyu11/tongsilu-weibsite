import {
  PRODUCT_INDEX_COPY,
  PRODUCT_LINES,
  type Locale,
  type ProductLine,
} from "@/lib/seo/product-lines";
import { SITES, productPath } from "@/lib/seo/site";
import styles from "./product-lines.module.css";

type UiCopy = {
  eyebrow: string;
  home: string;
  products: string;
  listTitle: string;
  listNote: string;
  overview: string;
  dimensions: string;
  specs: string;
  faq: string;
  quote: string;
  back: string;
  ctaTitle: string;
  ctaBody: string;
  readMore: string;
};

const UI: Record<Locale, UiCopy> = {
  zh: {
    eyebrow: "PRODUCT LINES · 通丝路集团",
    home: "首页",
    products: "产品线",
    listTitle: "六条产品线一览",
    listNote: "点击任一产品线，查看公开信息与常见问题。",
    overview: "产品线概述",
    dimensions: "信息维度",
    specs: "规格与供货",
    faq: "常见问题",
    quote: "提交询价",
    back: "返回产品线",
    ctaTitle: "需要报价或样品？",
    ctaBody:
      "在申请页提交需求，说明品类、规格、数量与目标市场，我们会按实际需求回复。",
    readMore: "查看产品线",
  },
  en: {
    eyebrow: "PRODUCT LINES · TONG SILU GROUP",
    home: "Home",
    products: "Product Lines",
    listTitle: "Six product lines at a glance",
    listNote: "Open any product line for published information and FAQs.",
    overview: "Overview",
    dimensions: "What we publish",
    specs: "Specification and supply",
    faq: "Frequently asked questions",
    quote: "Request a quote",
    back: "Back to product lines",
    ctaTitle: "Need a quote or a sample?",
    ctaBody:
      "Submit your requirement on the application page with category, specification, quantity and target market, and we reply against it.",
    readMore: "View product line",
  },
};

function rootClass(locale: Locale) {
  return locale === "en" ? `${styles.root} ${styles.rootEn}` : styles.root;
}

/** 产品线索引页主体（不含导航与页脚，由页面负责） */
export function ProductLinesIndex({ locale }: { locale: Locale }) {
  const ui = UI[locale];
  const copy = PRODUCT_INDEX_COPY[locale];

  return (
    <div className={rootClass(locale)}>
      <section className={styles.hero}>
        <div className={styles.shell}>
          <nav className={styles.crumbs} aria-label={locale === "zh" ? "面包屑" : "Breadcrumb"}>
            <ol>
              <li>
                <a href={SITES[locale].home}>{ui.home}</a>
              </li>
              <li aria-current="page">{ui.products}</li>
            </ol>
          </nav>
          <p className={styles.eyebrow}>{ui.eyebrow}</p>
          <h1 className={styles.h1}>{copy.title}</h1>
          <p className={styles.lead}>{copy.subtitle}</p>
          <p className={styles.intro}>{copy.intro}</p>
          <p className={styles.notice}>{copy.notice}</p>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="product-lines-title">
        <div className={styles.shell}>
          <h2 className={styles.h2} id="product-lines-title">
            {ui.listTitle}
          </h2>
          <p className={styles.sectionNote}>{ui.listNote}</p>
          <ul className={styles.grid}>
            {PRODUCT_LINES.map((item, index) => {
              const text = item[locale];
              return (
                <li key={item.slug} className={styles.card}>
                  <span className={styles.cardNo} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className={styles.cardTitle}>
                    <a href={productPath(locale, item.slug)}>{text.name}</a>
                  </h3>
                  <p className={styles.cardTagline}>{text.tagline}</p>
                  <p className={styles.cardSummary}>{text.summary}</p>
                  <a className={styles.cardLink} href={productPath(locale, item.slug)}>
                    {ui.readMore}
                    <span aria-hidden="true"> →</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

/** 产品线详情页主体 */
export function ProductLineDetail({
  locale,
  line,
}: {
  locale: Locale;
  line: ProductLine;
}) {
  const ui = UI[locale];
  const copy = line[locale];

  return (
    <div className={rootClass(locale)}>
      <section className={styles.hero}>
        <div className={styles.shell}>
          <nav className={styles.crumbs} aria-label={locale === "zh" ? "面包屑" : "Breadcrumb"}>
            <ol>
              <li>
                <a href={SITES[locale].home}>{ui.home}</a>
              </li>
              <li>
                <a href={SITES[locale].products}>{ui.products}</a>
              </li>
              <li aria-current="page">{copy.name}</li>
            </ol>
          </nav>
          <p className={styles.eyebrow}>{ui.eyebrow}</p>
          <h1 className={styles.h1}>{copy.name}</h1>
          <p className={styles.lead}>{copy.tagline}</p>
          <div className={styles.heroActions}>
            <a className={styles.primaryBtn} href={SITES[locale].quote}>
              {ui.quote}
            </a>
            <a className={styles.ghostBtn} href={SITES[locale].products}>
              {ui.back}
            </a>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="overview-title">
        <div className={styles.shell}>
          <h2 className={styles.h2} id="overview-title">
            {ui.overview}
          </h2>
          {copy.intro.map((paragraph) => (
            <p key={paragraph} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="dimensions-title">
        <div className={styles.shell}>
          <h2 className={styles.h2} id="dimensions-title">
            {ui.dimensions}
          </h2>
          <ul className={styles.dimensionList}>
            {copy.dimensions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="specs-title">
        <div className={styles.shell}>
          <h2 className={styles.h2} id="specs-title">
            {ui.specs}
          </h2>
          <dl className={styles.specList}>
            {copy.specs.map((spec) => (
              <div key={spec.label} className={styles.specRow}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="faq-title">
        <div className={styles.shell}>
          <h2 className={styles.h2} id="faq-title">
            {ui.faq}
          </h2>
          <div className={styles.faqList}>
            {copy.faq.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary className={styles.faqQuestion}>{item.question}</summary>
                <p className={styles.faqAnswer}>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={styles.shell}>
          <h2 className={styles.ctaTitle}>{ui.ctaTitle}</h2>
          <p className={styles.ctaBody}>{ui.ctaBody}</p>
          <a className={styles.primaryBtn} href={SITES[locale].quote}>
            {ui.quote}
          </a>
        </div>
      </section>
    </div>
  );
}
