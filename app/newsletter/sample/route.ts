import { type NextRequest, NextResponse } from "next/server";

import { APP_SITE_URL } from "@/lib/constants";
import { SAMPLE_ISSUE, isSampleDateInRange, renderNewsletter } from "@/lib/email/newsletter-issue";

// /newsletter 페이지의 샘플 메일 (iframe으로 보여줘요)
// ?date=2026-12-14 → 그날 아침 9시에 보냈다면 어떤 대회가 들어가는지 보여줘요.
// 실제 발송과 같은 HTML이에요. (lib/email/newsletter-issue.ts)

export function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ?? "";
  if (!isSampleDateInRange(date)) return new NextResponse(null, { status: 404 });

  const html = renderNewsletter(
    SAMPLE_ISSUE,
    `${APP_SITE_URL}/mypage/newsletter`,
    Date.parse(`${date}T09:00:00+09:00`),
  )
    // 샘플 안의 링크는 새 창으로 열어요.
    .replace("<head>", '<head><base target="_blank">');

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
