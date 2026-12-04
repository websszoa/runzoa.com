"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import type { AdminActionResult } from "@/app/admin/actions";
import { DIALOG_BRAND_BUTTON, DIALOG_BUTTON, DialogError, DialogLayout } from "@/components/dialog/dialog-layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

// 되돌리기 어려운 작업 버튼 + 확인 창 (삭제 · 구독 취소)

export function AdminConfirm({
  label,
  title,
  description,
  target,
  destructive = false,
  disabled,
  action,
  onDone,
}: {
  label: string; // 버튼 이름
  title: string;
  description: string;
  target: string; // 무엇을 바꾸는지 (문의 제목, 이메일)
  destructive?: boolean;
  disabled?: boolean;
  action: () => Promise<AdminActionResult>;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    setOpen(nextOpen);
    setError(null);
  };

  const handleConfirm = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.success) {
          setError(result.message);
          return;
        }
        toast.success(result.message);
        setOpen(false);
        onDone();
      } catch {
        setError("서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant={destructive ? "destructive" : "outline"}
            className="px-4 nanum-bold"
          />
        }
      >
        {label}
      </DialogTrigger>
      <DialogLayout title={title} description={description}>
        <p className="line-clamp-3 rounded-lg bg-brand/5 p-4 text-center nanum-bold text-sm wrap-anywhere">
          {target}
        </p>
        {error && (
          <DialogError>{error}</DialogError>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          <Button
            type="button"
            variant="outline"
            className={DIALOG_BUTTON}
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            닫기
          </Button>
          <Button
            type="button"
            className={DIALOG_BRAND_BUTTON}
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending ? "처리 중..." : label}
          </Button>
        </div>
      </DialogLayout>
    </Dialog>
  );
}
