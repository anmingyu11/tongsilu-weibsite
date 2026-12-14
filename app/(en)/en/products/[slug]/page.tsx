import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductLineDetail } from "@/components/products/product-lines";
import EnSiteFooter from "@/components/en/site-footer";
import EnSiteNav from "@/components/en/site-nav";
import JsonLd from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { getProductLine, productLineSlugs } from "@/lib/seo/product-lines";
import {
  breadcrumbSchema,
  faqSchema,
  productLineSchema,
} from "@/lib/seo/schema";
import { SITES, absoluteUrl, productPath } from "@/lib/seo/site";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return productLineSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const line = getProductLine(slug);
  if (!line) return {};

  return pageMetadata({
    locale: "en",
    title: line.en.seo.title,
    description: line.en.seo.description,
    path: productPath("en", slug),
    zhPath: productPath("zh", slug),
    enPath: productPath("en", slug),
  });
}

export default async function EnProductLinePage({ params }: PageProps) {
  const { slug } = await params;
  const line = getProductLine(slug);
  if (!line) notFound();

  const enPath = productPath("en", slug);
  const url = absoluteUrl(enPath);

  return (
    <>
      <EnSiteNav />
      <main>
        <ProductLineDetail locale="en" line={line} />
      </main>
      <EnSiteFooter />
      <JsonLd
        nodes={[
          productLineSchema(line, "en", url),
          breadcrumbSchema([
            { name: "Home", path: SITES.en.home },
            { name: "Product Lines", path: SITES.en.products },
            { name: line.en.name, path: enPath },
          ]),
          faqSchema(line.en.faq),
        ]}
      />
    </>
  );
}
