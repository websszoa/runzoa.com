"use client";

import { BellRing, MailCheck, MailX } from "lucide-react";

import { MemberPanel } from "@/components/member/member-panel";
import { useMyPage } from "@/components/mypage/mypage-shell";
import { NewsletterDialog } from "@/components/newsletter/newsletter-dialog";
import { UnsubscribeDialog } from "@/components/newsletter/unsubscribe-dialog";
import { Button } from "@/components/ui/button";

// 뉴스레터 (/mypage/newsletter): 구독 상태 확인 · 구독하기 · 구독 취소

export function MyPageNewsletter() {
  const { data, reload } = useMyPage();
  const { newsletter, email } = data;
  const subscribed = newsletter === "구독중";
  const unknown = newsletter === "확인 불가";
  const Icon = subscribed ? MailCheck : unknown ? MailX : BellRing;

  return (
    <MemberPanel
      id="newsletter"
      title="뉴스레터"
      description="새로운 대회 일정과 접수 오픈 소식을 이메일로 보내드려요."
    >
      <div className="flex min-h-64 flex-col items-center justify-center pt-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand/5 text-brand">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h3 className="mt-4 paperlogy-semibold text-xl">
          {subscribed
            ? "뉴스레터를 구독하고 있어요"
            : unknown
              ? "구독 상태를 확인하지 못했어요"
              : newsletter === "구독취소"
                ? "구독을 취소한 상태예요"
                : "아직 구독하지 않았어요"}
        </h3>
        <p className="mt-2 mb-6 max-w-full break-keep wrap-anywhere nanum-regular text-sm leading-6 text-muted-foreground">
          {subscribed
            ? `${email}(으)로 소식을 보내드려요.`
            : unknown
              ? "잠시 후 다시 시도해 주세요."
              : "구독하면 놓치기 쉬운 접수 소식을 먼저 받아볼 수 있어요."}
        </p>

        {subscribed ? (
          <UnsubscribeDialog email={email} onUnsubscribed={reload} />
        ) : unknown ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="px-5 nanum-bold"
            onClick={reload}
          >
            다시 시도
          </Button>
        ) : (
          <NewsletterDialog
            source="뉴스레터 페이지"
            onSubscribed={reload}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 nanum-bold text-sm text-brand-foreground transition-colors hover:bg-brand/90"
          >
            <BellRing className="size-4" aria-hidden="true" />
            {newsletter === "구독취소" ? "다시 구독하기" : "뉴스레터 구독하기"}
          </NewsletterDialog>
        )}
      </div>
    </MemberPanel>
  );
}
