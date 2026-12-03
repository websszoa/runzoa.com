"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CircleAlert, MailCheck, MailX } from "lucide-react";

import { unsubscribeById } from "@/app/unsubscribe/actions";
import { UnsubscribeResult } from "@/components/newsletter/unsubscribe-result";
import { Button } from "@/components/ui/button";
import { APP_EMAIL, APP_ENG_NAME, APP_NAME } from "@/lib/constants";

// 메일 링크로 들어온 사람의 구독 취소 화면 (로그인 필요 없음 · 한글과 영문을 같이 써요)

export function UnsubscribeCard({ id }: { id: string | null }) {
  const [cancelledAt, setCancelledAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleUnsubscribe = () => {
    if (!id) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await unsubscribeById(id);
        if (result.success) setCancelledAt(result.cancelledAt);
        else setError(result.message);
      } catch {
        setError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  const Icon = !id ? CircleAlert : cancelledAt ? MailCheck : MailX;

  return (
    <section
      aria-labelledby="unsubscribe-title"
      className="w-full max-w-md rounded-2xl border bg-background p-6 text-center sm:p-8"
    >
      <p className="paperlogy-black text-2xl uppercase leading-none text-brand">{APP_ENG_NAME}</p>
      <span className="mx-auto mt-7 flex size-14 items-center justify-center rounded-full bg-brand/5 text-brand">
        <Icon className="size-6" aria-hidden="true" />
      </span>

      <div aria-live="polite">
        <h1 id="unsubscribe-title" className="mt-5 break-keep paperlogy-semibold text-2xl">
          {!id
            ? "구독 취소 링크가 올바르지 않아요"
            : cancelledAt
              ? "구독이 취소됐어요"
              : `${APP_NAME} 뉴스레터 구독을 취소할까요?`}
        </h1>
        {!id ? (
          <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
            받으신 메일의 링크를 다시 눌러 주세요. 계속 안 되면{" "}
            <a href={`mailto:${APP_EMAIL}`} className="text-brand underline underline-offset-4">
              {APP_EMAIL}
            </a>
            으로 알려주시면 취소해 드릴게요.
          </p>
        ) : cancelledAt ? (
          <UnsubscribeResult cancelledAt={cancelledAt} className="mt-4" />
        ) : (
          <p className="mt-3 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
            취소하면 새로운 대회 일정과 접수 소식을 받을 수 없어요.
            <br />
            <span lang="en">Unsubscribe from the {APP_ENG_NAME} newsletter?</span>
          </p>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 nanum-regular text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {id && !cancelledAt ? (
        <Button
          type="button"
          size="lg"
          disabled={isPending}
          onClick={handleUnsubscribe}
          className="mt-7 h-11 w-full bg-brand nanum-bold text-brand-foreground hover:bg-brand/90"
        >
          {isPending ? "취소하는 중..." : "구독 취소 · Unsubscribe"}
        </Button>
      ) : (
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          className="mt-7 h-11 w-full nanum-bold"
          render={<Link href="/" />}
        >
          {APP_NAME} 홈으로
        </Button>
      )}
    </section>
  );
}
