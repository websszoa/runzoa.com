"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import type { AdminActionResult } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <DialogTitle className="paperlogy-semibold text-xl">{title}</DialogTitle>
          <DialogDescription className="break-keep nanum-regular text-sm leading-6">
            {description}
          </DialogDescription>
        </DialogHeader>
        <p className="line-clamp-3 rounded-lg bg-brand/5 p-4 text-center nanum-bold text-sm wrap-anywhere">
          {target}
        </p>
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-center nanum-regular text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="nanum-bold"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            닫기
          </Button>
          <Button
            type="button"
            size="lg"
            className="bg-brand nanum-bold text-brand-foreground hover:bg-brand/90"
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending ? "처리 중..." : label}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
