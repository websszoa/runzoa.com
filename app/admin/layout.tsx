import { Settings } from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import { PageTitle } from "@/components/page/page-title";

// 관리자 페이지 공통 틀: 왼쪽 목록 + 오른쪽 내용(각 page.tsx) · 마이페이지와 같은 구성
// 틀에는 데이터가 없어요. 관리자인지 확인한 뒤에 브라우저에서 /admin/data로 불러와요.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={Settings}
        eyebrow="RUNZOA ADMIN"
        title="관리자 페이지"
        description="문의, 회원, 뉴스레터와 대회 현황을 한눈에 확인하고 관리하세요."
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8">
        <AdminShell>{children}</AdminShell>
      </div>
    </main>
  );
}
