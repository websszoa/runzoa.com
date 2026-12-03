import type { Metadata } from "next";

import { AdminContacts } from "@/components/admin/admin-contacts";
import { AdminGate } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "문의 관리 · 관리자",
  robots: { index: false, follow: false }, // 관리자 전용이라 색인하지 않아요
};

export default function AdminContactsRoute() {
  return (
    <AdminGate>
      <AdminContacts />
    </AdminGate>
  );
}
