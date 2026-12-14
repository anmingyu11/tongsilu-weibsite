/**
 * English site (/en) content.
 *
 * Copy comes from the English design drafts
 * (`04-海外B站-桌面端设计稿-v2.png`, `05-海外B站-移动端设计稿-v2.png`);
 * category slugs / names follow `lib/catalog.ts` (source: 品类与内容规划表.xlsx).
 * Keep this file free of React / DOM so it can be imported from server and
 * client components and from the partner application page.
 */
import { EN_CATEGORIES } from "@/lib/catalog";

export const EN_HOME_PATH = "/en";
export const EN_PARTNER_PATH = "/en/partner";

export const EN_ROUTES = {
  home: EN_HOME_PATH,
  partner: EN_PARTNER_PATH,
  quote: `${EN_PARTNER_PATH}?intent=quote`,
  sample: `${EN_PARTNER_PATH}?intent=sample`,
} as const;

export type EnNavItem = { label: string; href: string };

export const EN_NAV_LINKS: EnNavItem[] = [
  { label: "Products", href: "/en#products" },
  { label: "About Us", href: "/en#about" },
  { label: "Quality", href: "/en#quality" },
  { label: "Process", href: "/en#process" },
  { label: "Contact", href: "/en/partner" },
];

export const EN_CONTACT = {
  email: "zr757354552@qq.com",
  emailDisplay: "zr757354552@qq.com",
  company: "Shanghai Tong Silu International Trading Co., Ltd.",
  inquiryLabel: "Global Inquiry",
} as const;

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const EN_HERO = {
  eyebrow: "TECH-ASSISTED GLOBAL SOURCING",
  /** desktop (04) breaks: 3 lines */
  titleLines: ["Your Reliable B2B", "Partner for Sourcing", "Worldwide"],
  /** mobile (05) breaks: 2 lines */
  titleLinesMobile: ["Your Reliable B2B Partner", "for Sourcing Worldwide"],
  subtitle:
    "Herbal ingredients, pet supplies, hardware, glassware, safety PPE and machine tools — factory-direct, quality traceable, flexible MOQ.",
  subtitleDesktopLines: [
    "Herbal ingredients, pet supplies, hardware, glassware, safety PPE and",
    "machine tools — factory-direct, quality traceable, flexible MOQ.",
  ],
  subtitleMobileLines: [
    "Herbal ingredients, pet supplies, hardware,",
    "glassware, PPE and machine tools — factory-direct,",
    "traceable, flexible MOQ.",
  ],
  primaryCta: "Request a Quote",
  secondaryCta: "Browse Products",
} as const;

/* ------------------------------------------------------------------ */
/* Sourcing Assistant                                                  */
/* ------------------------------------------------------------------ */

export const EN_ASSISTANT = {
  title: "Sourcing Assistant",
  description: "Tell us what you need. We'll match you with the right products.",
  placeholder: "Category, specs, quantity, target market...",
  submit: "Match Products",
  more: "View more matching products",
  moreShort: "View more matching products",
  quickRows: [
    {
      slug: "herbal-ingredients",
      label: "Herbal Ingredients",
      desktopNote: "standardized specs available",
      mobileNote: "standardized specs",
      icon: "/images/en/cat-herbal.png",
    },
    {
      slug: "safety-ppe",
      label: "Safety & PPE",
      desktopNote: "certified options",
      mobileNote: "certified options",
      icon: "/images/en/cat-safety.png",
    },
  ],
  emptyPrompt: "Enter a product, spec or market to find matching categories.",
  noMatchTemplate:
    "No direct category match for “{query}”. Continue to request a quote and our team will follow up.",
  matchOneTemplate: "Showing matches for “{query}”: {names}.",
  matchManyTemplate: "Showing matches for “{query}”: {names}.",
  quickTemplate: "Showing {name}.",
} as const;

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export type EnCategoryCard = {
  slug: string;
  name: string;
  desc: string;
  /** transparent icon only (tile background comes from CSS) */
  icon: string;
  tile: string;
  /** keyword groups used by the Sourcing Assistant (word-boundary matched) */
  keywords: string[];
};

const CATEGORY_EXTRAS: Record<
  string,
  { icon: string; tile: string; desc: string; keywords: string[] }
> = {
  "herbal-ingredients": {
    icon: "/images/en/cat-herbal.png",
    tile: "#d5ddcb",
    desc: "Traceable origin, standardized specs",
    keywords: [
      "herbal",
      "herbs",
      "herb",
      "ingredient",
      "ingredients",
      "botanical",
      "botanicals",
      "extract",
      "extracts",
      "dried",
      "medicinal",
      "goji",
      "ginseng",
      "mushroom",
      "mushrooms",
      "tea",
      "spice",
      "spices",
    ],
  },
  "pet-supplies": {
    icon: "/images/en/cat-pet.png",
    tile: "#f8ead6",
    desc: "Quality goods, reliable supply",
    keywords: [
      "pet",
      "pets",
      "dog",
      "dogs",
      "cat",
      "cats",
      "puppy",
      "kitten",
      "leash",
      "leashes",
      "pet food",
      "toy",
      "toys",
      "grooming",
      "litter",
    ],
  },
  "hardware-building-materials": {
    icon: "/images/en/cat-hardware.png",
    tile: "#dfd9d4",
    desc: "Durable, construction-grade",
    keywords: [
      "hardware",
      "building",
      "construction",
      "material",
      "materials",
      "fastener",
      "fasteners",
      "bolt",
      "bolts",
      "screw",
      "screws",
      "wrench",
      "wrenches",
      "brick",
      "bricks",
      "cement",
      "steel",
      "pipe",
      "pipes",
      "plumbing",
      "door",
      "doors",
      "lock",
      "locks",
      "hinge",
      "hinges",
      "nail",
      "nails",
    ],
  },
  glassware: {
    icon: "/images/en/cat-glassware.png",
    tile: "#cee2f6",
    desc: "Clear, crafted glass products",
    keywords: [
      "glass",
      "glassware",
      "cup",
      "cups",
      "bottle",
      "bottles",
      "mug",
      "mugs",
      "tumbler",
      "tumblers",
      "drinkware",
      "wine glass",
      "wine glasses",
      "decanter",
      "vase",
      "jar",
      "jars",
      "pitcher",
    ],
  },
  "safety-ppe": {
    icon: "/images/en/cat-safety.png",
    tile: "#d6e3f1",
    desc: "Protective gear, certified",
    keywords: [
      "safety",
      "ppe",
      "protection",
      "protective",
      "helmet",
      "helmets",
      "glove",
      "gloves",
      "vest",
      "vests",
      "mask",
      "masks",
      "respirator",
      "goggles",
      "harness",
      "earmuffs",
      "coverall",
      "coveralls",
    ],
  },
  "machine-tools": {
    icon: "/images/en/cat-machines.png",
    tile: "#e2ddd9",
    desc: "Reliable industrial equipment",
    keywords: [
      "machine",
      "machines",
      "machinery",
      "machine tools",
      "tool",
      "tools",
      "cnc",
      "lathe",
      "milling",
      "industrial",
      "equipment",
      "drill",
      "press",
      "grinder",
      "welding",
      "compressor",
    ],
  },
};

export const EN_CATEGORY_CARDS: EnCategoryCard[] = EN_CATEGORIES.map((cat) => {
  const extra = CATEGORY_EXTRAS[cat.slug];
  if (!extra) {
    throw new Error(`Missing English category content for "${cat.slug}"`);
  }
  return {
    slug: cat.slug,
    name: cat.name,
    desc: extra.desc,
    icon: extra.icon,
    tile: extra.tile,
    keywords: extra.keywords,
  };
});

/** card order used by the design (same as the catalogue order) */
export const EN_CATEGORY_ORDER = EN_CATEGORY_CARDS.map((c) => c.slug);

export function categoryQuoteHref(slug: string): string {
  return `/en/partner?intent=quote&category=${encodeURIComponent(slug)}`;
}

/**
 * Match a free-text query against the six categories.
 * Returns the slugs in catalogue order, empty when nothing matched.
 * Uses word-boundary matching so "tools" does not match "stool", etc.
 */
export function matchEnCategories(query: string): string[] {
  const text = query.toLowerCase();
  if (!text.trim()) return [];
  const scores = new Map<string, number>();
  for (const cat of EN_CATEGORY_CARDS) {
    let best = 0;
    for (const raw of cat.keywords) {
      const keyword = raw.toLowerCase();
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
      if (re.test(text)) best = Math.max(best, keyword.length);
    }
    if (best > 0) scores.set(cat.slug, best);
  }
  return EN_CATEGORY_CARDS.filter((c) => scores.has(c.slug)).map((c) => c.slug);
}

/* ------------------------------------------------------------------ */
/* Trust strip                                                         */
/* ------------------------------------------------------------------ */

export const EN_TRUST_DESKTOP = [
  { title: "Global Sourcing", icon: "/images/en/trust-sourcing.png" },
  { title: "Quality You Can Trust", icon: "/images/en/trust-quality.png" },
  { title: "Long-Term Partnership", icon: "/images/en/trust-partnership.png" },
] as const;

export const EN_TRUST_MOBILE = [
  { title: "Global Network", desc: "Trusted worldwide", icon: "/images/en/m-trust-network.png" },
  { title: "Quality Assured", desc: "Certified standards", icon: "/images/en/m-trust-quality.png" },
  { title: "Sustainable Sourcing", desc: "Better tomorrow", icon: "/images/en/m-trust-sourcing.png" },
  { title: "Long-Term Partnership", desc: "Grow together", icon: "/images/en/m-trust-partnership.png" },
] as const;

/* ------------------------------------------------------------------ */
/* Mobile brand band + ship banner                                     */
/* ------------------------------------------------------------------ */

export const EN_BRAND_BAND = {
  title: "TONG SILU GROUP",
  tagline: "Integrity Opens Doors. Shared Success Soars.",
} as const;

/**
 * The design shows LinkedIn / Instagram / YouTube glyphs but gives no URLs.
 * They are rendered as non-interactive marks (no invented company handles).
 */
export const EN_SOCIAL_LINKS = [
  { label: "LinkedIn", icon: "/images/en/m-social-linkedin.png" },
  { label: "Instagram", icon: "/images/en/m-social-instagram.png" },
  { label: "YouTube", icon: "/images/en/m-social-youtube.png" },
] as const;

export const EN_SHIP_BANNER = {
  titleLines: ["Global Sourcing", "Built on Trust"],
  eyebrow: "A MORE CONNECTED SUPPLY CHAIN",
  bodyLines: ["Reliable Suppliers. Responsible Trade.", "A Brighter Tomorrow."],
} as const;

/* ------------------------------------------------------------------ */
/* Quality                                                             */
/* ------------------------------------------------------------------ */

export const EN_QUALITY = {
  title: "Quality You Can Trace",
  subtitle: "Origin, batch and inspection records available for every order",
  items: [
    { title: "Origin", desc: "Source and region", icon: "/images/en/quality-origin.png" },
    { title: "Batch", desc: "Batch tracking", icon: "/images/en/quality-batch.png" },
    { title: "Inspection", desc: "Quality records", icon: "/images/en/quality-inspection.png" },
    { title: "Dispatch", desc: "Packing and shipping", icon: "/images/en/quality-dispatch.png" },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Why partner with us                                                 */
/* ------------------------------------------------------------------ */

export const EN_WHY = {
  title: "Why Partner With Us",
  subtitleDesktop: "A more transparent, efficient and reliable way to source.",
  subtitleMobile: "More than sourcing — a trusted partner for long-term growth.",
  items: [
    {
      title: "Fast, Accurate Matching",
      descDesktop: "AI-assisted matching shortens your sourcing time",
      descMobile: "AI-assisted matching saves sourcing time",
      icon: "/images/en/why-matching.png",
    },
    {
      title: "Quality You Can Verify",
      descDesktop: "Traceable origin, batch and inspection records",
      descMobile: "Traceable origin and inspection records",
      icon: "/images/en/why-verify.png",
    },
    {
      title: "Responsive, Well-documented",
      descDesktop: "Standardized specs and clear replies",
      descMobile: "Standardized specs and clear replies",
      icon: "/images/en/why-documented.png",
    },
    {
      title: "Data-informed Sourcing",
      descDesktop: "Trend insights to guide your mix",
      descMobile: "Trend insights for your mix",
      icon: "/images/en/why-data.png",
    },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Our Story / Our Mission (added on top of the 04 design)             */
/* ------------------------------------------------------------------ */

export const EN_STORY = {
  eyebrow: "Our Story · Rooted in China",
  titleLines: ["Rooted in China.", "Built for the long run."],
  lead: "TONG SILU GROUP is a China-based sourcing partner with rich on-the-ground experience and strict quality control at every step. We work with B2B buyers around the world to build long-term, broad trade — six categories, one trusted route.",
  primaryCta: "Start a partnership",
  primaryHref: "/en/partner?intent=partner",
  secondaryCta: "Explore our process",
  secondaryHref: "#process",
  missionEyebrow: "Our Mission",
  missionSlogan: "以诚通途 · 利他致远",
  missionTaglineLines: ["Integrity Opens Doors.", "Shared Success Soars."],
  missionDesc:
    "We open a trusted route between China's makers and the world's buyers — trade built on sincerity, value shared for the long run.",
  missionFoot: "TONG SILU GROUP · SHANGHAI, CHINA",
  pillars: [
    {
      title: "China-Rooted Expertise",
      desc: "Rich, hands-on sourcing know-how across China's manufacturing and agricultural heartlands.",
      icon: "/images/en/story-experience.png",
    },
    {
      title: "Strict Quality Control",
      desc: "Specification checks, traceable batches and inspection records at every step.",
      icon: "/images/en/story-quality.png",
    },
    {
      title: "Long-Term Partnership",
      desc: "Lasting relationships built on consistent supply, honest communication and shared growth.",
      icon: "/images/en/story-partnership.png",
    },
    {
      title: "Broad B2B Trade",
      desc: "Six categories, flexible MOQ and OEM/ODM support — one team for your wider range.",
      icon: "/images/en/story-reach.png",
    },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* How we work                                                         */
/* ------------------------------------------------------------------ */

export const EN_HOW = {
  title: "How We Work",
  subtitleDesktop: "From inquiry to delivery — a clear, collaborative process.",
  subtitleMobile: "A clear, collaborative process from inquiry to delivery.",
  steps: [
    {
      title: "Inquiry",
      image: "/images/en/how-inquiry.png",
      desc: "Share your product needs and specifications",
    },
    {
      title: "Sample",
      image: "/images/en/how-sample.png",
      desc: "Validate quality with custom samples",
    },
    {
      title: "Quotation",
      image: "/images/en/how-quotation.png",
      desc: "Receive a detailed and competitive quote",
    },
    {
      title: "Order",
      image: "/images/en/how-order.png",
      desc: "Confirm and we begin production",
    },
    {
      title: "Delivery",
      image: "/images/en/how-delivery.png",
      desc: "Quality inspection and global shipping",
    },
  ],
} as const;

export const EN_HOW_ART = {
  image: "/images/en/m-how-art.png",
  scriptAlt: "From Global Origins to Your Door",
} as const;

/* ------------------------------------------------------------------ */
/* Dark stats strip                                                    */
/* ------------------------------------------------------------------ */

export const EN_STATS = [
  { title: "Quality Assured", desc: "Consistent standards you can trust", icon: "/images/en/stats-quality.png" },
  { title: "Factory Direct", desc: "Reliable sourcing at competitive terms", icon: "/images/en/stats-factory.png" },
  { title: "Global Shipping", desc: "Delivering to markets worldwide", icon: "/images/en/stats-shipping.png" },
  { title: "Certified Products", desc: "Compliant and documented quality", icon: "/images/en/stats-certified.png" },
] as const;

/* ------------------------------------------------------------------ */
/* Ready to source CTA                                                 */
/* ------------------------------------------------------------------ */

export const EN_READY = {
  title: "Ready to Source with Us?",
  subtitle: "Share your category, specs and quantity for a tailored offer.",
  quoteCta: "Request a Quote",
  sampleCta: "Request a Sample",
} as const;

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export const EN_FOOTER = {
  brandName: "TONG SILU GROUP",
  slogan: "以诚通途 · 利他致远",
  company: EN_CONTACT.company,
  scriptLines: ["Good Products", "Brighter Business", "A More Connected World"],
  links: [
    { label: "Products", href: "/en#products" },
    { label: "Product Lines", href: "/en/products" },
    { label: "About Us", href: "/en#about" },
    { label: "Quality", href: "/en#quality" },
    { label: "Process", href: "/en#process" },
    { label: "Contact", href: "/en/partner" },
    { label: "Get a Quote", href: "/en/partner?intent=quote" },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Footer partner-page helpers (for /en/partner reuse)                 */
/* ------------------------------------------------------------------ */

export const EN_FOOTER_LEGAL = {
  rights: "© 2026 Shanghai Tong Silu International Trading Co., Ltd. All rights reserved.",
  email: EN_CONTACT.email,
} as const;
