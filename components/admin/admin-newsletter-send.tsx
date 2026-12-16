"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { Eye, FlaskConical, LoaderCircle, RefreshCw, Send } from "lucide-react";
import { toast } from "sonner";

import {
  type SendStatus,
  getSendStatus,
  previewNewsletter,
  sendNewsletter,
  sendTestNewsletter,
  syncNewsletterSubscribers,
} from "@/app/admin/newsletter/send/actions";
import { MemberPanel, formatKoreanDate } from "@/components/member/member-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { NewsletterIssue } from "@/lib/email/newsletter-issue";
import { cn } from "@/lib/utils";

// 뉴스레터 발송 (/admin/newsletter/send)
// 작성 → 미리보기 → 나에게 테스트 발송 → 전체 발송 (Resend Broadcast)
// 쓰던 내용은 이 브라우저에 저장돼요. (새로고침해도 남아요)

const DRAFT_KEY = "runzoa-newsletter-draft";
const EMPTY: NewsletterIssue = {
  subject: "",
  previewText: "",
  body: "",
  includeUpcoming: true,
  includeClosing: true,
};

const format = (count: number) => count.toLocaleString("ko-KR");
const BRAND_BUTTON = "h-10 rounded-lg bg-brand px-4 nanum-bold text-brand-foreground hover:bg-brand/90";
const OUTLINE_BUTTON = "h-10 rounded-lg nanum-bold";

const BROADCAST_STATUS: Record<SendStatus["broadcasts"][number]["status"], string> = {
  draft: "임시저장",
  queued: "보내는 중",
  sent: "발송 완료",
};

export function AdminNewsletterSend() {
  const [status, setStatus] = useState<SendStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [issue, setIssue] = useState<NewsletterIssue>(EMPTY);
  const [preview, setPreview] = useState<{ subject: string; html: string; races: number } | null>(null);
  const [pending, startTransition] = useTransition();
  const [working, setWorking] = useState<string | null>(null); // 지금 하는 일 (버튼에 표시)

  const load = useCallback(async () => {
    const result = await getSendStatus();
    if (result.ok) {
      setStatus(result.data);
      setError(null);
    } else setError(result.message);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 화면이 뜬 뒤에만 읽을 수 있어요
      if (saved) setIssue({ ...EMPTY, ...JSON.parse(saved) });
    } catch {}
    void load();
  }, [load]);

  const update = <K extends keyof NewsletterIssue>(key: K, value: NewsletterIssue[K]) => {
    setIssue((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    setPreview(null);
  };

  const run = (label: string, task: () => Promise<void>) =>
    startTransition(async () => {
      setWorking(label);
      try {
        await task();
      } finally {
        setWorking(null);
      }
    });

  const showPreview = () =>
    run("preview", async () => {
      const result = await previewNewsletter(issue);
      if (!result.ok) return void toast.error(result.message);
      setPreview(result.data);
    });

  const sendTest = () =>
    run("test", async () => {
      const result = await sendTestNewsletter(issue);
      if (!result.ok) return void toast.error(result.message);
      toast.success(`${result.data.to}로 테스트 메일을 보냈어요.`);
    });

  const sync = () =>
    run("sync", async () => {
      const result = await syncNewsletterSubscribers();
      if (!result.ok) return void toast.error(result.message);
      const r = result.data;
      const changes = [
        r.added && `추가 ${format(r.added)}명`,
        r.unsubscribed && `수신 거부 ${format(r.unsubscribed)}명`,
        r.removed && `삭제 ${format(r.removed)}명`,
        r.cancelledFromResend.length && `Resend에서 취소한 ${format(r.cancelledFromResend.length)}명 DB 반영`,
      ].filter(Boolean);
      if (r.failed) toast.error(`${format(r.failed)}명을 맞추지 못했어요. 다시 눌러 주세요.`);
      else if (r.remaining) toast.message(`남은 ${format(r.remaining)}명은 한 번 더 눌러 주세요.`);
      else
        toast.success(
          changes.length
            ? `맞췄어요: ${changes.join(" · ")} (받을 사람 ${format(r.recipients)}명)`
            : `이미 맞춰져 있어요. (받을 사람 ${format(r.recipients)}명)`,
        );
      await load();
    });

  const sendAll = () =>
    run("send", async () => {
      if (!status) return;
      const subject = preview?.subject ?? issue.subject;
      if (
        !window.confirm(
          `구독자 ${format(status.recipients)}명에게 보낼까요?\n\n제목: ${subject}\n\n보낸 뒤에는 취소할 수 없어요. 테스트 메일로 먼저 확인했는지 다시 봐 주세요.`,
        )
      )
        return;
      toast.message("받는 사람 목록을 맞추고 보내는 중이에요. 처음에는 1~2분 걸려요.");
      const result = await sendNewsletter(issue, status.recipients);
      if (!result.ok) {
        toast.error(result.message);
      } else {
        toast.success(`${format(result.data.recipients)}명에게 보냈어요.`);
        setIssue(EMPTY);
        setPreview(null);
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {}
      }
      await load();
    });

  const ready = status?.segmentReady ?? false;

  return (
    <MemberPanel
      id="admin-newsletter-send"
      title="뉴스레터 발송"
      description="구독 중이고 광고성 정보 수신에 동의한 사람에게 Resend Broadcast로 보내요. 제목 앞의 (광고)와 맨 아래 보낸 곳·수신거부 안내는 자동으로 들어가요."
    >
      {error ? (
        <p className="py-6 nanum-regular text-sm text-destructive">{error}</p>
      ) : !status ? (
        <div className="space-y-3 py-6">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-6 w-1/3" />
        </div>
      ) : (
        <>
          {/* 설정 · 받을 사람 */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b py-5">
            <dl className="flex flex-wrap gap-x-8 gap-y-2 nanum-regular text-xs text-muted-foreground">
              <div>
                <dt>받을 사람</dt>
                <dd className="mt-1 nanum-bold text-[15px] text-foreground tabular-nums">
                  {format(status.recipients)}명
                </dd>
              </div>
              <Setting label="Resend 세그먼트" ready={status.segmentReady} />
              <Setting label="수신거부 웹훅" ready={status.webhookReady} />
            </dl>
            <Button
              type="button"
              variant="outline"
              onClick={sync}
              disabled={pending || !ready}
              className={OUTLINE_BUTTON}
            >
              {working === "sync" ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw aria-hidden="true" />
              )}
              구독자 맞추기
            </Button>
          </div>
          {!ready && (
            <p className="border-b py-4 nanum-regular text-sm text-amber-700">
              Resend에서 세그먼트를 만들고 RESEND_NEWSLETTER_SEGMENT_ID 환경변수를 넣어야 보낼 수 있어요.
            </p>
          )}

          {/* 작성 */}
          <div className="space-y-4 border-b py-5">
            <Field label="제목" htmlFor="newsletter-subject" hint="(광고)는 자동으로 붙어요.">
              <Input
                id="newsletter-subject"
                value={issue.subject}
                onChange={(e) => update("subject", e.target.value)}
                maxLength={80}
                placeholder="이번 주 접수 시작하는 마라톤 모아봤어요 🏃"
                className="h-10 rounded-lg px-3 nanum-regular"
              />
            </Field>
            <Field
              label="미리보기 문구"
              htmlFor="newsletter-preview-text"
              hint="메일 목록에서 제목 옆에 보이는 한 줄이에요."
            >
              <Input
                id="newsletter-preview-text"
                value={issue.previewText}
                onChange={(e) => update("previewText", e.target.value)}
                maxLength={120}
                placeholder="놓치기 쉬운 접수 일정, 런조아가 챙겨드려요."
                className="h-10 rounded-lg px-3 nanum-regular"
              />
            </Field>
            <Field label="본문" htmlFor="newsletter-body" hint="빈 줄로 문단을 나눠요. 대회 목록은 본문 아래에 붙어요.">
              <Textarea
                id="newsletter-body"
                value={issue.body}
                onChange={(e) => update("body", e.target.value)}
                maxLength={5000}
                rows={8}
                placeholder={"안녕하세요, 런조아예요!\n\n이번 주에 접수가 시작되는 대회를 정리했어요."}
                className="rounded-lg px-3 py-2 nanum-regular leading-6"
              />
            </Field>
            <div className="flex flex-wrap gap-x-6 gap-y-2 nanum-regular text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <Checkbox
                  checked={issue.includeUpcoming}
                  onCheckedChange={(checked) => update("includeUpcoming", checked === true)}
                />
                2주 안에 접수 시작하는 대회 넣기
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <Checkbox
                  checked={issue.includeClosing}
                  onCheckedChange={(checked) => update("includeClosing", checked === true)}
                />
                1주 안에 접수 마감하는 대회 넣기
              </label>
            </div>
          </div>

          {/* 버튼 */}
          <div className="flex flex-wrap justify-end gap-2 border-b py-5">
            <Button type="button" variant="outline" onClick={showPreview} disabled={pending} className={OUTLINE_BUTTON}>
              {working === "preview" ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Eye aria-hidden="true" />}
              미리보기
            </Button>
            <Button type="button" variant="outline" onClick={sendTest} disabled={pending} className={OUTLINE_BUTTON}>
              {working === "test" ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <FlaskConical aria-hidden="true" />
              )}
              나에게 테스트 발송
            </Button>
            <Button
              type="button"
              onClick={sendAll}
              disabled={pending || !ready || status.recipients === 0}
              className={BRAND_BUTTON}
            >
              {working === "send" ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
              {format(status.recipients)}명에게 보내기
            </Button>
          </div>
          <p className="pt-3 nanum-regular text-xs text-muted-foreground">
            테스트 메일은 {status.adminEmail ?? "관리자 이메일"}로 가요. 밤 9시~아침 8시에는 전체 발송을 할 수 없어요.
          </p>

          {/* 미리보기 */}
          {preview && (
            <div className="mt-5 space-y-2">
              <p className="nanum-bold text-sm">
                {preview.subject}
                <span className="ml-2 nanum-regular text-xs text-muted-foreground">
                  대회 {format(preview.races)}개
                </span>
              </p>
              <iframe
                title="뉴스레터 미리보기"
                srcDoc={preview.html}
                sandbox=""
                className="h-[640px] w-full rounded-lg border bg-white"
              />
            </div>
          )}

          {/* 발송 기록 */}
          <div className="mt-8">
            <h3 className="nanum-bold text-sm">최근 발송 기록</h3>
            {status.broadcastError ? (
              <p className="py-4 nanum-regular text-sm text-destructive">
                발송 기록을 불러오지 못했어요: {status.broadcastError}
              </p>
            ) : status.broadcasts.length === 0 ? (
              <p className="py-4 nanum-regular text-sm text-muted-foreground">아직 보낸 뉴스레터가 없어요.</p>
            ) : (
              <ul className="divide-y">
                {status.broadcasts.map((b) => (
                  <li key={b.id} className="flex items-center gap-3 py-3 nanum-regular text-sm">
                    <Badge
                      variant="outline"
                      className={cn(
                        "shrink-0 nanum-regular",
                        b.status === "sent" &&
                          "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                      )}
                    >
                      {BROADCAST_STATUS[b.status]}
                    </Badge>
                    <span className="min-w-0 flex-1 truncate">{b.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatKoreanDate(b.sentAt ?? b.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </MemberPanel>
  );
}

function Setting({ label, ready }: { label: string; ready: boolean }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="mt-1 flex items-center gap-1.5 nanum-bold text-[15px] text-foreground">
        <span className={cn("size-2 rounded-full", ready ? "bg-emerald-500" : "bg-gray-400")} aria-hidden="true" />
        {ready ? "설정됨" : "설정 필요"}
      </dd>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="nanum-bold text-sm">
        {label}
      </label>
      {children}
      <p className="nanum-regular text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
