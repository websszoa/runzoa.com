"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, HandHeart, LoaderCircle, MailCheck } from "lucide-react";

import { NewsletterButton } from "@/components/newsletter/newsletter-button";
import { hasLoginCookie } from "@/lib/auth/login-cookie";
import type { MyPageData } from "@/lib/mypage";
import type { NewsletterSource } from "@/lib/newsletter";
import { cn } from "@/lib/utils";

// 뉴스레터 구독 버튼 + 구독 상태 (메인 맨 아래)
// 서버 HTML은 항상 비회원 화면이고, 로그인 쿠키가 있을 때만 상태를 불러와요.
// 비회원은 구독했는지 알 수 없어서 버튼만 보여줘요.

type Status = MyPageData["newsletter"] | "비회원" | "확인 중";

// 마우스를 올렸을 때 버튼이 움직이면 가장자리에서 깜박여서, 색과 화살표만 바꿔요.
const BUTTON =
  "group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 nanum-bold text-sm text-brand-foreground transition-colors duration-300 ease-out hover:bg-brand/90";
const STATUS = "flex h-11 items-center gap-2 px-1 nanum-bold text-sm";

async function fetchStatus(): Promise<Status> {
  if (!hasLoginCookie()) return "비회원";
  try {
    const response = await fetch("/newsletter-status", { signal: AbortSignal.timeout(15_000) });
    if (response.status === 401) return "비회원";
    if (!response.ok) return "확인 불가";
    return ((await response.json()) as { status: MyPageData["newsletter"] }).status;
  } catch {
    return "확인 불가";
  }
}

/** 구독 상태 (대회 상세의 한 줄 카드도 같이 써요) */
export function useNewsletterStatus() {
  const [status, setStatus] = useState<Status>("비회원");
  const refresh = useCallback(async () => setStatus(await fetchStatus()), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 로그인 쿠키는 화면이 뜬 뒤에만 읽을 수 있어요
    if (hasLoginCookie()) setStatus("확인 중");
    void refresh();
  }, [refresh]);

  return { status, refresh };
}

export function NewsletterSubscribe({
  source,
  label,
  className,
}: {
  source: NewsletterSource;
  label: string; // 구독하기 전 버튼 이름
  className?: string;
}) {
  const { status, refresh } = useNewsletterStatus();

  const arrow = (
    <ArrowRight
      className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
      aria-hidden="true"
    />
  );

  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-x-4 gap-y-1", className)}>
      {status === "확인 중" ? (
        <button type="button" disabled className={BUTTON}>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          구독 상태 확인 중
        </button>
      ) : status === "구독중" ? (
        <>
          <Link href="/mypage/newsletter" className={BUTTON}>
            <MailCheck className="size-4" aria-hidden="true" />
            구독 관리하기
            {arrow}
          </Link>
          <p className={cn(STATUS, "text-emerald-700 dark:text-emerald-400")}>
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            구독하고 있어요
          </p>
        </>
      ) : (
        <>
          <NewsletterButton source={source} onSubscribed={refresh} className={BUTTON}>
            <HandHeart className="size-4" aria-hidden="true" />
            {label}
            {arrow}
          </NewsletterButton>
          {(status === "미구독" || status === "구독취소") && (
            <p className={cn(STATUS, "text-muted-foreground")}>
              <span className="size-2 rounded-full bg-gray-400" aria-hidden="true" />
              구독하고 있지 않아요
            </p>
          )}
        </>
      )}
    </div>
  );
}
