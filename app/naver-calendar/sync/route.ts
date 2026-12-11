import { timingSafeEqual } from "node:crypto";

import { type NextRequest, NextResponse } from "next/server";

import { syncSharedCalendar } from "@/lib/naver/shared-calendar";

// 네이버 공유 캘린더에 새 대회 접수 시작일 넣기 (Vercel 예약 작업이 하루 한 번 불러요 → vercel.json)
// 관리자 페이지(/admin/naver-calendar)의 "지금 넣기" 버튼도 같은 일을 해요.
export const maxDuration = 300;

// Vercel이 CRON_SECRET 환경 변수를 Authorization 헤더에 넣어 보내요. 다른 사람은 실행할 수 없어요.
function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) return new NextResponse(null, { status: 401 });

  try {
    const result = await syncSharedCalendar(Date.now());
    console.log("네이버 공유 캘린더 동기화:", result);
    const ok = result.status === "done" && result.failed === 0;
    return NextResponse.json(result, { status: ok ? 200 : 500 });
  } catch (error) {
    console.error("네이버 공유 캘린더 동기화 실패:", error);
    return new NextResponse(null, { status: 500 });
  }
}
