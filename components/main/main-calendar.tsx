import { CalendarDays, CalendarPlus, MapPin } from "lucide-react";

import { KakaoCalendarConnect } from "@/components/calendar/kakao-calendar-connect";

// 메인 "○월에 열리는 대회" 위: 카카오톡 캘린더 배너 (뉴스레터 배너와 같은 디자인 · 초록색 · 그림자 없음)
// 달리는 러너 애니메이션은 app/globals.css

const CHIP =
  "inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1.5 backdrop-blur-sm";

// 러너 말풍선 (그림자 대신 얇은 테두리)
const MESSAGE =
  "promo-runner-message border border-emerald-600/25 shadow-none!";

export function MainCalendar() {
  return (
    <section
      aria-labelledby="main-calendar-title"
      className="relative overflow-hidden bg-linear-to-br from-emerald-600/12 via-background to-lime-100/70 dark:to-lime-500/10"
    >
      <span
        className="pointer-events-none absolute -top-28 -right-20 size-72 rounded-full bg-emerald-600/7"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-36 -left-20 size-80 rounded-full bg-lime-400/15"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute top-16 right-[16%] hidden size-3 rounded-full bg-emerald-600/20 lg:block"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute bottom-20 left-[13%] hidden size-2 rounded-full bg-lime-500/35 lg:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-80 flex-col items-center justify-center py-12 text-center sm:py-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-background/80 px-3 py-1.5 paperlogy-semibold text-xs text-emerald-700 backdrop-blur-sm dark:text-emerald-400">
            <CalendarPlus className="size-3.5" aria-hidden="true" />
            KAKAOTALK CALENDAR
          </p>

          <h2
            id="main-calendar-title"
            className="mt-6 max-w-3xl break-keep paperlogy-semibold text-3xl leading-[1.15] tracking-tight text-balance sm:text-5xl"
          >
            대회 일정을 카톡 캘린더에 담으세요!
          </h2>

          <p className="mt-4 max-w-xl break-keep max-sm:hidden text-balance nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px]">
            카카오톡 캘린더를 연결하면 마음에 드는 대회를 버튼 한 번으로 추가할
            수 있어요.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2 nanum-regular text-sm text-muted-foreground">
            <span className={CHIP}>
              <CalendarDays
                className="size-3.5 text-blue-500"
                aria-hidden="true"
              />
              대회 날짜와 시간
            </span>
            <span className={CHIP}>
              <MapPin className="size-3.5 text-pink-500" aria-hidden="true" />
              대회 장소
            </span>
          </div>

          <div className="mt-6">
            <KakaoCalendarConnect />
          </div>
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-x-0 bottom-1.5 border-t border-dashed border-emerald-600/25" />
        <div
          className="detail-title-runner absolute bottom-0.5 left-0"
          style={{ animationDuration: "26s", animationDelay: "-5s" }}
        >
          <span className={MESSAGE} style={{ animationDelay: "-2s" }}>
            캘린더에 추가!
          </span>
          <span className="detail-title-runner-icon block text-xl leading-none">
            🏃🏻‍♂️
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-0 left-0"
          style={{ animationDuration: "36s", animationDelay: "-22s" }}
        >
          <span className={MESSAGE} style={{ animationDelay: "-8s" }}>
            대회 날 잊지 말자!
          </span>
          <span className="newsletter-runner-jump block text-[22px] leading-none">
            🏃🏽‍♀️
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-0 left-0 hidden sm:block"
          style={{ animationDuration: "20s", animationDelay: "-13s" }}
        >
          <span className="newsletter-runner-rabbit block text-xl leading-none">
            🐇
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-0 left-0"
          style={{ animationDuration: "72s", animationDelay: "-40s" }}
        >
          <span className="newsletter-runner-turtle block text-lg leading-none">
            🐢
          </span>
        </div>
      </div>
    </section>
  );
}
