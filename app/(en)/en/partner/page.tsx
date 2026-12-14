import type { Metadata } from "next";
import EnApplyExperience from "@/components/apply/en-apply-experience";
import EnSiteFooter from "@/components/en/site-footer";
import EnSiteNav from "@/components/en/site-nav";
import {
  getApplyCopy,
  parseCategoryParam,
  parseIntentParam,
  parseMessageParam,
} from "@/lib/apply-options";
import { pageMetadata } from "@/lib/seo/metadata";
import { SITES } from "@/lib/seo/site";
import styles from "./partner.module.css";

type PartnerSearchParams = {
  intent?: string | string[];
  category?: string | string[];
  message?: string | string[];
  q?: string | string[];
  query?: string | string[];
};

type EnPartnerPageProps = {
  searchParams: Promise<PartnerSearchParams>;
};

export async function generateMetadata({
  searchParams,
}: EnPartnerPageProps): Promise<Metadata> {
  const params = await searchParams;
  const intent = parseIntentParam(params.intent);
  const copy = getApplyCopy("en", intent);
  // canonical 固定为不带查询参数的表单页：?intent= 只是同一页面的不同入口
  return pageMetadata({
    locale: "en",
    title: copy.title,
    description: copy.subtitle,
    path: SITES.en.partner,
    zhPath: SITES.zh.partner,
    enPath: SITES.en.partner,
  });
}

export default async function EnPartnerPage({
  searchParams,
}: EnPartnerPageProps) {
  const params = await searchParams;
  const intent = parseIntentParam(params.intent);
  const category = parseCategoryParam("en", params.category);
  const message = parseMessageParam(params.message, params.q, params.query);

  return (
    <>
      <EnSiteNav />
      <main className={styles.page}>
        <EnApplyExperience
          initialIntent={intent}
          initialCategory={category}
          initialMessage={message}
        />
      </main>
      <EnSiteFooter />
    </>
  );
}
