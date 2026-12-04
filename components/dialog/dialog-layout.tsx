"use client";

import { DialogFace } from "@/components/dialog/dialog-face";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// 모든 팝업이 같이 쓰는 모양 (연분홍 배경 + 얼굴 그림 + 제목 + 설명, 아래에 내용)
// 여기를 고치면 dialog 폴더의 팝업이 모두 바뀌어요.

export const DIALOG_BUTTON = "h-12 w-full gap-2 rounded px-5 nanum-regular";
export const DIALOG_BRAND_BUTTON = `${DIALOG_BUTTON} bg-brand text-brand-foreground hover:bg-brand/90`;
export const DIALOG_YELLOW_BUTTON = `${DIALOG_BUTTON} bg-[#FEE500] text-[#191919] hover:bg-[#F5DC00]`;

export function DialogLayout({
  title,
  description,
  compact = false,
  className,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  compact?: boolean; // 내용이 길 때: 모바일에서 얼굴 그림을 숨겨요
  className?: string; // 아래 내용 칸
  children: React.ReactNode;
}) {
  return (
    <DialogContent className="max-h-[90dvh] gap-0 overflow-x-hidden overflow-y-auto rounded-3xl p-0 sm:max-w-105">
      <div className="bg-brand/7 px-7 pt-11 pb-7 text-center sm:px-9">
        <div className={cn(compact && "max-sm:hidden")}>
          <DialogFace />
        </div>
        <DialogHeader className={cn("mt-5 items-center", compact && "max-sm:mt-0")}>
          <DialogTitle className="break-keep paperlogy-semibold text-2xl leading-tight">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="-mt-1 max-w-75 text-balance break-keep nanum-regular text-sm leading-6">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
      </div>

      <div className={cn("min-w-0 space-y-3 px-7 pt-6 pb-8 sm:px-9", className)}>{children}</div>
    </DialogContent>
  );
}

/** 빨간 안내 문구 */
export function DialogError({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-xl bg-destructive/10 px-4 py-3 text-center break-keep nanum-regular text-xs leading-5 text-destructive"
    >
      {children}
    </p>
  );
}
