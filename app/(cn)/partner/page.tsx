import type { Metadata } from "next";
import ApplyHero from "@/components/apply/apply-hero";
import ApplicationForm from "@/components/apply/application-form";
import ApplySupport from "@/components/apply/apply-support";
import SiteFooter from "@/components/site-footer";
import SiteNav from "@/components/site-nav";
import { getApplyCopy } from "@/lib/apply-options";
import { pageMetadata } from "@/lib/seo/metadata";
import { SITES } from "@/lib/seo/site";
import shared from "@/components/apply/apply.module.css";
import styles from "./partner.module.css";

export const metadata: Metadata = pageMetadata({
  locale: "zh",
  title: "申请成为合作伙伴｜通丝路集团",
  description:
    "诚邀经销商、代理商、礼品团购与跨境渠道，共享通丝路产品与品牌。填写合作申请，我们的渠道团队会尽快与您联系。",
  path: SITES.zh.partner,
  zhPath: SITES.zh.partner,
  enPath: SITES.en.partner,
});

export default function PartnerPage() {
  const copy = getApplyCopy("cn", "partner");

  return (
    <>
      <SiteNav linksBase="/" activeHref={null} />
      <main className={styles.page}>
        <ApplyHero site="cn" copy={copy} />
        <div className={shared.applyZone}>
          <ApplicationForm site="cn" intent="partner" />
          <ApplySupport site="cn" />
        </div>
      </main>
      <div className={styles.footerZone}>
        <div className={styles.footerStars} aria-hidden="true" />
        <SiteFooter linksBase="/" />
      </div>
    </>
  );
}
