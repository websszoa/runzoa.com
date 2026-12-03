import type { Metadata } from "next";

import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AdminGate } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false }, // 관리자 전용이라 색인하지 않아요
};

export default function AdminDashboardRoute() {
  return (
    <AdminGate>
      <AdminDashboard />
    </AdminGate>
  );
}
