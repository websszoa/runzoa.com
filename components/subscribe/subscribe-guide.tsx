import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, BellRing, CalendarHeart, CalendarPlus } from "lucide-react";

import { PageTitle } from "@/components/page/page-title";
import { SubscribeNav } from "@/components/subscribe/subscribe-nav";
import { type PhoneScreen, SubscribePhone } from "@/components/subscribe/subscribe-phone";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// 소식 받기 안내 페이지의 공통 틀
// 맨 위 제목 → (왼쪽) 휴대폰 사용 화면 · (오른쪽) 소개 배너(버튼) + 알아두세요 → 이용 방법 3단계
// 네이버 캘린더 · 카카오 캘린더 · 토스 미니앱이 모두 이 틀을 써요. (배너 색만 페이지마다 달라요)

export type SubscribeStep = { icon: LucideIcon; title: string; description: string };
export type SubscribeNote = { icon: LucideIcon; content: React.ReactNode };

// 알아두세요 아래 "어떤 방법이 맞을까" 비교
const SUBSCRIBE_OPTIONS: { icon: LucideIcon; need: string; label: string; href: string }[] = [
  { icon: CalendarPlus, need: "원하는 대회 캘린더에 추가", label: "카카오 캘린더", href: "/calendar/kakao" },
  { icon: CalendarHeart, need: "모든 대회 캘린더 구독", label: "네이버 캘린더 구독", href: "/calendar/naver" },
  { icon: BellRing, need: "접수 대회 알림 신청", label: "토스 미니앱", href: "/toss" },
];

// 배너 색: 메인 "RUNZOA INSTAGRAM" · 토스 배너(components/main/main-social-banner.tsx)와 같은 디자인이에요.
// Tailwind는 클래스 이름을 그대로 적어야 해서 색마다 전부 적어둬요.
const TONES = {
  brand: {
    section: "from-brand/8 to-amber-50 dark:to-amber-500/10",
    circleTop: "bg-brand/5",
    circleBottom: "bg-amber-300/15",
    dotTop: "bg-brand/15",
    dotBottom: "bg-amber-400/30",
    eyebrow: "border-brand/15 text-brand",
    button: "bg-brand text-brand-foreground hover:bg-brand/90",
  },
  blue: {
    section: "from-blue-500/10 to-sky-50 dark:to-sky-500/10",
    circleTop: "bg-blue-500/6",
    circleBottom: "bg-sky-300/15",
    dotTop: "bg-blue-500/20",
    dotBottom: "bg-sky-400/30",
    eyebrow: "border-blue-500/20 text-blue-600 dark:text-blue-400",
    button: "bg-blue-600 text-white hover:bg-blue-600/90",
  },
};
export type SubscribeTone = keyof typeof TONES;

export function SubscribeGuide({
  id,
  href,
  icon: Icon,
  eyebrow,
  title,
  description,
  screens = [],
  hero,
  stepsTitle = "이용 방법",
  steps,
  notes,
}: {
  id: string; // 제목 연결용 (페이지마다 다르게)
  href: string; // 지금 페이지 주소 (탭 메뉴 강조용)
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  screens?: readonly PhoneScreen[]; // 휴대폰 틀에 넣는 실제 사용 화면 (없으면 "준비 중")
  hero: {
    badge: string; // 위 작은 라벨 (예: KAKAOTALK CALENDAR)
    title: string[]; // 줄마다 한 칸
    description: string;
    actions: { label: string; href: string; icon?: LucideIcon }[]; // 버튼 (여러 개면 나란히)
    tone: SubscribeTone;
    button?: string; // 버튼 색만 따로 바꿀 때 (예: 카카오 노란색)
  };
  stepsTitle?: string;
  steps: SubscribeStep[];
  notes: SubscribeNote[];
}) {
  const t = TONES[hero.tone];

  return (
    <main className="w-full flex-1">
      <PageTitle icon={Icon} eyebrow={eyebrow} title={title} description={description} />
      <SubscribeNav href={href} />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-12">
          {/* 왼쪽: 실제 사용 화면 (모바일에서는 맨 위) */}
          <div className="lg:sticky lg:top-24">
            <SubscribePhone screens={screens} />
          </div>

          {/* 오른쪽: 배너 · 알아두세요 */}
          <div className="min-w-0 space-y-6">
            {/* 소개 배너 (색은 페이지마다 hero.tone으로) */}
            <section
              aria-labelledby={`${id}-hero-title`}
              className={cn("relative overflow-hidden rounded-3xl bg-linear-to-br via-background", t.section)}
            >
              <span
                className={cn("pointer-events-none absolute -top-28 -right-20 size-72 rounded-full", t.circleTop)}
                aria-hidden="true"
              />
              <span
                className={cn("pointer-events-none absolute -bottom-36 -left-20 size-80 rounded-full", t.circleBottom)}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "pointer-events-none absolute top-12 right-[14%] hidden size-3 rounded-full lg:block",
                  t.dotTop,
                )}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "pointer-events-none absolute bottom-10 left-[40%] hidden size-2 rounded-full lg:block",
                  t.dotBottom,
                )}
                aria-hidden="true"
              />

              <div className="relative px-6 py-10 text-center sm:px-10 lg:px-12 lg:py-12 xl:text-left">
                <p
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 paperlogy-semibold text-xs backdrop-blur-sm",
                    t.eyebrow,
                  )}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  {hero.badge}
                </p>
                <h2
                  id={`${id}-hero-title`}
                  className="mt-5 break-keep paperlogy-semibold text-2xl leading-[1.3] tracking-tight sm:text-4xl"
                >
                  {/* 문장마다 따로 줄을 고르게 나눠요 (모바일에서 한 단어만 남지 않게) */}
                  {hero.title.map((line) => (
                    <span key={line} className="block text-balance">
                      {line}
                    </span>
                  ))}
                </h2>
                <p
                  className="mx-auto mt-4 max-w-xl break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px] xl:mx-0"
                >
                  {hero.description}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2.5 xl:justify-start">
                  {hero.actions.map(({ icon: ActionIcon, ...action }) => {
                    const external = action.href.startsWith("https://");
                    return (
                      <Link
                        key={action.href}
                        href={action.href}
                        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                        className={cn(
                          buttonVariants(),
                          "group h-12 gap-2 rounded-full border-0 px-6 nanum-bold text-[15px] transition-colors duration-300 ease-out",
                          hero.button ?? t.button,
                        )}
                      >
                        {ActionIcon && <ActionIcon className="size-4" aria-hidden="true" />}
                        {action.label}
                        <ArrowRight
                          className="size-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                        {external && <span className="sr-only">(새 창)</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>

            </section>

            {/* 알아두세요 */}
            <section
              aria-labelledby={`${id}-notes-title`}
              className="rounded-2xl bg-muted/40 px-5 py-6 sm:px-8"
            >
              <h2 id={`${id}-notes-title`} className="nanum-bold text-base">
                알아두세요
              </h2>
              <ul className="mt-4 space-y-3 nanum-regular text-sm leading-6 text-muted-foreground">
                {notes.map(({ icon: Icon, content }, index) => (
                  <li key={index} className="flex gap-2.5">
                    <Icon className="mt-1 size-4 shrink-0" aria-hidden="true" />
                    <p className="break-keep">{content}</p>
                  </li>
                ))}
              </ul>

              {/* 세 가지 방법 비교 (세 페이지 모두 같아요) */}
              <ul className="mt-5 space-y-2 border-t pt-5 nanum-regular text-sm leading-6">
                {SUBSCRIBE_OPTIONS.map(({ icon: OptionIcon, need, label, href: optionHref }) => (
                  <li key={optionHref} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <OptionIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="text-muted-foreground">{need}</span>
                    <ArrowRight className="size-3.5 text-muted-foreground/70" aria-label="→" />
                    {optionHref === href ? (
                      <span className="nanum-bold text-foreground" aria-current="page">
                        {label}
                      </span>
                    ) : (
                      <Link href={optionHref} className="nanum-bold text-brand hover:underline">
                        {label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* 이용 방법 */}
        <section aria-labelledby={`${id}-steps-title`}>
          <h2 id={`${id}-steps-title`} className="paperlogy-semibold text-2xl">
            {stepsTitle}
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <li key={title} className="rounded-2xl border bg-background p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="paperlogy-semibold text-xs tracking-[0.18em] text-brand">
                    STEP {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 nanum-bold text-base">{title}</h3>
                <p className="mt-1.5 break-keep nanum-regular text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </section>

      </div>
    </main>
  );
}
