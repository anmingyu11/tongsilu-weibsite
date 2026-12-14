import { randomInt } from 'node:crypto';

/** reference 后缀字符集：4 位大写字母/数字（契约 §3） */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SUFFIX_LENGTH = 4;

/** reference 日期按北京时间（业务日）生成：TS-YYYYMMDD-XXXX */
const REFERENCE_TIMEZONE = 'Asia/Shanghai';

export const REFERENCE_PATTERN = /^TS-\d{8}-[A-Z0-9]{4}$/;

function dateStamp(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: REFERENCE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('year')}${pick('month')}${pick('day')}`;
}

/**
 * 生成申请编号：TS-YYYYMMDD-XXXX。
 * 唯一性由 applications.reference 唯一约束 + 入库冲突重试保证（见 ApplicationsService.create）。
 */
export function generateReference(date: Date = new Date()): string {
  let suffix = '';
  for (let i = 0; i < SUFFIX_LENGTH; i += 1) {
    suffix += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `TS-${dateStamp(date)}-${suffix}`;
}
