"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { BAIDU_TONGJI_ID } from "@/lib/analytics";

/**
 * 百度统计脚本 + SPA 补报。
 *
 * hm.js 加载时只自动上报首屏一次；客户端路由切换（如 `/` → `/partner`）
 * 不会再上报，这里监听 pathname 变化，切换后手动补一次 PV。
 */
export default function BaiduAnalytics() {
  const pathname = usePathname();
  const lastPathname = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    const previous = lastPathname.current;
    lastPathname.current = pathname;
    // 首次挂载：hm.js 已经自动上报过当前页，跳过，避免 PV 翻倍。
    if (previous === null || previous === pathname) return;
    window._hmt = window._hmt || [];
    window._hmt.push(["_trackPageview", pathname]);
  }, [pathname]);

  if (!BAIDU_TONGJI_ID) return null;

  return (
    <Script
      id="baidu-tongji"
      strategy="afterInteractive"
      src={`https://hm.baidu.com/hm.js?${BAIDU_TONGJI_ID}`}
    />
  );
}
