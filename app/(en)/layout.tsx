import type { Metadata, Viewport } from "next";
import BaiduAnalytics from "@/components/analytics/baidu-analytics";
import { SITES, SITE_URL } from "@/lib/seo/site";
import "../globals.css";
import "./en.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TONG SILU GROUP | Global B2B Sourcing Partner",
    template: "%s | TONG SILU GROUP",
  },
  description:
    "TONG SILU GROUP connects global buyers with traceable herbal ingredients, pet supplies, hardware, glassware, safety PPE and machine tools.",
  applicationName: SITES.en.brand,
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

export default function EnRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
        <BaiduAnalytics />
      </body>
    </html>
  );
}
