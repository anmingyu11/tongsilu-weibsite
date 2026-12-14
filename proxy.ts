import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_QUERY_PARAM,
  SITE_PATHS,
  detectSiteLocale,
  normalizeLocale,
  type SiteLocale,
} from "@/lib/locale";

/**
 * 双站入口分流（Next.js 16 的 proxy 约定，替代旧的 middleware）。
 *
 * 只挂在根路径 "/"：英文站 /en 与其余页面（/partner、/admin …）不受影响，
 * 因此不存在 "/" ↔ "/en" 互相跳转的死循环。
 *
 * 判定顺序：
 *   1. ?lang=zh|en —— 用户显式选择，写 Cookie 后跳转（也可用于纠正误判）
 *   2. tsl_locale Cookie —— 记住显式选择与上一轮判定结果
 *   3. Accept-Language → 4. IP 归属地 → 5. 默认中文站
 * 任何一步取不到值都继续往下走；出现异常直接放行，保证不白屏。
 */

const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 天

function setLocaleCookie(response: NextResponse, locale: SiteLocale) {
  response.cookies.set({
    name: LOCALE_COOKIE,
    value: locale,
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
  });
}

export function proxy(request: NextRequest): NextResponse {
  try {
    // 只看页面入口的 GET/HEAD，其它请求原样放行
    if (request.nextUrl.pathname !== SITE_PATHS.zh) return NextResponse.next();
    if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();

    // 1) 显式选择：/?lang=en 或 /?lang=zh —— 记住偏好，并去掉该参数再跳转
    const requested = normalizeLocale(request.nextUrl.searchParams.get(LOCALE_QUERY_PARAM));
    if (requested) {
      const url = request.nextUrl.clone();
      url.searchParams.delete(LOCALE_QUERY_PARAM);
      url.pathname = SITE_PATHS[requested];
      const response = NextResponse.redirect(url);
      setLocaleCookie(response, requested);
      return response;
    }

    // 2) 已记住的选择优先；没有记录时再按语言头 / IP 归属地判定，都没信号则回落到中文站
    const remembered = normalizeLocale(request.cookies.get(LOCALE_COOKIE)?.value);
    const locale = remembered ?? detectSiteLocale(request.headers) ?? DEFAULT_LOCALE;

    // en 需要跳到 /en；zh 本身就挂在根路径，直接渲染（不写 Cookie，保持首页可缓存）
    if (locale === "en") {
      const url = request.nextUrl.clone();
      url.pathname = SITE_PATHS.en;
      const response = NextResponse.redirect(url);
      setLocaleCookie(response, locale);
      return response;
    }

    return NextResponse.next();
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: "/",
};
