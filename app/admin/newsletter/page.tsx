import type { Metadata } from "next";

import { AdminNewsletter } from "@/components/admin/admin-newsletter";
import { AdminGate } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "뉴스레터 · 관리자",
  robots: { index: false, follow: false }, // 관리자 전용이라 색인하지 않아요
};

export default function AdminNewsletterRoute() {
  return (
    <AdminGate>
      <AdminNewsletter />
    </AdminGate>
  );
}
