import type { Metadata } from "next";

import { AdminNaverCalendar } from "@/components/admin/admin-naver-calendar";
import { AdminGate } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "네이버 캘린더 · 관리자",
  robots: { index: false, follow: false }, // 관리자 전용이라 색인하지 않아요
};

export default function AdminNaverCalendarRoute() {
  return (
    <AdminGate>
      <AdminNaverCalendar />
    </AdminGate>
  );
}
