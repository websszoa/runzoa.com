import type { LucideIcon } from "lucide-react";
import { CalendarCheck, CalendarDays, CircleAlert, Flame, Mail, MailX } from "lucide-react";

import { NewsletterSample } from "@/components/newsletter/newsletter-sample";
import { NewsletterSubscribe } from "@/components/newsletter/newsletter-subscribe";
import { PageTitle } from "@/components/page/page-title";
import { SubscribeNav } from "@/components/subscribe/subscribe-nav";
import { getNewsletterSampleDates } from "@/lib/email/newsletter-issue";

// 뉴스레터 페이지 (/newsletter)
// 왼쪽: 날짜별로 실제 보내는 메일 샘플 · 오른쪽: 구독 버튼 (구독 창은 메인·대회 상세와 같아요)

const CONTENTS: { icon: LucideIcon; title: string; className: string }[] = [
  { icon: CalendarCheck, title: "2주 안에 접수 시작하는 대회", className: "text-violet-500" },
  { icon: CalendarDays, title: "대회별 개최일 · 지역 정리", className: "text-blue-500" },
  { icon: Flame, title: "1주 안에 접수 마감하는 대회", className: "text-brand" },
];

const NOTES: { icon: LucideIcon; content: string }[] = [
  {
    icon: Mail,
    content: "광고성 정보 수신에 동의한 분께만 보내요. 밤 9시부터 아침 8시 사이에는 보내지 않아요.",
  },
  {
    icon: MailX,
    content: "메일 아래쪽의 수신거부 링크나 마이페이지에서 언제든 구독을 취소할 수 있어요.",
  },
  {
    icon: CircleAlert,
    content: "대회 일정은 주최 측 사정으로 바뀔 수 있어요. 신청 전에 공식 홈페이지를 꼭 확인해 주세요.",
  },
];

export async function NewsletterPage() {
  const dates = await getNewsletterSampleDates();

  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={Mail}
        eyebrow="RUNZOA NEWSLETTER"
        title="러닝 소식을 메일로 받아보세요"
        description="새로운 대회 일정부터 접수 오픈 소식까지, 런조아가 필요한 정보만 한눈에 정리해 드려요."
      />
      <SubscribeNav href="/newsletter" />

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 lg:px-8">
        {/* 왼쪽: 메일 샘플 (모바일에서는 구독 영역 아래) */}
        <div className="min-w-0 max-lg:order-2">
          <NewsletterSample dates={dates} />
        </div>

        {/* 오른쪽: 구독 */}
        <aside className="min-w-0 max-lg:order-1 lg:sticky lg:top-24 lg:self-start">
          <section
            aria-labelledby="newsletter-subscribe-title"
            className="rounded-3xl bg-linear-to-br from-brand/8 via-background to-amber-50 px-6 py-8 dark:to-amber-500/10"
          >
            <h2
              id="newsletter-subscribe-title"
              className="break-keep paperlogy-semibold text-2xl tracking-tight text-balance"
            >
              접수 소식, 이제 놓치지 마세요!
            </h2>
            <p className="mt-2 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
              매주 월요일, 런조아가 고른 마라톤 소식을 메일로 보내드려요. 구독은 무료예요.
            </p>
            <ul className="mt-5 space-y-2.5 nanum-regular text-sm">
              {CONTENTS.map(({ icon: Icon, title, className }) => (
                <li key={title} className="flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background">
                    <Icon className={`size-4 ${className}`} aria-hidden="true" />
                  </span>
                  {title}
                </li>
              ))}
            </ul>
            <NewsletterSubscribe
              source="뉴스레터 페이지"
              label="뉴스레터 구독하기"
              className="mt-6 justify-start"
            />
          </section>

          <section aria-labelledby="newsletter-notes-title" className="mt-4 rounded-2xl bg-muted/40 px-5 py-5">
            <h2 id="newsletter-notes-title" className="nanum-bold text-sm">
              알아두세요
            </h2>
            <ul className="mt-3 space-y-2.5 nanum-regular text-xs leading-5 text-muted-foreground">
              {NOTES.map(({ icon: Icon, content }) => (
                <li key={content} className="flex gap-2">
                  <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  <p className="break-keep">{content}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
