import "server-only";

import { Resend } from "resend";

import { createAdminClient } from "@/lib/supabase/admin";

// 뉴스레터 받는 사람 목록 (Resend 세그먼트)
// 구독 정보의 기준은 우리 DB(newsletters)예요. Resend 쪽은 Broadcast를 보내기 위한 사본이에요.
// - 구독·취소·삭제할 때마다 바로 맞춰요. (syncContact · removeContact)
// - 발송 직전에 DB 전체와 한 번 더 맞춰요. (syncAllContacts · 처음 300명도 이걸로 올라가요)
// - Resend 메일의 수신거부 링크로 취소하면 웹훅(app/resend/webhook)이 DB를 바꿔요.
//
// 필요한 환경변수: RESEND_API_KEY(전체 권한 키), RESEND_NEWSLETTER_SEGMENT_ID

type ResendResult<T> = { data: T; error: null } | { data: null; error: { name: string; message: string } };

export function getSegmentId(): string | null {
  return process.env.RESEND_NEWSLETTER_SEGMENT_ID || null;
}

export function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY가 없습니다.");
  return new Resend(apiKey);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resend 요청. 요청이 너무 많다고 하면 잠깐 쉬었다가 다시 보내요. */
async function call<T>(request: () => Promise<ResendResult<T>>): Promise<ResendResult<T>> {
  for (let attempt = 0; ; attempt++) {
    const result = await request();
    if (result.error?.name !== "rate_limit_exceeded" || attempt >= 4) return result;
    await sleep(1000 * (attempt + 1));
  }
}

/**
 * 한 사람을 받는 사람 목록에 맞춰요. (subscribed: false면 수신 거부로 표시)
 * 세그먼트에 없으면 넣고, 다른 곳에 이미 있는 연락처면 세그먼트에 추가해요.
 * 설정이 없으면 아무것도 하지 않아요.
 */
export async function syncContact(email: string, subscribed: boolean): Promise<void> {
  const segmentId = getSegmentId();
  if (!segmentId) return;
  const resend = getResend();

  if (subscribed) {
    const created = await call(() =>
      resend.contacts.create({ email, unsubscribed: false, segments: [{ id: segmentId }] }),
    );
    if (!created.error) return;
  }

  // 이미 있는 연락처 → 수신 상태를 바꾸고 세그먼트에 넣어요.
  const updated = await call(() => resend.contacts.update({ email, unsubscribed: !subscribed }));
  if (updated.error) {
    if (!subscribed && updated.error.name === "not_found") return; // 목록에 없으면 거부할 것도 없어요
    throw new Error(`Resend 연락처 수정 실패: ${updated.error.message}`);
  }
  if (subscribed) {
    const added = await call(() => resend.contacts.segments.add({ email, segmentId }));
    // 이미 세그먼트에 있으면 오류가 나도 괜찮아요.
    if (added.error && added.error.name !== "validation_error") {
      throw new Error(`Resend 세그먼트 추가 실패: ${added.error.message}`);
    }
  }
}

/** 구독자 정보를 지우면 Resend 연락처도 지워요. */
export async function removeContact(email: string): Promise<void> {
  if (!getSegmentId()) return;
  const resend = getResend();
  const removed = await call(() => resend.contacts.remove({ email }));
  if (removed.error && removed.error.name !== "not_found") {
    throw new Error(`Resend 연락처 삭제 실패: ${removed.error.message}`);
  }
}

/** 실패해도 구독·취소는 이미 끝난 뒤라 기록만 남겨요. 발송 전에 syncAllContacts가 다시 맞춰요. */
export function syncContactQuietly(email: string, subscribed: boolean) {
  return syncContact(email, subscribed).catch((error) =>
    console.error("Resend 구독자 목록 맞추기 실패:", email, error),
  );
}

// ==========================================================
// 전체 맞추기 (발송 직전 · 관리자 "구독자 맞추기" 버튼)
// ==========================================================

export type SyncAllResult = {
  added: number; // Resend에 새로 넣은 사람
  unsubscribed: number; // Resend에서 수신 거부로 바꾼 사람 (DB에서 취소됨)
  removed: number; // Resend에서 지운 사람 (DB에서 삭제됨)
  cancelledFromResend: string[]; // Resend 수신거부 링크로 취소했는데 DB에 반영이 안 됐던 사람 → DB도 취소
  failed: number;
  remaining: number; // 시간이 모자라 다음에 할 사람 (0이 아니면 한 번 더 눌러야 해요)
  recipients: number; // 맞춘 뒤 받을 사람 수
};

type DbSubscriber = { email: string; status: "구독중" | "구독취소"; agree_ads: boolean };

async function getDbSubscribers(): Promise<Map<string, DbSubscriber>> {
  const supabase = createAdminClient();
  const rows = new Map<string, DbSubscriber>();
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("newsletters")
      .select("email, status, agree_ads")
      .order("created_at", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`구독자 조회 실패: ${error.message}`);
    for (const row of data as DbSubscriber[]) rows.set(row.email.toLowerCase(), row);
    if (data.length < PAGE) return rows;
  }
}

async function getSegmentContacts(segmentId: string) {
  const resend = getResend();
  const contacts = new Map<string, { email: string; unsubscribed: boolean }>();
  let after: string | undefined;
  for (;;) {
    const page = await call(() =>
      resend.contacts.list({ segmentId, limit: 100, ...(after ? { after } : {}) }),
    );
    if (page.error) throw new Error(`Resend 연락처 조회 실패: ${page.error.message}`);
    for (const c of page.data.data) {
      contacts.set(c.email.toLowerCase(), { email: c.email, unsubscribed: c.unsubscribed });
    }
    if (!page.data.has_more || page.data.data.length === 0) return contacts;
    after = page.data.data.at(-1)!.id;
  }
}

/** 받을 사람 = DB에서 "구독중"이고 광고성 정보 수신에 동의한 사람 */
const isRecipient = (row: DbSubscriber | undefined) => row?.status === "구독중" && row.agree_ads;

/**
 * DB와 Resend 세그먼트를 똑같이 맞춰요.
 * @param onResendUnsubscribe Resend에서 수신 거부했는데 DB는 "구독중"인 사람을 DB에서 취소하는 함수
 * @param deadline 이 시각(ms)이 지나면 멈추고 remaining으로 알려줘요. (서버 함수 시간 제한)
 */
export async function syncAllContacts(
  onResendUnsubscribe: (email: string) => Promise<void>,
  deadline: number,
): Promise<SyncAllResult> {
  const segmentId = getSegmentId();
  if (!segmentId) throw new Error("RESEND_NEWSLETTER_SEGMENT_ID가 없습니다.");
  const resend = getResend();

  const [db, contacts] = await Promise.all([getDbSubscribers(), getSegmentContacts(segmentId)]);
  const result: SyncAllResult = {
    added: 0,
    unsubscribed: 0,
    removed: 0,
    cancelledFromResend: [],
    failed: 0,
    remaining: 0,
    recipients: 0,
  };

  // 1) Resend에서 수신 거부했는데 DB는 아직 "구독중" (웹훅을 놓친 경우) → DB도 취소
  for (const [key, contact] of contacts) {
    if (contact.unsubscribed && isRecipient(db.get(key))) {
      await onResendUnsubscribe(contact.email);
      db.get(key)!.status = "구독취소";
      result.cancelledFromResend.push(contact.email);
    }
  }

  // 2) 할 일 만들기
  const jobs: Array<() => Promise<"added" | "unsubscribed" | "removed">> = [];
  for (const [key, contact] of contacts) {
    const row = db.get(key);
    if (!row) {
      jobs.push(async () => {
        const r = await call(() => resend.contacts.remove({ email: contact.email }));
        if (r.error && r.error.name !== "not_found") throw new Error(r.error.message);
        return "removed";
      });
    } else if (!isRecipient(row) && !contact.unsubscribed) {
      jobs.push(async () => {
        const r = await call(() => resend.contacts.update({ email: contact.email, unsubscribed: true }));
        if (r.error) throw new Error(r.error.message);
        return "unsubscribed";
      });
    }
  }
  for (const [key, row] of db) {
    if (isRecipient(row) && !contacts.has(key)) {
      jobs.push(async () => {
        await syncContact(row.email, true);
        return "added";
      });
    }
  }

  // 3) 차례대로 처리 (Resend는 1초에 요청 수가 정해져 있어요)
  for (let i = 0; i < jobs.length; i++) {
    if (Date.now() > deadline) {
      result.remaining = jobs.length - i;
      break;
    }
    try {
      const key = await jobs[i]();
      result[key]++;
    } catch (error) {
      result.failed++;
      console.error("Resend 구독자 맞추기 실패:", error);
    }
    await sleep(150);
  }

  result.recipients = [...db.values()].filter(isRecipient).length;
  return result;
}
