/**
 * Partner / quote / sample application — copy, validation and payload helpers
 * for both sites. Shared by the RSC pages and the client-side form.
 *
 * Field rules mirror `docs/api-contract.md` (POST /applications).
 */
import { BUSINESS_TYPES, CATALOG, type Intent, type SiteKey } from "./catalog";

export type ApplyLocale = "zh" | "en";

export type ApplyBenefitIcon =
  | "brand"
  | "tech"
  | "supply"
  | "marketing"
  | "trace"
  | "range"
  | "support"
  | "team";

export type ApplyBenefit = {
  icon: ApplyBenefitIcon;
  title: string;
  desc: string;
};

export type ApplyField =
  | "company"
  | "contactName"
  | "email"
  | "phone"
  | "location"
  | "businessType"
  | "categories"
  | "volume"
  | "message"
  | "consent";

/** Visual / focus order of the form fields (also validation order). */
export const APPLY_FIELD_ORDER: ApplyField[] = [
  "company",
  "contactName",
  "email",
  "phone",
  "location",
  "businessType",
  "categories",
  "volume",
  "message",
  "consent",
];

export type ApplicationFormValues = {
  company: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  businessType: string;
  categories: string[];
  volume: string;
  message: string;
  consent: boolean;
  /** honeypot — must stay empty */
  website: string;
};

export type ApplicationPayload = {
  site: SiteKey;
  intent: Intent;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  businessType: string;
  categories: string[];
  volume: string;
  message: string;
  consent: boolean;
  locale: ApplyLocale;
  sourcePath: string;
  website: string;
};

export const APPLY_SOURCE_PATH: Record<SiteKey, string> = {
  cn: "/partner",
  en: "/en/partner",
};

/** In-page anchor for the information-use note (linked from the consent copy). */
export const PRIVACY_ANCHOR_ID = "privacy-note";

export const APPLY_LOCALE: Record<SiteKey, ApplyLocale> = {
  cn: "zh",
  en: "en",
};

export const APPLICATION_LIMITS = {
  companyMin: 2,
  companyMax: 120,
  contactNameMin: 2,
  contactNameMax: 80,
  emailMax: 160,
  phoneMin: 5,
  phoneMax: 40,
  locationMin: 2,
  locationMax: 120,
  volumeMax: 120,
  messageMin: 10,
  messageMax: 2000,
  categoriesMin: 1,
  categoriesMax: 8,
} as const;

/** Pragmatic email check: one @, a dot in the domain, no whitespace. */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Allowed in `phone` by the API contract: digits, space, + - ( ) . */
export const PHONE_PATTERN = /^[0-9+\-().\s]+$/;

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

type FieldCopy = { label: string; placeholder: string };

export type FieldErrorCopy = {
  required?: string;
  invalid?: string;
  tooShort?: string;
  tooLong?: string;
};

export type ApplicationFormCopy = {
  requiredNote: string;
  optional: string;
  submitNote: string;
  honeypot: string;
  company: FieldCopy;
  contactName: FieldCopy;
  email: FieldCopy;
  phone: FieldCopy;
  location: FieldCopy;
  businessType: FieldCopy;
  categories: { label: string; hint: string };
  volume: FieldCopy;
  message: { label: string; placeholder: string; hint: string };
  consent: { lead: string; linkText: string; tail: string };
  errors: Record<ApplyField, FieldErrorCopy>;
  banners: {
    validation: string;
    unknownPrefix: string;
    rate: string;
    network: string;
    timeout: string;
    server: string;
    unexpected: string;
  };
};

export type ProcessCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  steps: { no: string; title: string; desc: string }[];
};

export type PrivacyCopy = {
  title: string;
  text: string;
  contactLabel: string;
  email: string;
};

export type SuccessCopy = {
  eyebrow: string;
  referenceLabel: string;
  referenceHint: string;
  nextTitle: string;
  nextSteps: string[];
  againLabel: string;
  homeLabel: string;
  homeHref: string;
};

export type ApplyTab = {
  intent: Intent;
  label: string;
  ariaLabel: string;
};

export type ApplyCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  benefits: ApplyBenefit[];
  badge: string;
  formEyebrow: string;
  formTitle: string;
  formDesc: string;
  submitLabel: string;
  submittingLabel: string;
  successTitle: string;
  successMessage: string;
  tabs: ApplyTab[];
  form: ApplicationFormCopy;
  process: ProcessCopy;
  privacy: PrivacyCopy;
  success: SuccessCopy;
};

const CN_FORM: ApplicationFormCopy = {
  requiredNote: "带 * 的为必填项",
  optional: "选填",
  submitNote: "您的信息仅用于本次合作沟通，不会公开展示。",
  honeypot: "Website",
  company: { label: "公司名称", placeholder: "请输入公司全称" },
  contactName: { label: "联系人", placeholder: "请输入联系人姓名" },
  email: { label: "邮箱", placeholder: "name@company.com" },
  phone: { label: "手机 / 电话", placeholder: "请输入手机或固定电话" },
  location: { label: "所在地区", placeholder: "例：上海市 / 广东省广州市" },
  businessType: { label: "合作类型", placeholder: "请选择合作类型" },
  categories: { label: "意向品类", hint: "可多选，至少选择 1 项" },
  volume: {
    label: "年采购 / 合作规模",
    placeholder: "选填，如年采购额或预估年进货量",
  },
  message: {
    label: "需求说明",
    placeholder: "请介绍您的渠道情况、目标市场、意向品类与期望的合作方式（至少 10 个字）",
    hint: "至少 10 个字，最多 2000 个字",
  },
  consent: {
    lead: "我已阅读并同意",
    linkText: "《信息使用说明》",
    tail: "，并同意通丝路通过以上方式与我联系。",
  },
  errors: {
    company: {
      required: "请填写公司名称",
      tooShort: "公司名称至少 2 个字",
      tooLong: "公司名称不能超过 120 个字",
    },
    contactName: {
      required: "请填写联系人姓名",
      tooShort: "联系人姓名至少 2 个字",
      tooLong: "联系人姓名不能超过 80 个字",
    },
    email: {
      required: "请填写邮箱",
      invalid: "请输入有效的邮箱地址",
      tooLong: "邮箱不能超过 160 个字符",
    },
    phone: {
      required: "请填写手机或电话",
      invalid: "请输入有效的手机或电话号码，可包含数字、空格及 + - ( ) .",
      tooShort: "电话号码至少 5 个字符",
      tooLong: "电话号码不能超过 40 个字符",
    },
    location: {
      required: "请填写所在地区",
      tooShort: "所在地区至少 2 个字",
      tooLong: "所在地区不能超过 120 个字",
    },
    businessType: {
      required: "请选择合作类型",
      invalid: "请选择有效的合作类型",
    },
    categories: {
      required: "请至少选择 1 个意向品类",
      tooLong: "最多选择 8 个意向品类",
      invalid: "所选品类无效，请重新选择",
    },
    volume: {
      tooLong: "年采购 / 合作规模不能超过 120 个字",
    },
    message: {
      required: "请填写需求说明",
      tooShort: "需求说明至少 10 个字",
      tooLong: "需求说明不能超过 2000 个字",
    },
    consent: {
      required: "请勾选同意后再提交",
    },
  },
  banners: {
    validation: "请检查表单中标出的内容，修改后重新提交。",
    unknownPrefix: "提交未通过：",
    rate: "提交过于频繁，请稍等片刻后再试；如急需沟通，可发送邮件至 zr757354552@qq.com。",
    network: "无法连接到服务器，请检查网络后重试。您填写的内容已保留。",
    timeout: "请求超时，请检查网络后重试。您填写的内容已保留。",
    server: "服务暂时不可用，请稍后重试。您填写的内容已保留。",
    unexpected: "提交未成功，请稍后重试。您填写的内容已保留。",
  },
};

const EN_FORM: ApplicationFormCopy = {
  requiredNote: "Fields marked * are required",
  optional: "optional",
  submitNote: "Your details are used only to respond to this enquiry and are never published.",
  honeypot: "Website",
  company: { label: "Company Name", placeholder: "Your company name" },
  contactName: { label: "Contact Name", placeholder: "Your full name" },
  email: { label: "Email", placeholder: "name@company.com" },
  phone: { label: "Phone / WhatsApp", placeholder: "+1 555 010 2030" },
  location: { label: "Country / Region", placeholder: "e.g. United States / Germany" },
  businessType: { label: "Business Type", placeholder: "Select your business type" },
  categories: { label: "Product Categories", hint: "Select one or more (1–8)" },
  volume: {
    label: "Annual Volume / Target Quantity",
    placeholder: "Optional — e.g. annual purchase volume or target quantity",
  },
  message: {
    label: "Requirements",
    placeholder:
      "Tell us about your market, target specifications, quantities and timeline (at least 10 characters).",
    hint: "10–2000 characters",
  },
  consent: {
    lead: "I agree that TONG SILU may contact me using the details above. I have read the ",
    linkText: "information use notice",
    tail: ".",
  },
  errors: {
    company: {
      required: "Please enter your company name.",
      tooShort: "Company name must be at least 2 characters.",
      tooLong: "Company name cannot exceed 120 characters.",
    },
    contactName: {
      required: "Please enter a contact name.",
      tooShort: "Contact name must be at least 2 characters.",
      tooLong: "Contact name cannot exceed 80 characters.",
    },
    email: {
      required: "Please enter your email address.",
      invalid: "Please enter a valid email address.",
      tooLong: "Email address cannot exceed 160 characters.",
    },
    phone: {
      required: "Please enter a phone number.",
      invalid: "Please enter a valid phone number (digits, spaces and + - ( ) . are allowed).",
      tooShort: "Phone number must be at least 5 characters.",
      tooLong: "Phone number cannot exceed 40 characters.",
    },
    location: {
      required: "Please enter your country or region.",
      tooShort: "Country or region must be at least 2 characters.",
      tooLong: "Country or region cannot exceed 120 characters.",
    },
    businessType: {
      required: "Please select a business type.",
      invalid: "Please select a valid business type.",
    },
    categories: {
      required: "Please select at least one product category.",
      tooLong: "Please select no more than 8 product categories.",
      invalid: "One or more selected categories are not available. Please choose again.",
    },
    volume: {
      tooLong: "Annual volume cannot exceed 120 characters.",
    },
    message: {
      required: "Please describe your requirements.",
      tooShort: "Please provide at least 10 characters.",
      tooLong: "Requirements cannot exceed 2000 characters.",
    },
    consent: {
      required: "Please confirm that we may contact you before submitting.",
    },
  },
  banners: {
    validation: "Please review the highlighted fields and try again.",
    unknownPrefix: "We couldn't submit your application: ",
    rate: "Too many submissions. Please wait a moment and try again, or email zr757354552@qq.com.",
    network:
      "We couldn't reach the server. Please check your connection and try again. Your details are still here.",
    timeout:
      "The request timed out. Please check your connection and try again. Your details are still here.",
    server:
      "The service is temporarily unavailable. Please try again shortly. Your details are still here.",
    unexpected: "Something went wrong. Please try again. Your details are still here.",
  },
};

const CN_BENEFITS: ApplyBenefit[] = [
  { icon: "brand", title: "品牌赋能", desc: "统一 VI · 品牌背书 · 案例素材" },
  { icon: "tech", title: "技术赋能", desc: "AI 选品工具 · 数据榜单开放使用" },
  { icon: "supply", title: "供应链赋能", desc: "产地直采 · 品质溯源 · 稳定供货" },
  { icon: "marketing", title: "营销赋能", desc: "主图详情视频与话术物料支持" },
];

const EN_PARTNER_BENEFITS: ApplyBenefit[] = [
  {
    icon: "trace",
    title: "Traceable supply",
    desc: "Origin, batch and inspection records available for every order.",
  },
  {
    icon: "range",
    title: "Six-category range",
    desc: "Herbal ingredients, pet supplies, hardware, glassware, safety PPE and machine tools.",
  },
  {
    icon: "support",
    title: "Partner-ready support",
    desc: "Product catalogs, specifications and sourcing guidance for your market.",
  },
  {
    icon: "team",
    title: "One point of contact",
    desc: "A single team for quotes, samples, documents and follow-up.",
  },
];

const EN_QUOTE_BENEFITS: ApplyBenefit[] = [
  {
    icon: "range",
    title: "One sourcing partner",
    desc: "Six categories from a single team, from herbal ingredients to machine tools.",
  },
  {
    icon: "support",
    title: "Specifications & MOQ",
    desc: "Tell us your target specs and quantities, and we will align the offer.",
  },
  {
    icon: "trace",
    title: "Documents on request",
    desc: "Ask for samples, specifications or inspection records with your quote.",
  },
  {
    icon: "team",
    title: "Direct follow-up",
    desc: "Our team responds with pricing, lead times and trade terms.",
  },
];

const EN_SAMPLE_BENEFITS: ApplyBenefit[] = [
  {
    icon: "support",
    title: "Evaluate first",
    desc: "Check material, finish and packaging against your requirements.",
  },
  {
    icon: "range",
    title: "Spec-matched samples",
    desc: "Tell us your target specifications and we will align the samples.",
  },
  {
    icon: "team",
    title: "Clear next steps",
    desc: "We confirm availability and follow up on shipping details.",
  },
  {
    icon: "trace",
    title: "From sample to order",
    desc: "Move from sample approval to quotation and production.",
  },
];

const CN_PROCESS: ProcessCopy = {
  eyebrow: "合作指引",
  title: "合作流程",
  subtitle: "从提交申请到正式合作，四步开启共赢",
  steps: [
    { no: "01", title: "提交申请", desc: "填写渠道信息与意向品类" },
    { no: "02", title: "资质审核", desc: "核实企业与渠道基本情况" },
    { no: "03", title: "方案沟通", desc: "确认产品组合与合作方式" },
    { no: "04", title: "签约启动", desc: "完成签约，启动供货与支持" },
  ],
};

const EN_PROCESS: ProcessCopy = {
  eyebrow: "HOW IT WORKS",
  title: "How It Works",
  subtitle: "From application to launch — a clear, four-step process",
  steps: [
    { no: "01", title: "Submit Application", desc: "Share your business profile and target categories." },
    { no: "02", title: "Qualification Review", desc: "We review your company and channel details." },
    { no: "03", title: "Proposal & Discussion", desc: "Align on product mix, quantities and cooperation terms." },
    { no: "04", title: "Agreement & Launch", desc: "Sign, onboard and start receiving supply support." },
  ],
};

const CN_PRIVACY: PrivacyCopy = {
  title: "信息使用说明",
  text: "您提交的信息仅用于通丝路的合作联系、资质审核与方案沟通，不会公开展示或用于其他用途。如需补充资料，可随时与我们联系。",
  contactLabel: "如需直接沟通",
  email: "zr757354552@qq.com",
};

const EN_PRIVACY: PrivacyCopy = {
  title: "How we use your information",
  text: "The details you submit are used only to respond to your enquiry, review your application and discuss next steps. They are not published or used for unrelated purposes.",
  contactLabel: "Prefer to email us?",
  email: "zr757354552@qq.com",
};

const CN_SUCCESS: SuccessCopy = {
  eyebrow: "申请回执",
  referenceLabel: "申请编号",
  referenceHint: "请保存此编号，便于后续沟通时核对",
  nextTitle: "接下来",
  nextSteps: [
    "我们会通过您填写的邮箱或电话与您联系，进一步确认需求。",
    "渠道团队将根据您的地区与渠道类型，沟通产品组合与合作方式。",
    "如需补充资料，可发送邮件至 zr757354552@qq.com。",
  ],
  againLabel: "再提交一份",
  homeLabel: "返回首页",
  homeHref: "/",
};

const EN_SUCCESS: SuccessCopy = {
  eyebrow: "THANK YOU",
  referenceLabel: "YOUR REFERENCE",
  referenceHint: "Keep this reference for future communication.",
  nextTitle: "What happens next",
  nextSteps: [
    "Our team will contact you using the email or phone number you provided.",
    "We will review your requirements and follow up on products, quantities and terms.",
    "Need to add anything? Email zr757354552@qq.com and quote your reference.",
  ],
  againLabel: "Submit another",
  homeLabel: "Back to Home",
  homeHref: "/en",
};

export const EN_INTENT_TABS: ApplyTab[] = [
  { intent: "partner", label: "Partner", ariaLabel: "Become a Partner" },
  { intent: "quote", label: "Quote", ariaLabel: "Request a Quote" },
  { intent: "sample", label: "Sample", ariaLabel: "Request a Sample" },
];

type IntentCopySeed = {
  title: string;
  subtitle: string;
  benefits: ApplyBenefit[];
  badge: string;
  formEyebrow: string;
  formTitle: string;
  formDesc: string;
  submitLabel: string;
  submittingLabel: string;
  successTitle: string;
  successMessage: string;
};

const EN_INTENT_SEED: Record<Intent, IntentCopySeed> = {
  partner: {
    title: "Become a Partner",
    subtitle:
      "Distributors, wholesalers, retailers and e-commerce channels — grow with a traceable, six-category product range and shared brand support.",
    benefits: EN_PARTNER_BENEFITS,
    badge: "Partnership",
    formEyebrow: "APPLICATION",
    formTitle: "Partnership Application",
    formDesc:
      "Tell us about your business and the categories you are interested in. Our team will review your application and contact you.",
    submitLabel: "Submit Application",
    submittingLabel: "Submitting…",
    successTitle: "Application Received",
    successMessage:
      "Thank you for your interest in partnering with TONG SILU. Our team will review your application and get back to you using the details you provided.",
  },
  quote: {
    title: "Request a Quote",
    subtitle:
      "Share your target categories, specifications and quantities — we will prepare a tailored offer covering MOQ and trade terms.",
    benefits: EN_QUOTE_BENEFITS,
    badge: "Quotation",
    formEyebrow: "REQUEST A QUOTATION",
    formTitle: "Quote Request",
    formDesc:
      "Tell us what you need and the categories you are sourcing. The more detail you share, the more focused our quotation will be.",
    submitLabel: "Request a Quote",
    submittingLabel: "Submitting…",
    successTitle: "Quote Request Received",
    successMessage:
      "Thank you. Our team will prepare your quotation and follow up using the contact details you provided.",
  },
  sample: {
    title: "Request a Sample",
    subtitle:
      "Evaluate quality before you commit. Choose the categories you would like to sample and tell us your target specifications.",
    benefits: EN_SAMPLE_BENEFITS,
    badge: "Sample",
    formEyebrow: "SAMPLE REQUEST",
    formTitle: "Sample Request",
    formDesc:
      "Share the products and specifications you would like to evaluate. Our team will confirm sample availability and the next steps.",
    submitLabel: "Request a Sample",
    submittingLabel: "Submitting…",
    successTitle: "Sample Request Received",
    successMessage:
      "Thank you. Our team will review your sample request and contact you to confirm availability, specifications and shipping details.",
  },
};

const CN_HERO: IntentCopySeed = {
  title: "申请成为合作伙伴",
  subtitle: "诚邀经销商、代理商、礼品团购与跨境渠道，共享通丝路产品与品牌。",
  benefits: CN_BENEFITS,
  badge: "渠道合作",
  formEyebrow: "申请信息",
  formTitle: "提交合作申请",
  formDesc:
    "请填写以下信息，我们的渠道团队会尽快与您联系，进一步沟通产品组合与合作方式。",
  submitLabel: "提交申请",
  submittingLabel: "正在提交…",
  successTitle: "申请已提交",
  successMessage:
    "感谢您对通丝路的关注与信任。我们已收到您的合作申请，渠道团队会尽快通过您留下的联系方式与您沟通。",
};

/** Resolve the full copy bundle for a site + intent. CN always uses partner. */
export function getApplyCopy(site: SiteKey, intent: Intent = "partner"): ApplyCopy {
  if (site === "cn") {
    return {
      eyebrow: "PARTNER WITH TONG SILU",
      ...CN_HERO,
      tabs: [],
      form: CN_FORM,
      process: CN_PROCESS,
      privacy: CN_PRIVACY,
      success: CN_SUCCESS,
    };
  }
  return {
    eyebrow: "PARTNER WITH TONG SILU",
    ...EN_INTENT_SEED[intent],
    tabs: EN_INTENT_TABS,
    form: EN_FORM,
    process: EN_PROCESS,
    privacy: EN_PRIVACY,
    success: EN_SUCCESS,
  };
}

/* ------------------------------------------------------------------ */
/* Query parsing                                                       */
/* ------------------------------------------------------------------ */

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/** `?intent=` → Intent, defaulting to `partner` for missing/invalid values. */
export function parseIntentParam(value: string | string[] | undefined): Intent {
  const raw = firstParam(value);
  if (raw === "partner" || raw === "quote" || raw === "sample") return raw;
  return "partner";
}

/** `?category=<slug>` → valid slug for the site (or null). */
export function parseCategoryParam(
  site: SiteKey,
  value: string | string[] | undefined,
): string | null {
  const raw = firstParam(value);
  if (!raw) return null;
  return CATALOG[site].some((item) => item.slug === raw) ? raw : null;
}

/**
 * Prefill for the requirements textarea. The Sourcing Assistant (EN home)
 * redirects unmatched searches with `message=`; `q` / `query` are accepted
 * as aliases. The first non-empty value wins.
 */
export function parseMessageParam(
  ...values: Array<string | string[] | undefined>
): string {
  for (const value of values) {
    const raw = firstParam(value);
    if (raw && raw.trim()) return raw.trim().slice(0, APPLICATION_LIMITS.messageMax);
  }
  return "";
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export type FieldErrors = Partial<Record<ApplyField, string>>;

function trim(value: string): string {
  return value.trim();
}

function validateText(
  field: ApplyField,
  value: string,
  copy: ApplicationFormCopy,
  min: number,
  max: number,
): string | undefined {
  const errors = copy.errors[field];
  const text = trim(value);
  if (!text) return errors.required;
  if (text.length < min) return errors.tooShort;
  if (text.length > max) return errors.tooLong;
  return undefined;
}

/** Validate a single field against the API contract. */
export function validateField(
  field: ApplyField,
  values: ApplicationFormValues,
  site: SiteKey,
): string | undefined {
  const formCopy = getApplyCopy(site).form;
  const errors = formCopy.errors;
  const limit = APPLICATION_LIMITS;

  switch (field) {
    case "company":
      return validateText(field, values.company, formCopy, limit.companyMin, limit.companyMax);
    case "contactName":
      return validateText(
        field,
        values.contactName,
        formCopy,
        limit.contactNameMin,
        limit.contactNameMax,
      );
    case "email": {
      const text = trim(values.email);
      if (!text) return errors.email.required;
      if (text.length > limit.emailMax) return errors.email.tooLong;
      if (!EMAIL_PATTERN.test(text)) return errors.email.invalid;
      return undefined;
    }
    case "phone": {
      const text = trim(values.phone);
      if (!text) return errors.phone.required;
      if (text.length < limit.phoneMin) return errors.phone.tooShort;
      if (text.length > limit.phoneMax) return errors.phone.tooLong;
      if (!PHONE_PATTERN.test(text)) return errors.phone.invalid;
      if (text.replace(/\D/g, "").length < 5) return errors.phone.invalid;
      return undefined;
    }
    case "location":
      return validateText(
        field,
        values.location,
        formCopy,
        limit.locationMin,
        limit.locationMax,
      );
    case "businessType": {
      if (!values.businessType) return errors.businessType.required;
      const allowed = BUSINESS_TYPES[site].some((item) => item.value === values.businessType);
      if (!allowed) return errors.businessType.invalid;
      return undefined;
    }
    case "categories": {
      if (values.categories.length < limit.categoriesMin) return errors.categories.required;
      if (values.categories.length > limit.categoriesMax) return errors.categories.tooLong;
      const allowed = new Set(CATALOG[site].map((item) => item.slug));
      if (values.categories.some((slug) => !allowed.has(slug))) {
        return errors.categories.invalid;
      }
      return undefined;
    }
    case "volume": {
      if (values.volume.length > limit.volumeMax) return errors.volume.tooLong;
      return undefined;
    }
    case "message": {
      const text = trim(values.message);
      if (!text) return errors.message.required;
      if (text.length < limit.messageMin) return errors.message.tooShort;
      if (text.length > limit.messageMax) return errors.message.tooLong;
      return undefined;
    }
    case "consent":
      return values.consent ? undefined : errors.consent.required;
    default:
      return undefined;
  }
}

/** Validate the whole form. Returns only fields with errors (in visual order). */
export function validateApplication(
  values: ApplicationFormValues,
  site: SiteKey,
): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of APPLY_FIELD_ORDER) {
    const message = validateField(field, values, site);
    if (message) errors[field] = message;
  }
  return errors;
}

/** Create a fresh value object (with optional pre-selected categories/message). */
export function createApplicationValues(
  site: SiteKey,
  initialCategories: string[] = [],
  initialMessage = "",
): ApplicationFormValues {
  const allowed = new Set(CATALOG[site].map((item) => item.slug));
  const categories = initialCategories
    .filter((slug) => allowed.has(slug))
    .slice(0, APPLICATION_LIMITS.categoriesMax);
  return {
    company: "",
    contactName: "",
    email: "",
    phone: "",
    location: "",
    businessType: "",
    categories: Array.from(new Set(categories)),
    volume: "",
    message: trim(initialMessage).slice(0, APPLICATION_LIMITS.messageMax),
    consent: false,
    website: "",
  };
}

/** Build the JSON body for POST /applications (strings trimmed). */
export function buildApplicationPayload(
  values: ApplicationFormValues,
  site: SiteKey,
  intent: Intent,
): ApplicationPayload {
  return {
    site,
    intent: site === "cn" ? "partner" : intent,
    company: trim(values.company),
    contactName: trim(values.contactName),
    email: trim(values.email),
    phone: trim(values.phone),
    location: trim(values.location),
    businessType: values.businessType,
    categories: [...values.categories],
    volume: trim(values.volume),
    message: trim(values.message),
    consent: values.consent,
    locale: APPLY_LOCALE[site],
    sourcePath: APPLY_SOURCE_PATH[site],
    website: values.website,
  };
}
