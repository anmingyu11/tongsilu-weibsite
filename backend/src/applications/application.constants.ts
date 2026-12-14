/** 契约数据字典（docs/api-contract.md）——单一来源，DTO / service / guard 共用。 */

export const SITES = ['cn', 'en'] as const;
export type SiteCode = (typeof SITES)[number];

export const INTENTS = ['partner', 'quote', 'sample'] as const;
export type IntentCode = (typeof INTENTS)[number];

export const STATUSES = ['new', 'contacted', 'qualified', 'closed'] as const;
export type StatusCode = (typeof STATUSES)[number];

export const LOCALES = ['zh', 'en'] as const;
export type LocaleCode = (typeof LOCALES)[number];

/** businessType 允许值（两站并集；各站表单提供的子集由前端决定） */
export const BUSINESS_TYPES = [
  'distributor',
  'agent',
  'wholesaler',
  'retailer',
  'manufacturer',
  'gift_group',
  'ecommerce',
  'other',
] as const;
export type BusinessTypeCode = (typeof BUSINESS_TYPES)[number];

export const DEFAULT_INTENT: IntentCode = 'partner';
export const DEFAULT_STATUS: StatusCode = 'new';
export const DEFAULT_LOCALE_CN: LocaleCode = 'zh';
export const DEFAULT_LOCALE_EN: LocaleCode = 'en';

/** 字段长度约束（契约） */
export const LIMITS = {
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
  sourcePathMax: 200,
  adminNoteMax: 2000,
  websiteMax: 500,
} as const;

export const DEFAULT_LOCALE_FOR_SITE: Record<SiteCode, LocaleCode> = {
  cn: DEFAULT_LOCALE_CN,
  en: DEFAULT_LOCALE_EN,
};

export const MESSAGES = {
  site: 'Site must be one of: cn, en',
  intent: 'Intent must be one of: partner, quote, sample',
  company: 'Company must be 2-120 characters',
  contactName: 'Contact name must be 2-80 characters',
  email: 'Invalid email',
  location: 'Location must be 2-120 characters',
  businessType:
    'Business type must be one of: distributor, agent, wholesaler, retailer, manufacturer, gift_group, ecommerce, other',
  categories: 'Categories must contain 1-8 category slugs',
  categoryItem: 'Each category must be a non-empty string',
  volume: 'Volume must be at most 120 characters',
  message: 'Message must be 10-2000 characters',
  consent: 'Consent must be true',
  locale: 'Locale must be one of: zh, en',
  sourcePath: 'Source path must be at most 200 characters',
  website: 'Honeypot field must be empty',
  status: 'Status must be one of: new, contacted, qualified, closed',
  adminNote: 'Admin note must be a string of at most 2000 characters',
  atLeastOneField: 'At least one of status or adminNote must be provided',
  listSite: 'Site must be one of: cn, en',
  listIntent: 'Intent must be one of: partner, quote, sample',
  listStatus: 'Status must be one of: new, contacted, qualified, closed',
  q: 'q must be a string of at most 200 characters',
  page: 'page must be a positive integer',
  pageSize: 'pageSize must be a positive integer',
} as const;

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
