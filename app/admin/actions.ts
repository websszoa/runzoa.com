"use server";

import { after } from "next/server";
import { z } from "zod";

import { checkAdmin } from "@/lib/auth/admin";
import { CONTACT_STATUSES, type ContactStatus } from "@/lib/contact";
import { sendContactReplyEmail } from "@/lib/email/contact-emails";
import { removeContact } from "@/lib/email/newsletter-contacts";
import { sendUnsubscribedEmail } from "@/lib/email/unsubscribe";
import { type DraftMarathon, getDraftMarathons } from "@/lib/marathons";
import { cancelSubscription } from "@/lib/newsletter-unsubscribe";

// 관리자 작업: 문의 답변·삭제, 구독 취소·삭제
// ⚠️ 주소만 알면 누구나 부를 수 있어서, 모든 함수가 맨 먼저 checkAdmin()으로 권한을 확인해요.

export type AdminActionResult =
  | { success: true; message: string }
  | { success: false; message: string };

const idSchema = z.guid();
const contactSchema = z.object({
  id: idSchema,
  status: z.enum(CONTACT_STATUSES),
  reply: z.string().trim().max(5000),
});

const NO_PERMISSION = fail("관리자 권한을 확인하지 못했습니다. 다시 로그인해 주세요.");
const BAD_INPUT = fail("입력 내용을 다시 확인해 주세요.");

/** 문의 저장. 답변을 새로 쓰거나 고치면 "처리완료"로 바꾸고 문의한 사람에게 메일을 보내요. */
export async function saveContact(
  id: string,
  status: ContactStatus,
  reply: string,
): Promise<AdminActionResult> {
  const admin = await checkAdmin();
  if (admin.status !== 200) return NO_PERMISSION;
  const input = contactSchema.safeParse({ id, status, reply });
  if (!input.success) return BAD_INPUT;

  const contacts = admin.supabase.from("contacts");
  const { data: contact, error: readError } = await contacts
    .select("name, user_email, type, title, reply")
    .eq("id", input.data.id)
    .maybeSingle();
  if (readError) return dbError("문의 조회", readError.message);
  if (!contact) return fail("이미 삭제된 문의입니다.");

  const newReply = input.data.reply || null;
  const replyChanged = newReply !== (contact.reply?.trim() || null);
  const shouldSend = replyChanged && newReply !== null;

  const { data: saved, error } = await admin.supabase
    .from("contacts")
    .update({
      status: shouldSend ? "처리완료" : input.data.status,
      ...(replyChanged && {
        reply: newReply,
        replied_at: newReply ? new Date().toISOString() : null,
      }),
    })
    .eq("id", input.data.id)
    .select("id")
    .maybeSingle();
  if (error) return dbError("문의 저장", error.message);
  if (!saved) return fail("이미 삭제된 문의입니다.");
  if (!shouldSend) return { success: true, message: "저장했습니다." };

  try {
    await sendContactReplyEmail({
      name: contact.name,
      email: contact.user_email,
      type: contact.type,
      title: contact.title,
      reply: newReply,
    });
    return { success: true, message: "답변을 저장하고 메일을 보냈습니다." };
  } catch (mailError) {
    console.error("문의 답변 메일 발송 실패:", mailError);
    return {
      success: true,
      message: "답변은 저장했지만 메일을 보내지 못했습니다. 이메일로 직접 보내 주세요.",
    };
  }
}

export async function deleteContact(id: string): Promise<AdminActionResult> {
  return deleteRow("contacts", id, "문의");
}

/** 구독자 삭제. Resend 받는 사람 목록에서도 지워요. */
export async function deleteSubscriber(id: string): Promise<AdminActionResult> {
  const admin = await checkAdmin();
  if (admin.status !== 200) return NO_PERMISSION;
  if (!idSchema.safeParse(id).success) return BAD_INPUT;

  const { data: row } = await admin.supabase
    .from("newsletters")
    .select("email")
    .eq("id", id)
    .maybeSingle();
  const result = await deleteRow("newsletters", id, "구독자");
  if (result.success && row?.email) {
    const email: string = row.email;
    after(() =>
      removeContact(email).catch((error) => console.error("Resend 연락처 삭제 실패:", error)),
    );
  }
  return result;
}

/**
 * 구독 취소. 본인 요청을 대신 처리하는 것이라 처리 결과를 메일로 알려줘요.
 * 반대로 "구독중"으로 되돌리는 기능은 없어요. (본인이 다시 동의해야 보낼 수 있어요)
 */
export async function cancelSubscriber(id: string): Promise<AdminActionResult> {
  const admin = await checkAdmin();
  if (admin.status !== 200) return NO_PERMISSION;
  if (!idSchema.safeParse(id).success) return BAD_INPUT;

  try {
    const result = await cancelSubscription("id", id);
    if (!result) return fail("이미 삭제된 구독자입니다.");
    if (!result.changed) return { success: true, message: "이미 취소된 구독입니다." };

    after(() =>
      sendUnsubscribedEmail(result.email, result.cancelledAt).catch((error) =>
        console.error("수신거부 결과 메일 발송 실패:", error),
      ),
    );
    return { success: true, message: "구독을 취소했습니다." };
  } catch (error) {
    return dbError("구독 취소", error);
  }
}

async function deleteRow(
  table: "contacts" | "newsletters",
  id: string,
  label: string,
): Promise<AdminActionResult> {
  const admin = await checkAdmin();
  if (admin.status !== 200) return NO_PERMISSION;
  if (!idSchema.safeParse(id).success) return BAD_INPUT;

  // 이미 지워진 항목이어도 결과는 같아서 성공으로 봐요.
  const { error } = await admin.supabase.from(table).delete().eq("id", id);
  if (error) return dbError(`${label} 삭제`, error.message);
  return { success: true, message: `${label} 정보를 삭제했습니다.` };
}

function fail(message: string): AdminActionResult {
  return { success: false, message };
}

function dbError(label: string, error: unknown): AdminActionResult {
  console.error(`${label} 실패:`, error);
  return fail("처리하지 못했습니다. 잠시 후 다시 시도해 주세요.");
}

/** 메인 "작성 중인 대회" 섹션 (관리자만 받아요 · 비회원 페이지에는 목록이 들어가지 않아요) */
export async function getDraftMarathonList(): Promise<DraftMarathon[] | null> {
  const admin = await checkAdmin();
  if (admin.status !== 200) return null;
  return getDraftMarathons();
}
