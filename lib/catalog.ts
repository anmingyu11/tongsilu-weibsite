/**
 * Shared catalogue / option data for both sites.
 * Category rows are derived from `通丝路双站品类与内容规划表.xlsx`
 * (sheet: 双站品类规划). Keep slugs in sync with backend/prisma/categories.json
 * and the partner-application form options.
 */
export type SiteKey = "cn" | "en";
export type Intent = "partner" | "quote" | "sample";

export type CatalogCategory = {
  slug: string;
  name: string;
  /** design short line (EN) / optional sub-label */
  blurb?: string;
};

export const CN_CATEGORIES: CatalogCategory[] = [
  { slug: "herbs", name: "道地中药材" },
  { slug: "fine-wine", name: "精品红酒" },
  { slug: "pets", name: "宠物生活" },
  { slug: "glassware", name: "臻品酒具" },
];

export const EN_CATEGORIES: CatalogCategory[] = [
  { slug: "herbal-ingredients", name: "Herbal Ingredients", blurb: "Traceable origin, standardized specs" },
  { slug: "pet-supplies", name: "Pet Supplies", blurb: "Quality goods, reliable supply" },
  { slug: "hardware-building-materials", name: "Hardware & Building Materials", blurb: "Durable, construction-grade" },
  { slug: "glassware", name: "Glassware", blurb: "Clear, crafted glass products" },
  { slug: "safety-ppe", name: "Safety & PPE", blurb: "Protective gear, certified options" },
  { slug: "machine-tools", name: "Machine Tools", blurb: "Reliable industrial equipment" },
];

export const CATALOG: Record<SiteKey, CatalogCategory[]> = {
  cn: CN_CATEGORIES,
  en: EN_CATEGORIES,
};

export type Option = { value: string; label: string };

export const BUSINESS_TYPES: Record<SiteKey, Option[]> = {
  cn: [
    { value: "distributor", label: "经销商" },
    { value: "agent", label: "代理商" },
    { value: "gift_group", label: "礼品团购 / 企业采购" },
    { value: "ecommerce", label: "跨境电商 / 线上渠道" },
    { value: "other", label: "其他" },
  ],
  en: [
    { value: "distributor", label: "Distributor" },
    { value: "wholesaler", label: "Wholesaler" },
    { value: "retailer", label: "Retailer" },
    { value: "manufacturer", label: "Manufacturer / OEM" },
    { value: "ecommerce", label: "E-commerce" },
    { value: "other", label: "Other" },
  ],
};

/** union accepted by the backend for either site */
export const ALL_BUSINESS_TYPE_VALUES = [
  "distributor",
  "agent",
  "wholesaler",
  "retailer",
  "manufacturer",
  "gift_group",
  "ecommerce",
  "other",
];

export const INTENTS: Intent[] = ["partner", "quote", "sample"];

export const INTENT_LABELS: Record<Intent, { cn: string; en: string }> = {
  partner: { cn: "渠道合作", en: "Become a Partner" },
  quote: { cn: "询价", en: "Request a Quote" },
  sample: { cn: "样品申请", en: "Request a Sample" },
};
