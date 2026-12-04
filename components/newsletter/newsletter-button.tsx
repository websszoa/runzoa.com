"use client";

import { useState } from "react";
import { toast } from "sonner";

import type { NewsletterDialog } from "@/components/dialog/dialog-newsletter";
import type { NewsletterSource } from "@/lib/newsletter";
import { cn } from "@/lib/utils";

// 뉴스레터 구독 창을 여는 버튼
// 구독 창(입력 폼 · 입력값 검사)은 용량이 커서, 버튼에 마우스를 올리거나 누를 때 불러와요.

const loadDialog = () => import("@/components/dialog/dialog-newsletter");

export function NewsletterButton({
  source,
  className,
  onSubscribed,
  children,
}: {
  source: NewsletterSource;
  className?: string;
  onSubscribed?: () => void; // 구독을 마치고 창을 닫을 때
  children: React.ReactNode; // 버튼 내용
}) {
  const [dialog, setDialog] = useState<{ Component: typeof NewsletterDialog } | null>(null);
  const [open, setOpen] = useState(false);
  const [openCount, setOpenCount] = useState(0); // 열 때마다 빈 창으로 시작하게 해요

  const openDialog = async () => {
    try {
      const { NewsletterDialog: Component } = await loadDialog();
      setDialog({ Component });
      setOpenCount((count) => count + 1);
      setOpen(true);
    } catch {
      toast.error("구독 창을 열지 못했어요. 새로고침한 뒤 다시 시도해 주세요.");
    }
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={cn("cursor-pointer", className)}
        onPointerEnter={() => void loadDialog().catch(() => {})}
        onClick={openDialog}
      >
        {children}
      </button>
      {dialog && (
        <dialog.Component
          key={openCount}
          source={source}
          open={open}
          onOpenChange={setOpen}
          onSubscribed={onSubscribed}
        />
      )}
    </>
  );
}
