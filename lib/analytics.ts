/**
 * 百度统计（Baidu Tongji）埋点工具。
 *
 * 双站同域：中文站挂在 `/`、英文站挂在 `/en`，共用一个站点 ID；
 * 「分别统计」靠事件分类前缀（中文站·/英文站·）与页面路径（`/en…`）区分。
 * 事件上报格式：`_hmt.push(["_trackEvent", 分类, 动作, 标签])`。
 */
import type { SiteKey } from "@/lib/catalog";

/** 32 位百度统计站点 ID，构建时从环境变量注入；留空则不上报。 */
export const BAIDU_TONGJI_ID = process.env.NEXT_PUBLIC_BAIDU_TONGJI_ID ?? "";

/** 事件分类：产品点击 / 按钮点击 */
export type TrackCategory = "product" | "button";

const CATEGORY_LABELS: Record<SiteKey, Record<TrackCategory, string>> = {
  cn: { product: "中文站·产品点击", button: "中文站·按钮点击" },
  en: { product: "英文站·产品点击", button: "英文站·按钮点击" },
};

export type HmtCommand = [string, ...string[]];

declare global {
  interface Window {
    _hmt?: HmtCommand[];
  }
}

/** 记录一次点击事件；脚本未加载时先入队，hm.js 到位后统一发送。 */
export function trackEvent(
  site: SiteKey,
  category: TrackCategory,
  action: string,
  label?: string,
): void {
  if (typeof window === "undefined") return;
  window._hmt = window._hmt || [];
  window._hmt.push([
    "_trackEvent",
    CATEGORY_LABELS[site][category],
    action,
    label ?? "",
  ]);
}
