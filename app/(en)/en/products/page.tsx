import type { Metadata } from "next";
import { ProductLinesIndex } from "@/components/products/product-lines";
import EnSiteFooter from "@/components/en/site-footer";
import EnSiteNav from "@/components/en/site-nav";
import JsonLd from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { PRODUCT_LINES } from "@/lib/seo/product-lines";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo/schema";
import { SITES, productPath } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  locale: "en",
  title: "Product Lines · Six Lines We Supply",
  description:
    "Six product lines from TONG SILU GROUP: Georgian wine, Guizhou baijiu, Gansu codonopsis, astragalus and angelica, pet supplies, jewelry and packaging boxes. Verified facts only; pricing confirmed by inquiry.",
  path: SITES.en.products,
  zhPath: SITES.zh.products,
  enPath: SITES.en.products,
});

export default function EnProductsPage() {
  return (
    <>
      <EnSiteNav />
      <main>
        <ProductLinesIndex locale="en" />
      </main>
      <EnSiteFooter />
      <JsonLd
        nodes={[
          breadcrumbSchema([
            { name: "Home", path: SITES.en.home },
            { name: "Product Lines", path: SITES.en.products },
          ]),
          itemListSchema(
            PRODUCT_LINES.map((line) => ({
              name: line.en.name,
              path: productPath("en", line.slug),
            })),
            "TONG SILU GROUP product lines",
          ),
        ]}
      />
    </>
  );
}
