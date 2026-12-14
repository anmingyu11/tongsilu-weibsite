"use client";

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import type { SiteKey } from "@/lib/catalog";
import { trackEvent, type TrackCategory } from "@/lib/analytics";

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  site: SiteKey;
  category: TrackCategory;
  /** 事件动作：产品名 / 按钮名 */
  action: string;
  /** 事件标签：点击发生的位置，如「导航」「页脚」「Hero」 */
  label?: string;
  children: ReactNode;
};

/** 普通链接 + 点击埋点，用于服务端组件里需要统计的 <a>。 */
export default function TrackedLink({
  site,
  category,
  action,
  label,
  onClick,
  children,
  ...rest
}: TrackedLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    trackEvent(site, category, action, label);
    onClick?.(event);
  };

  return (
    <a {...rest} onClick={handleClick}>
      {children}
    </a>
  );
}
