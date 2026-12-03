import { UserRound } from "lucide-react";

import { MyPageShell } from "@/components/mypage/mypage-shell";
import { PageTitle } from "@/components/page/page-title";

// 마이페이지 공통 틀: 왼쪽 목록 + 오른쪽 내용(각 page.tsx)
// 틀은 정적이고, 회원 정보는 브라우저에서 한 번만 불러와 하위 페이지가 같이 써요.
export default function MyPageLayout({ children }: LayoutProps<"/mypage">) {
  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={UserRound}
        eyebrow="RUNZOA MY PAGE"
        title="마이페이지"
        description="나의 회원 정보와 런조아 이용 내역을 한눈에 확인해 보세요."
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8">
        <MyPageShell>{children}</MyPageShell>
      </div>
    </main>
  );
}
