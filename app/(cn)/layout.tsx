import type { Metadata, Viewport } from "next";
import BaiduAnalytics from "@/components/analytics/baidu-analytics";
import { SITES, SITE_URL } from "@/lib/seo/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "通丝路集团｜用算法甄选全球好物",
  description:
    "通丝路集团以数据与技术连接道地中药材、宠物生活、精品红酒与臻品酒具，用自研算法与工具为每一次选择提供依据。",
  applicationName: SITES.zh.brand,
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png", sizes: "192x192" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A1B3F",
};

export default function CnRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        {children}
        <BaiduAnalytics />
      </body>
    </html>
  );
}
