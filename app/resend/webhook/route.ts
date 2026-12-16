import { after, type NextRequest, NextResponse } from "next/server";

import { getResend, getSegmentId } from "@/lib/email/newsletter-contacts";
import { sendUnsubscribedEmail } from "@/lib/email/unsubscribe";
import { cancelSubscription } from "@/lib/newsletter-unsubscribe";

// Resend 웹훅: 뉴스레터(Broadcast) 메일에서 수신 거부하면 우리 DB도 "구독취소"로 바꿔요.
// Resend 대시보드 → Webhooks에 https://runzoa.com/resend/webhook 을 등록하고
// contact.updated, email.complained 이벤트를 고른 뒤, Signing secret을 RESEND_WEBHOOK_SECRET에 넣어요.
// 우리 사이트에서 취소해도 Resend가 contact.updated를 보내는데, 이미 취소된 상태라 아무 일도 안 일어나요.

export async function POST(request: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    console.error("RESEND_WEBHOOK_SECRET이 없어서 웹훅을 받을 수 없습니다.");
    return new NextResponse(null, { status: 500 });
  }

  // 서명을 확인하려면 받은 글자 그대로가 필요해요. (JSON으로 바꾸기 전)
  const payload = await request.text();
  let event;
  try {
    event = getResend().webhooks.verify({
      payload,
      headers: {
        id: request.headers.get("svix-id") ?? "",
        timestamp: request.headers.get("svix-timestamp") ?? "",
        signature: request.headers.get("svix-signature") ?? "",
      },
      webhookSecret: secret,
    });
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  let email: string | null = null;
  let notify = false;
  if (event.type === "contact.updated") {
    // 뉴스레터 세그먼트의 연락처가 수신 거부로 바뀐 경우만
    const segmentId = getSegmentId();
    if (event.data.unsubscribed && (!segmentId || event.data.segment_ids.includes(segmentId))) {
      email = event.data.email;
      notify = true; // 수신거부 처리 결과를 알려야 해요. (정보통신망법)
    }
  } else if (event.type === "email.complained" && event.data.broadcast_id) {
    // 뉴스레터를 스팸으로 신고하면 더 보내지 않아요. (다시 메일을 보내지 않아요)
    email = event.data.to[0] ?? null;
  }
  if (!email) return new NextResponse(null, { status: 200 });

  try {
    const result = await cancelSubscription("email", email.toLowerCase());
    if (result?.changed && notify) {
      after(() =>
        sendUnsubscribedEmail(result.email, result.cancelledAt).catch((error) =>
          console.error("수신거부 결과 메일 발송 실패:", error),
        ),
      );
    }
    return new NextResponse(null, { status: 200 });
  } catch (error) {
    // 실패로 답하면 Resend가 나중에 다시 보내줘요.
    console.error("뉴스레터 구독 취소 실패 (Resend 웹훅):", error);
    return new NextResponse(null, { status: 500 });
  }
}
