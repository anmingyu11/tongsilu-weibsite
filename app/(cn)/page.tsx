import type { Metadata } from "next";
import AiFeatures from "@/components/ai-features";
import Categories from "@/components/categories";
import Guides from "@/components/guides";
import Hero from "@/components/hero";
import { IconDefs } from "@/components/icons";
import Partners from "@/components/partners";
import RevealController from "@/components/reveal-controller";
import JsonLd from "@/components/seo/json-ld";
import SiteFooter from "@/components/site-footer";
import SiteNav from "@/components/site-nav";
import Tools from "@/components/tools";
import { pageMetadata } from "@/lib/seo/metadata";
import { organizationSchema, webSiteSchema } from "@/lib/seo/schema";
import { SITES } from "@/lib/seo/site";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  locale: "zh",
  title: "通丝路集团｜用算法甄选全球好物",
  description:
    "通丝路集团以数据与技术连接道地中药材、宠物生活、精品红酒与臻品酒具，用自研算法与工具为每一次选择提供依据。",
  path: SITES.zh.home,
  zhPath: SITES.zh.home,
  enPath: SITES.en.home,
});

export default function Home() {
  return (
    <>
      <IconDefs />
      <SiteNav />
      <main className={styles.main}>
        <Hero />

        <div className={styles.aiPanelWrap}>
          <AiFeatures />
        </div>

        <div className={styles.lightZone}>
          <Categories />
          <Tools />
          <Guides />
        </div>

        <div className={styles.darkZone}>
          <div className={styles.darkStage}>
            <div className={styles.coopBg} aria-hidden="true" />
            <div className={styles.earth} aria-hidden="true" />
            <div className={styles.trailMid} aria-hidden="true" />
            <div className={styles.trailBottom} aria-hidden="true" />
            <div className={styles.shade} aria-hidden="true" />
            <div className={styles.stars} aria-hidden="true" />
            <Partners />
            <SiteFooter />
          </div>
        </div>
      </main>
      <RevealController />
      <JsonLd nodes={[organizationSchema(), webSiteSchema("zh")]} />
    </>
  );
}
