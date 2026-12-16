import { PageNav } from "@/components/page/page-nav";

// 소식 받기 페이지 탭 메뉴 (정책 문서 탭과 같은 디자인)
const SUBSCRIBE_LINKS = [
  { label: "뉴스레터", href: "/newsletter" },
  { label: "네이버 캘린더", href: "/calendar/naver" },
  { label: "카카오 캘린더", href: "/calendar/kakao" },
  { label: "토스 미니앱", href: "/toss" },
];

export function SubscribeNav({ href }: { href: string }) {
  return (
    <PageNav
      ariaLabel="소식 받기"
      items={SUBSCRIBE_LINKS.map((item) => ({ ...item, active: item.href === href }))}
    />
  );
}
