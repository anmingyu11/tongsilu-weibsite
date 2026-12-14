/**
 * 双站访问入口的语言/地区判定（纯函数，供 proxy 与测试复用）。
 *
 * 判定优先级：显式选择（?lang=）> 已记住的 Cookie > Accept-Language > IP 归属地 > 默认中文站。
 * 所有输入都可能缺失：任何一步判不出来就交给下一步，最终回落到默认站点，绝不抛错。
 */

export type SiteLocale = "zh" | "en";

/** 站点路径：中文站挂在根路径，英文站在 /en */
export const SITE_PATHS: Record<SiteLocale, string> = {
  zh: "/",
  en: "/en",
};

/** 记住用户选择 / 判定结果的 Cookie */
export const LOCALE_COOKIE = "tsl_locale";

/** 显式切换语言用的查询参数，如 /?lang=en */
export const LOCALE_QUERY_PARAM = "lang";

export const DEFAULT_LOCALE: SiteLocale = "zh";

/**
 * CDN / 反向代理注入的 IP 归属地头（按可信度排序）：
 * Vercel、Cloudflare、Akamai、CloudFront、通用 x-geo-country 等。
 * 都没有时说明拿不到 IP 归属地，交给语言头兜底。
 */
const COUNTRY_HEADERS = [
  "x-vercel-ip-country",
  "cf-ipcountry",
  "cloudfront-viewer-country",
  "x-country-code",
  "x-geo-country",
  "x-real-ip-country",
] as const;

/** 中文优先的地区：中国大陆 + 港澳台 */
const CHINESE_REGION_CODES = new Set(["CN", "HK", "MO", "TW"]);

/** CDN 用来表示「未知 / 匿名网络」的占位国家码，视为取不到归属地 */
const UNKNOWN_COUNTRY_CODES = new Set(["XX", "T1", "A1", "A2", "O1"]);

/** 把 "zh" / "en" / "zh-CN" / "EN_us" 归一化为站点语言，其他值返回 null */
export function normalizeLocale(value: string | null | undefined): SiteLocale | null {
  if (!value) return null;
  const primary = value.trim().toLowerCase().split(/[-_]/)[0];
  return primary === "zh" || primary === "en" ? primary : null;
}

/** 解析 Accept-Language：取 q 值最高且我们能支持的语言 */
export function localeFromAcceptLanguage(header: string | null | undefined): SiteLocale | null {
  if (!header) return null;

  const entries = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      let quality = 1;
      for (const param of params) {
        const [key, rawValue] = param.trim().split("=");
        if (key !== "q") continue;
        const parsed = Number.parseFloat(rawValue);
        if (Number.isFinite(parsed)) quality = parsed;
      }
      return { tag: tag.trim(), quality, index };
    })
    .filter((entry) => entry.tag && entry.tag !== "*" && entry.quality > 0)
    // q 值相同时保持原始书写顺序，符合 RFC 9110 的语义
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  for (const entry of entries) {
    const locale = normalizeLocale(entry.tag);
    if (locale) return locale;
  }
  return null;
}

/** 国家码 → 站点语言；无法识别（空值、未知码、非两位字母）返回 null */
export function localeFromCountryCode(code: string | null | undefined): SiteLocale | null {
  const normalized = code?.trim().toUpperCase();
  if (!normalized || !/^[A-Z]{2}$/.test(normalized)) return null;
  if (UNKNOWN_COUNTRY_CODES.has(normalized)) return null;
  return CHINESE_REGION_CODES.has(normalized) ? "zh" : "en";
}

/** 从请求头里读出第一个可用的 IP 归属地 */
export function countryFromHeaders(headers: Headers): string | null {
  for (const name of COUNTRY_HEADERS) {
    const value = headers.get(name);
    if (localeFromCountryCode(value)) return value!.trim().toUpperCase();
  }
  return null;
}

/**
 * 仅凭请求头推断站点语言，判不出来返回 null（由调用方回落到默认站点）。
 * 语言头优先于 IP 归属地：浏览器语言更能代表用户真正看得懂的语言，
 * 归属地只用于「语言头缺失或不支持」时的补充判断。
 */
export function detectSiteLocale(headers: Headers): SiteLocale | null {
  const preferred = localeFromAcceptLanguage(headers.get("accept-language"));
  if (preferred) return preferred;

  return localeFromCountryCode(countryFromHeaders(headers));
}
