import { timingSafeEqual } from "node:crypto";

import { type NextRequest, NextResponse } from "next/server";

import {
  deleteFinishedAlerts,
  isAlertKind,
  sendRegistrationAlerts,
} from "@/lib/toss/registration-alerts";

// 접수 알림 발송 (Vercel 예약 작업이 하루에 한 번씩 불러요 → vercel.json)
// - /toss/send-alerts/tomorrow: 한국 시간 저녁 7시, 내일 접수를 시작하는 대회
// - /toss/send-alerts/today:    한국 시간 아침 8시, 오늘 접수를 시작하는 대회
export const maxDuration = 300;

// Vercel이 CRON_SECRET 환경 변수를 Authorization 헤더에 넣어 보내요. 다른 사람은 실행할 수 없어요.
function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ kind: string }> },
) {
  if (!isAuthorized(request)) return new NextResponse(null, { status: 401 });

  const { kind } = await params;
  if (!isAlertKind(kind)) return new NextResponse(null, { status: 404 });

  try {
    const now = Date.now();
    const result = await sendRegistrationAlerts(kind, now);
    if (kind === "today") await deleteFinishedAlerts(now);
    console.log(`토스 접수 알림 발송 (${kind}):`, result);
    return NextResponse.json(result, { status: result.failed > 0 ? 500 : 200 });
  } catch (error) {
    console.error(`토스 접수 알림 작업 실패 (${kind}):`, error);
    return new NextResponse(null, { status: 500 });
  }
}
