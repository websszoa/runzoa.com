import { after, type NextRequest, NextResponse } from "next/server";

import { sendUnsubscribedEmail } from "@/lib/email/unsubscribe";
import { cancelSubscription, newsletterIdSchema } from "@/lib/newsletter-unsubscribe";

// 지메일 같은 메일 앱의 "구독 취소" 버튼이 부르는 주소 (RFC 8058)
// 메일 앱은 POST로 취소해요. 사람이 직접 열면(GET) 취소하지 않고 확인 페이지로 보내요.

export async function POST(request: NextRequest) {
  const id = newsletterIdSchema.safeParse(request.nextUrl.searchParams.get("id"));
  const body = await request.formData().catch(() => null);
  if (!id.success || body?.get("List-Unsubscribe") !== "One-Click") {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const result = await cancelSubscription("id", id.data);
    if (result?.changed) {
      after(() =>
        sendUnsubscribedEmail(result.email, result.cancelledAt).catch((error) =>
          console.error("수신거부 결과 메일 발송 실패:", error),
        ),
      );
    }
    return new NextResponse(null, { status: result ? 200 : 404 });
  } catch (error) {
    console.error("뉴스레터 구독 취소 실패 (메일 앱):", error);
    return new NextResponse(null, { status: 500 });
  }
}

export function GET(request: NextRequest) {
  const url = new URL("/unsubscribe", request.nextUrl);
  url.search = request.nextUrl.search;
  return NextResponse.redirect(url);
}
