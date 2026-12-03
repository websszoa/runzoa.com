"use client";

import { useState, useTransition } from "react";
import { MailCheck, MailX } from "lucide-react";

import { unsubscribeNewsletter } from "@/app/mypage/actions";
import { UnsubscribeResult } from "@/components/newsletter/unsubscribe-result";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { APP_ENG_NAME } from "@/lib/constants";

// 뉴스레터 구독 취소 버튼 + 확인 창 (마이페이지 · 구독 창과 같은 모양)

export function UnsubscribeDialog({
  email,
  onUnsubscribed,
}: {
  email: string | null;
  onUnsubscribed: () => void; // 취소를 마치고 창을 닫을 때
}) {
  const [open, setOpen] = useState(false);
  const [cancelledAt, setCancelledAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    setOpen(nextOpen);
    if (nextOpen) {
      setCancelledAt(null);
      setError(null);
    } else if (cancelledAt) {
      onUnsubscribed();
    }
  };

  const handleUnsubscribe = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await unsubscribeNewsletter();
        if (result.success) setCancelledAt(result.cancelledAt);
        else setError(result.message);
      } catch {
        setError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  const Icon = cancelledAt ? MailCheck : MailX;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="lg" className="px-5 nanum-regular" />
        }
      >
        구독 취소
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <p className="paperlogy-black text-2xl uppercase leading-none text-brand">
            {APP_ENG_NAME}
          </p>
          <DialogTitle className="mt-3 paperlogy-semibold text-xl">
            {cancelledAt ? "구독이 취소됐어요" : "뉴스레터 구독을 취소할까요?"}
          </DialogTitle>
          <DialogDescription className="break-keep nanum-regular text-sm leading-6">
            {cancelledAt
              ? "그동안 구독해 주셔서 감사합니다."
              : "취소하면 새로운 대회 일정과 접수 소식을 받을 수 없어요."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3 rounded-lg bg-brand/5 px-4 py-6 text-center">
          <Icon className="size-8 text-brand" aria-hidden="true" />
          {email && <p className="max-w-full nanum-bold text-sm break-all">{email}</p>}
        </div>

        {cancelledAt && <UnsubscribeResult cancelledAt={cancelledAt} />}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-center nanum-regular text-sm text-destructive"
          >
            {error}
          </p>
        )}

        {cancelledAt ? (
          <Button
            type="button"
            size="lg"
            className="w-full bg-brand nanum-bold text-brand-foreground hover:bg-brand/90"
            onClick={() => handleOpenChange(false)}
          >
            확인
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="nanum-bold"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              계속 구독하기
            </Button>
            <Button
              type="button"
              size="lg"
              className="bg-brand nanum-bold text-brand-foreground hover:bg-brand/90"
              disabled={isPending}
              onClick={handleUnsubscribe}
            >
              {isPending ? "취소하는 중..." : "구독 취소"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
