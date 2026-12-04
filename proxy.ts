import { NextResponse, type NextRequest } from "next/server";

import { getMonthSummaries, getRunningMarathons } from "@/lib/marathons";

// Cache Components에서는 페이지 안의 notFound()가 응답을 이미 200으로 보낸 뒤 실행돼요.
// (검색엔진이 "소프트 404"로 분류) → 렌더링 전에 여기서 주소를 검사해 진짜 404를 돌려줍니다.

const VALID_MONTHS = new Set(getMonthSummaries().map((s) => s.month));
const VALID_SLUGS = new Set(getRunningMarathons().map((m) => m.slug));

// /marathon/ 바로 아래의 고정 페이지 (대회 slug로 쓰면 안 되는 단어)
const STATIC_PAGES = new Set(["open", "upcoming", "tba", "closed", "month", "search"]);

export const config = {
  // 이미지 폴더(/marathon/cover/)는 페이지가 아니라서 검사하지 않아요.
  matcher: ["/marathon/((?!cover/).+)", "/marathon-calendar"],
};

export function proxy(request: NextRequest) {
  // 예전 달력 주소: /marathon-calendar?month=2026-12 → 월별 페이지 (대회가 없는 달이면 전체 일정)
  // 나머지 예전 주소는 next.config.ts에 있어요.
  if (request.nextUrl.pathname === "/marathon-calendar") {
    const month = request.nextUrl.searchParams.get("month") ?? "";
    const path = VALID_MONTHS.has(month) ? `/marathon/month/${month}` : "/marathon";
    return NextResponse.redirect(new URL(path, request.url), 308);
  }

  // "/marathon/month/2026-12" → ["month", "2026-12"]
  const [first = "", second, ...rest] = request.nextUrl.pathname
    .split("/")
    .slice(2)
    .filter(Boolean);

  const valid =
    rest.length === 0 &&
    (first === "month"
      ? // 월별: /marathon/month/2026-12 (대회가 있는 달만)
        second !== undefined && VALID_MONTHS.has(second)
      : second === undefined &&
        // 고정 페이지 또는 대회 상세: /marathon/open, /marathon/대회slug
        (STATIC_PAGES.has(first) ? first !== "month" : VALID_SLUGS.has(first)));

  if (!valid) {
    // 어떤 라우트와도 맞지 않는 주소로 rewrite → Next.js가 not-found 페이지를 404 상태로 보여줘요.
    return NextResponse.rewrite(new URL("/_404", request.url));
  }

  return NextResponse.next();
}
