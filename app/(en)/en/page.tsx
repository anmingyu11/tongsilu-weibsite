import type { Metadata } from "next";
import CategoryGrid from "@/components/en/category-grid";
import EnHero from "@/components/en/hero";
import EnRevealController from "@/components/en/reveal-controller";
import EnSiteFooter from "@/components/en/site-footer";
import EnSiteNav from "@/components/en/site-nav";
import JsonLd from "@/components/seo/json-ld";
import Story from "@/components/en/story";
import {
  HowWeWork,
  MobileBrandBand,
  Quality,
  ReadyCta,
  ShipBanner,
  StatsStrip,
  TrustStrip,
  Why,
} from "@/components/en/sections";
import { pageMetadata } from "@/lib/seo/metadata";
import { organizationSchema, webSiteSchema } from "@/lib/seo/schema";
import { SITES } from "@/lib/seo/site";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  locale: "en",
  title: "Global B2B Sourcing Partner",
  description:
    "TONG SILU GROUP connects global buyers with traceable herbal ingredients, pet supplies, hardware, glassware, safety PPE and machine tools — factory-direct, quality traceable, flexible MOQ.",
  path: SITES.en.home,
  zhPath: SITES.zh.home,
  enPath: SITES.en.home,
});

export default function EnHomePage() {
  return (
    <>
      <EnSiteNav />
      <main className={styles.main} id="main">
        <EnHero />
        <CategoryGrid />
        <TrustStrip />
        <MobileBrandBand />
        <ShipBanner />
        <Quality />
        <Why />
        <Story />
        <HowWeWork />
        <StatsStrip />
        <ReadyCta />
      </main>
      <EnSiteFooter />
      <EnRevealController />
      <JsonLd nodes={[organizationSchema(), webSiteSchema("en")]} />
    </>
  );
}
