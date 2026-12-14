import type { Metadata } from "next";
import AdminConsole from "@/components/admin/AdminConsole";

export const metadata: Metadata = {
  title: "申请管理后台｜通丝路",
  description: "通丝路双站 · 合作伙伴申请 / 询盘管理",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsole />;
}
