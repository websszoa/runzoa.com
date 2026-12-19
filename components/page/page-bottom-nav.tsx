import { BottomNavMenu } from "@/components/page/page-bottom-nav-menu";
import { getMenuCounts } from "@/lib/menu-counts";

// 모바일 하단 메뉴 (홈 · 접수중 · 접수예정 · 접수미정)
// 상단 메뉴가 보이는 md(768px)부터는 숨겨요. 메뉴는 lib/navigation.ts의 BOTTOM_MENU에서 고쳐요.
// 높이를 바꾸면 푸터가 가려지지 않게 아래 여백(h-15)도 같이 바꾸세요.

export async function PageBottomNav() {
  const counts = await getMenuCounts();

  return (
    <div id="site-bottom-nav" className="md:hidden">
      {/* 고정된 메뉴에 푸터가 가려지지 않게 비워두는 자리 */}
      <div className="h-15 bg-muted/20" aria-hidden="true" />
      <nav
        aria-label="하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-400/20 bg-background"
      >
        <BottomNavMenu counts={counts} />
      </nav>
    </div>
  );
}
