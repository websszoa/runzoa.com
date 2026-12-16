import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { PageTitle } from "@/components/page/page-title";
import { SubscribeNav } from "@/components/subscribe/subscribe-nav";
import { buttonVariants } from "@/components/ui/button";
import { NAVER_CALENDAR_URLS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  BellRing,
  CalendarHeart,
  CalendarPlus,
  CircleAlert,
  MousePointerClick,
  RefreshCw,
} from "lucide-react";

// 네이버 캘린더 구독 페이지 (/calendar/naver)
// 런조아 전용 네이버 계정의 공유 캘린더 2개(접수일정 · 대회일정)를 소개하고 배너의 버튼으로 구독 링크에 보내요.
// 캘린더에 일정을 넣는 일은 lib/naver/shared-calendar.ts가 해요. (관리자 → 네이버 캘린더)

const STEPS: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: MousePointerClick,
    title: "참여 버튼 누르기",
    description:
      "위 배너에서 '접수일정 구독하기' 또는 '대회일정 구독하기'를 눌러요. 둘 다 받아도 좋아요.",
  },
  {
    icon: CalendarPlus,
    title: "네이버 캘린더에서 참여하기",
    description:
      "네이버 캘린더 초대 화면이 열리면 로그인하고 '참여하기'를 눌러요.",
  },
  {
    icon: RefreshCw,
    title: "이제 자동으로 들어와요",
    description: "런조아에 새 대회가 올라오면 내 캘린더에도 자동으로 표시돼요.",
  },
];

const NOTES: { icon: LucideIcon; content: React.ReactNode }[] = [
  {
    icon: RefreshCw,
    content:
      "새로 등록된 대회는 하루 한 번 캘린더에 들어가요. 해외 대회는 넣지 않아요.",
  },
  {
    icon: BellRing,
    content: "알림은 네이버 캘린더 앱에서 캘린더마다 따로 설정할 수 있어요.",
  },
  {
    icon: CircleAlert,
    content:
      "대회 일정은 주최 측 사정으로 바뀔 수 있어요. 신청 전에 공식 홈페이지를 꼭 확인해 주세요.",
  },
  {
    icon: CalendarHeart,
    content: (
      <>
        원하는 대회만 담고 싶다면 대회 상세페이지에서{" "}
        <strong className="nanum-bold text-foreground">
          카카오톡 캘린더에 추가
        </strong>
        할 수 있어요.{" "}
        <Link
          href="/marathon/upcoming"
          className="nanum-bold text-brand hover:underline"
        >
          접수 예정 대회 보기
        </Link>
      </>
    ),
  },
];

export function CalendarPage() {
  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={CalendarHeart}
        eyebrow="RUNZOA CALENDAR"
        title="마라톤 일정, 캘린더로 받아보세요"
        description="한 번만 구독하면 런조아에 올라오는 국내 마라톤의 접수 시작일과 대회일이 내 네이버 캘린더에 자동으로 들어가요."
      />
      <SubscribeNav href="/calendar/naver" />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <CalendarHero />

        {/* 구독 방법 */}
        <section aria-labelledby="calendar-steps-title">
          <h2 id="calendar-steps-title" className="paperlogy-semibold text-2xl">
            구독 방법
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, description }, index) => (
              <li
                key={title}
                className="rounded-2xl border bg-background p-5 sm:p-6"
              >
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

        {/* 알아두세요 */}
        <section
          aria-labelledby="calendar-notes-title"
          className="rounded-2xl bg-muted/40 px-5 py-6 sm:px-8"
        >
          <h2 id="calendar-notes-title" className="nanum-bold text-base">
            알아두세요
          </h2>
          <ul className="mt-4 space-y-3 nanum-regular text-sm leading-6 text-muted-foreground">
            {NOTES.map(({ icon: Icon, content }, index) => (
              <li key={index} className="flex gap-2.5">
                <Icon className="mt-1 size-4 shrink-0" aria-hidden="true" />
                <p className="break-keep">{content}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

// 보라색 배너 (네이버 캘린더 공유 화면과 같은 색 · 그림은 public/calendar/naver-calendar-friends.webp)
const HERO_BUTTON =
  "group h-12 gap-2 rounded-full border-0 px-6 nanum-bold text-[15px] transition-colors duration-300 ease-out";

function CalendarHero() {
  const links = [
    {
      kind: "registration" as const,
      label: "접수일정 구독하기",
      className: "bg-[#03C75A] text-white hover:bg-[#02B350]",
    },
    {
      kind: "race" as const,
      label: "대회일정 구독하기",
      className: "bg-[#03C75A] text-white hover:bg-[#02B350]",
    },
  ];

  return (
    <section
      aria-labelledby="calendar-hero-title"
      className="relative overflow-hidden rounded-3xl bg-linear-to-b from-[#e6e1fd] via-[#d9d3fc] to-[#e9e5fd]"
    >
      <span
        className="pointer-events-none absolute -top-24 -left-16 size-64 rounded-full bg-white/35 blur-2xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -right-10 -bottom-28 size-72 rounded-full bg-[#c8bffa]/50 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative grid items-center gap-8 px-6 pt-10 pb-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12 lg:px-14 lg:pt-12 lg:pb-20">
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 paperlogy-semibold text-xs text-[#5b4fd6] backdrop-blur-sm">
            <CalendarHeart className="size-3.5" aria-hidden="true" />
            NAVER CALENDAR
          </p>
          <h2
            id="calendar-hero-title"
            className="mt-5 break-keep paperlogy-semibold text-2xl leading-[1.3] tracking-tight text-[#1f1b3a] text-balance sm:text-4xl"
          >
            {/* 문장마다 따로 줄을 고르게 나눠요 (모바일에서 한 단어만 남지 않게) */}
            <span className="block text-balance">런조아가 접수일, 대회일</span>
            <span className="block text-balance">다 등록해놨어요!</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl break-keep nanum-regular text-sm leading-6 text-[#4b4670] sm:text-[15px] lg:mx-0">
            런조아가 매일 새 대회를 넣어 두는 공유 캘린더예요.
            <br />한 번만 참여하면 접수 시작일과 대회일이 내 네이버 캘린더에
            함께 보여요.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5 lg:justify-start">
            {links.map(({ kind, label, className }) => {
              const href = NAVER_CALENDAR_URLS[kind];
              return href ? (
                <a
                  key={kind}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants(), HERO_BUTTON, className)}
                >
                  <CalendarPlus className="size-4" aria-hidden="true" />
                  {label}
                  <span className="sr-only">(새 창)</span>
                </a>
              ) : null;
            })}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[340px] lg:max-w-none">
          <Image
            src="/calendar/naver-calendar-friends.webp"
            alt=""
            width={840}
            height={456}
            // 보이는 크기: 모바일 최대 340px, PC 420px (화면 아래쪽이라 미리 불러오지 않아요)
            sizes="(min-width: 1024px) 420px, 340px"
            className="calendar-hero-float h-auto w-full drop-shadow-[0_18px_24px_rgba(91,79,214,0.18)]"
          />
        </div>
      </div>

      {/* 아래 점선 위를 달리는 러너 (메인 배너와 같은 애니메이션) */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-x-0 bottom-1.5 border-t border-dashed border-[#5b4fd6]/25" />
        <div
          className="detail-title-runner absolute bottom-0.5 left-0"
          style={{ animationDuration: "28s", animationDelay: "-6s" }}
        >
          <span className="detail-title-runner-icon block text-xl leading-none">
            🏃🏻‍♀️
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-0 left-0"
          style={{ animationDuration: "40s", animationDelay: "-24s" }}
        >
          <span className="newsletter-runner-jump block text-[22px] leading-none">
            🏃🏽‍♂️
          </span>
        </div>
      </div>
    </section>
  );
}
