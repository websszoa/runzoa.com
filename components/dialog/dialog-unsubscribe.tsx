"use client";

import { useState, useTransition } from "react";
import { MailCheck, MailX } from "lucide-react";

import { unsubscribeNewsletter } from "@/app/mypage/actions";
import { UnsubscribeResult } from "@/components/newsletter/unsubscribe-result";
import { DIALOG_BRAND_BUTTON, DIALOG_BUTTON, DialogError, DialogLayout } from "@/components/dialog/dialog-layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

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

      <DialogLayout
        title={cancelledAt ? "구독이 취소됐어요" : "뉴스레터 구독을 취소할까요?"}
        description={
          cancelledAt
            ? "그동안 구독해 주셔서 감사합니다."
            : "취소하면 새로운 대회 일정과 접수 소식을 받을 수 없어요."
        }
      >
        <div className="flex flex-col items-center gap-3 rounded-lg bg-brand/5 px-4 py-6 text-center">
          <Icon className="size-8 text-brand" aria-hidden="true" />
          {email && <p className="max-w-full nanum-bold text-sm break-all">{email}</p>}
        </div>

        {cancelledAt && <UnsubscribeResult cancelledAt={cancelledAt} />}

        {error && (
          <DialogError>{error}</DialogError>
        )}

        {cancelledAt ? (
          <Button
            type="button"
            className={DIALOG_BRAND_BUTTON}
            onClick={() => handleOpenChange(false)}
          >
            확인
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              type="button"
              variant="outline"
              className={DIALOG_BUTTON}
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              계속 구독하기
            </Button>
            <Button
              type="button"
              className={DIALOG_BRAND_BUTTON}
              disabled={isPending}
              onClick={handleUnsubscribe}
            >
              {isPending ? "취소하는 중..." : "구독 취소"}
            </Button>
          </div>
        )}
      </DialogLayout>
    </Dialog>
  );
}
