import type { Metadata } from "next";

import { AdminMarathons } from "@/components/admin/admin-marathons";
import { AdminGate } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "대회 목록 · 관리자",
  robots: { index: false, follow: false }, // 관리자 전용이라 색인하지 않아요
};

export default function AdminMarathonsRoute() {
  return (
    <AdminGate>
      <AdminMarathons />
    </AdminGate>
  );
}
