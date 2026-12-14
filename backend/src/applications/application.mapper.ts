import type { Application } from '@prisma/client';

/** 列表项 / PATCH 返回的“应用对象”（契约 §4 示例，不含 ip / userAgent） */
export interface ApplicationDto {
  id: string;
  reference: string;
  site: string;
  intent: string;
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
  status: string;
  adminNote: string;
  locale: string;
  sourcePath: string;
  createdAt: string;
  updatedAt: string;
}

/** GET /applications/:id 详情：可选携带 ip / userAgent 供风控排查（契约 §5） */
export interface ApplicationDetailDto extends ApplicationDto {
  ip: string;
  userAgent: string;
}

/** POST /applications 成功响应（契约 §3） */
export interface ApplicationCreatedDto {
  id: string;
  reference: string;
  status: string;
  intent: string;
  site: string;
  createdAt: string;
}

export function toApplicationDto(row: Application): ApplicationDto {
  return {
    id: row.id,
    reference: row.reference,
    site: row.site,
    intent: row.intent,
    company: row.company,
    contactName: row.contactName,
    email: row.email,
    phone: row.phone,
    location: row.location,
    businessType: row.businessType,
    categories: row.categories,
    volume: row.volume,
    message: row.message,
    consent: row.consent,
    status: row.status,
    adminNote: row.adminNote,
    locale: row.locale,
    sourcePath: row.sourcePath,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toApplicationDetailDto(row: Application): ApplicationDetailDto {
  return {
    ...toApplicationDto(row),
    ip: row.ip,
    userAgent: row.userAgent,
  };
}

export function toApplicationCreatedDto(row: Application): ApplicationCreatedDto {
  return {
    id: row.id,
    reference: row.reference,
    status: row.status,
    intent: row.intent,
    site: row.site,
    createdAt: row.createdAt.toISOString(),
  };
}
