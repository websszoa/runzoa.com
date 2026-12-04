"use client";

import Link from "next/link";
import { ArrowRight, BellRing, Smartphone } from "lucide-react";

import { NewsletterButton } from "@/components/newsletter/newsletter-button";
import { useNewsletterStatus } from "@/components/newsletter/newsletter-subscribe";
import { APP_INSTAGRAM_URL, APP_TOSS_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

// 대회 상세 — 인스타그램 · 토스 · 뉴스레터 (카드 전체를 누르는 한 줄 카드)
// 위의 접수 정보와 캘린더 추가가 먼저 보이게, 색은 왼쪽 아이콘에만 연하게 써요.

const CARD =
  "group flex w-full items-center gap-3.5 rounded-2xl border bg-card px-5 py-4 text-left outline-none transition-colors hover:border-foreground/25 focus-visible:ring-3 focus-visible:ring-ring sm:px-6";

export function DetailSocial() {
  return (
    <div className="grid gap-3 lg:grid-cols-3 lg:gap-4">
      <a href={APP_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={CARD}>
        <CardContent
          icon={
            <span
              className="size-5 bg-current"
              style={{
                mask: "url('/svg/instagram.svg') center / contain no-repeat",
                WebkitMask: "url('/svg/instagram.svg') center / contain no-repeat",
              }}
            />
          }
          iconClass="bg-brand/8 text-brand"
          title="인스타에서 보기"
          description="새로운 대회 소식을 만나요"
          newWindow
        />
      </a>
      <a href={APP_TOSS_URL} target="_blank" rel="noopener noreferrer" className={CARD}>
        <CardContent
          icon={<Smartphone className="size-5" />}
          iconClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
          title="토스에서 보기"
          description="설치 없이 바로 열어요"
          newWindow
        />
      </a>
      <NewsletterCard />
    </div>
  );
}

/** 구독하기 (이미 구독한 회원은 구독 관리로 가요) */
function NewsletterCard() {
  const { status, refresh } = useNewsletterStatus();
  const icon = {
    icon: <BellRing className="size-5" />,
    iconClass: "bg-amber-400/15 text-amber-600 dark:text-amber-400",
  };

  if (status === "구독중") {
    return (
      <Link href="/mypage/newsletter" className={CARD}>
        <CardContent {...icon} title="구독 관리하기" description="뉴스레터를 구독하고 있어요" />
      </Link>
    );
  }
  return (
    <NewsletterButton source="대회 상세페이지" onSubscribed={refresh} className={CARD}>
      <CardContent {...icon} title="구독하기" description="접수 소식을 메일로 받아요" />
    </NewsletterButton>
  );
}

function CardContent({
  icon,
  iconClass,
  title,
  description,
  newWindow = false,
}: {
  icon: React.ReactNode;
  iconClass: string; // 아이콘 동그라미 색
  title: string;
  description: string;
  newWindow?: boolean;
}) {
  return (
    <>
      <span
        className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", iconClass)}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block paperlogy-semibold text-base">
          {title}
          {newWindow && <span className="sr-only"> (새 창)</span>}
        </span>
        <span className="mt-0.5 block truncate nanum-regular text-[13px] text-muted-foreground">
          {description}
        </span>
      </span>
      <ArrowRight
        className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-foreground"
        aria-hidden="true"
      />
    </>
  );
}
