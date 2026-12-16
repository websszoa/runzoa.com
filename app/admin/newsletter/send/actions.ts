"use server";

import { after } from "next/server";

import { checkAdmin } from "@/lib/auth/admin";
import { APP_EMAIL, APP_SITE_URL } from "@/lib/constants";
import {
  type SyncAllResult,
  getResend,
  getSegmentId,
  syncAllContacts,
} from "@/lib/email/newsletter-contacts";
import {
  type NewsletterIssue,
  RESEND_UNSUBSCRIBE_URL,
  countRaces,
  newsletterIssueSchema,
  newsletterSubject,
  renderNewsletter,
} from "@/lib/email/newsletter-issue";
import { DEFAULT_FROM, sendEmail } from "@/lib/email/send-email";
import { sendUnsubscribedEmail } from "@/lib/email/unsubscribe";
import { cancelSubscription } from "@/lib/newsletter-unsubscribe";
import { createAdminClient } from "@/lib/supabase/admin";

// 뉴스레터 발송 (/admin/newsletter/send)
// ⚠️ 주소만 알면 누구나 부를 수 있어서, 모든 함수가 맨 먼저 checkAdmin()으로 권한을 확인해요.
// 발송 순서: DB와 Resend 받는 사람 목록 맞추기 → Resend Broadcast로 세그먼트 전체에 발송

type Result<T> = { ok: true; data: T } | { ok: false; message: string };

const NO_PERMISSION = {
  ok: false,
  message: "관리자 권한을 확인하지 못했습니다. 다시 로그인해 주세요.",
} as const;

// 서버 함수 시간 제한(page.tsx의 maxDuration = 300초)보다 먼저 멈춰요.
const SYNC_TIME_LIMIT = 200_000;

export type BroadcastSummary = {
  id: string;
  name: string;
  status: "draft" | "sent" | "queued";
  createdAt: string;
  sentAt: string | null;
};

export type SendStatus = {
  segmentReady: boolean; // RESEND_NEWSLETTER_SEGMENT_ID
  webhookReady: boolean; // RESEND_WEBHOOK_SECRET
  recipients: number; // DB 기준 받을 사람 (구독중 + 광고성 정보 동의)
  adminEmail: string | null; // 테스트 메일 받을 주소
  broadcasts: BroadcastSummary[];
  broadcastError: string | null;
};

export async function getSendStatus(): Promise<Result<SendStatus>> {
  const admin = await checkAdmin();
  if (admin.status !== 200) return NO_PERMISSION;

  try {
    const recipients = await countRecipients();
    const segmentReady = Boolean(getSegmentId());
    let broadcasts: BroadcastSummary[] = [];
    let broadcastError: string | null = null;
    if (segmentReady) {
      const list = await getResend().broadcasts.list({ limit: 10 });
      if (list.error) broadcastError = list.error.message;
      else
        broadcasts = list.data.data.map((b) => ({
          id: b.id,
          name: b.name,
          status: b.status,
          createdAt: b.created_at,
          sentAt: b.sent_at,
        }));
    }
    return {
      ok: true,
      data: {
        segmentReady,
        webhookReady: Boolean(process.env.RESEND_WEBHOOK_SECRET),
        recipients,
        adminEmail: admin.user.email ?? null,
        broadcasts,
        broadcastError,
      },
    };
  } catch (error) {
    console.error("뉴스레터 발송 상태 조회 실패:", error);
    return { ok: false, message: "상태를 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

/** 미리보기 HTML (수신거부 링크는 마이페이지로) */
export async function previewNewsletter(
  issue: NewsletterIssue,
): Promise<Result<{ subject: string; html: string; races: number }>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  const input = newsletterIssueSchema.safeParse(issue);
  if (!input.success) return { ok: false, message: input.error.issues[0].message };
  return {
    ok: true,
    data: {
      subject: newsletterSubject(input.data.subject),
      html: renderNewsletter(input.data, `${APP_SITE_URL}/mypage/newsletter`),
      races: countRaces(input.data),
    },
  };
}

/** 로그인한 관리자에게 1통 보내요. (일반 메일 한도에서 1통 빠져요) */
export async function sendTestNewsletter(issue: NewsletterIssue): Promise<Result<{ to: string }>> {
  const admin = await checkAdmin();
  if (admin.status !== 200) return NO_PERMISSION;
  const input = newsletterIssueSchema.safeParse(issue);
  if (!input.success) return { ok: false, message: input.error.issues[0].message };
  const to = admin.user.email;
  if (!to) return { ok: false, message: "관리자 계정에 이메일이 없어요." };

  try {
    await sendEmail({
      to,
      replyTo: APP_EMAIL,
      subject: `[테스트] ${newsletterSubject(input.data.subject)}`,
      html: renderNewsletter(input.data, `${APP_SITE_URL}/mypage/newsletter`),
    });
    return { ok: true, data: { to } };
  } catch (error) {
    console.error("뉴스레터 테스트 발송 실패:", error);
    return { ok: false, message: "테스트 메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

/** DB와 Resend 받는 사람 목록 맞추기 (처음에는 구독자 전체가 올라가서 1~2분 걸려요) */
export async function syncNewsletterSubscribers(): Promise<Result<SyncAllResult>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  if (!getSegmentId()) return { ok: false, message: "RESEND_NEWSLETTER_SEGMENT_ID 환경변수를 먼저 넣어 주세요." };
  try {
    return { ok: true, data: await syncAllContacts(cancelFromResend, Date.now() + SYNC_TIME_LIMIT) };
  } catch (error) {
    console.error("Resend 구독자 맞추기 실패:", error);
    return { ok: false, message: "구독자 목록을 맞추지 못했어요. Resend API 키 권한(전체 권한)을 확인해 주세요." };
  }
}

/**
 * 전체 발송. 받는 사람 목록을 먼저 맞추고, 다 맞춰졌을 때만 보내요.
 * @param expectedRecipients 확인 창에서 본 인원 (그 사이에 바뀌면 다시 확인받아요)
 */
export async function sendNewsletter(
  issue: NewsletterIssue,
  expectedRecipients: number,
): Promise<Result<{ recipients: number }>> {
  if ((await checkAdmin()).status !== 200) return NO_PERMISSION;
  const input = newsletterIssueSchema.safeParse(issue);
  if (!input.success) return { ok: false, message: input.error.issues[0].message };
  const segmentId = getSegmentId();
  if (!segmentId) return { ok: false, message: "RESEND_NEWSLETTER_SEGMENT_ID 환경변수를 먼저 넣어 주세요." };
  if (isNightTime()) {
    return {
      ok: false,
      message: "밤 9시부터 아침 8시까지는 광고성 메일을 보낼 수 없어요. (정보통신망법)",
    };
  }

  const subject = newsletterSubject(input.data.subject);
  const resend = getResend();

  try {
    // 같은 제목을 10분 안에 또 보내지 않아요. (버튼을 두 번 누른 경우)
    const recent = await resend.broadcasts.list({ limit: 10 });
    if (recent.error) throw new Error(recent.error.message);
    const tenMinutesAgo = Date.now() - 10 * 60_000;
    if (
      recent.data.data.some(
        (b) => b.name === subject && b.status !== "draft" && Date.parse(b.created_at) > tenMinutesAgo,
      )
    ) {
      return { ok: false, message: "같은 제목의 뉴스레터를 방금 보냈어요. 발송 기록을 확인해 주세요." };
    }

    const sync = await syncAllContacts(cancelFromResend, Date.now() + SYNC_TIME_LIMIT);
    if (sync.remaining > 0 || sync.failed > 0) {
      return {
        ok: false,
        message: `받는 사람 목록을 다 맞추지 못해서 보내지 않았어요. (남은 ${sync.remaining}명 · 실패 ${sync.failed}명) 다시 눌러 주세요.`,
      };
    }
    if (sync.recipients !== expectedRecipients) {
      return {
        ok: false,
        message: `그 사이 받는 사람이 ${sync.recipients.toLocaleString("ko-KR")}명으로 바뀌었어요. 확인하고 다시 보내 주세요.`,
      };
    }
    if (sync.recipients === 0) return { ok: false, message: "받을 사람이 없어요." };

    const created = await resend.broadcasts.create({
      segmentId,
      name: subject,
      from: process.env.RESEND_FROM_EMAIL || DEFAULT_FROM,
      replyTo: APP_EMAIL,
      subject,
      html: renderNewsletter(input.data, RESEND_UNSUBSCRIBE_URL),
      send: true,
    });
    if (created.error) throw new Error(created.error.message);
    return { ok: true, data: { recipients: sync.recipients } };
  } catch (error) {
    console.error("뉴스레터 발송 실패:", error);
    return { ok: false, message: "뉴스레터를 보내지 못했어요. 발송 기록을 확인한 뒤 다시 시도해 주세요." };
  }
}

async function countRecipients(): Promise<number> {
  const { count, error } = await createAdminClient()
    .from("newsletters")
    .select("id", { count: "exact", head: true })
    .eq("status", "구독중")
    .eq("agree_ads", true);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Resend에서 수신 거부했는데 DB에 반영이 안 된 사람 → DB 취소 + 처리 결과 메일 */
async function cancelFromResend(email: string) {
  const result = await cancelSubscription("email", email.toLowerCase());
  if (result?.changed) {
    after(() =>
      sendUnsubscribedEmail(result.email, result.cancelledAt).catch((error) =>
        console.error("수신거부 결과 메일 발송 실패:", error),
      ),
    );
  }
}

/** 한국 시간 밤 9시 ~ 아침 8시 */
function isNightTime(now = new Date()): boolean {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Seoul" }).format(now),
  );
  return hour >= 21 || hour < 8;
}
