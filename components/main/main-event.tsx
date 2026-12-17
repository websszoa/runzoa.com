import Link from "next/link";
import { cacheLife } from "next/cache";
import {
  ArrowRight,
  BellRing,
  Gift,
  Heart,
  Megaphone,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";

import {
  EVENT_DESCRIPTION,
  type InstagramEvent,
  getActiveInstagramEvents,
  getEventTitle,
} from "@/lib/instagram-events";
import { APP_INSTAGRAM_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

// 메인 "접수중" 위: 인스타그램 무료 참가권 이벤트 배너
// 예전 runzoa.com의 빨간 배너(main-promo-banner)와 같은 디자인이에요. 러너 애니메이션은 app/globals.css
// 이벤트와 문구는 data/events.json에서 고쳐요. 진행 중인 이벤트가 없으면 나오지 않아요.

const STEP =
  "inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 nanum-regular text-sm";

// PC 티켓의 양옆 절취선 홈 (노란 부분 높이 8.5rem 위치를 동그랗게 파내요)
const NOTCH =
  "lg:[mask:radial-gradient(circle_10px_at_0_8.5rem,#0000_96%,#000)_left/51%_100%_no-repeat,radial-gradient(circle_10px_at_100%_8.5rem,#0000_96%,#000)_right/51%_100%_no-repeat]";

// PC에서 티켓이 3장보다 적으면 빈자리를 채우는 안내 티켓 (점선 테두리로 진짜 티켓과 구분해요)
// events.json은 토스 미니앱도 읽어서, 여기서만 만들어요.
const TICKET_SLOTS = 3;
type FillerTicket = {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  action: string;
  href: string;
};
const FILLER_TICKETS: FillerTicket[] = [
  {
    icon: Megaphone,
    eyebrow: "주최 측이신가요?",
    title: "우리 대회도 이벤트 열기",
    description: "참가권 이벤트로 대회를 알려 보세요",
    action: "제휴 문의",
    href: "/contact/inquiry",
  },
  {
    icon: BellRing,
    eyebrow: "COMING SOON",
    title: "다음 이벤트 먼저 알림받기",
    description: "인스타그램을 팔로우해 주세요",
    action: "팔로우하기",
    href: APP_INSTAGRAM_URL,
  },
];

// 아래를 달리는 러너 (뒤의 세 명은 모바일에서 안 보여요)
const RUNNERS = [
  { emoji: "🏃🏻‍♂️", message: "댓글 달아야지!", seconds: 22, delay: -2, messageDelay: -1, className: "bottom-0.5" },
  { emoji: "🏃🏽‍♀️", message: "나도 당첨될까?", seconds: 29, delay: -7, messageDelay: -4, className: "bottom-0" },
  { emoji: "🏃🏿", message: "무료 참가권이라니!", seconds: 36, delay: -15, messageDelay: -7, className: "bottom-1" },
  { emoji: "🏃🏼", message: "어디로 달리지?", seconds: 43, delay: -24, messageDelay: -10, className: "bottom-0 max-sm:hidden" },
  { emoji: "🏃🏾‍♂️", message: "완주 가자!", seconds: 50, delay: -35, messageDelay: -13, className: "bottom-1 max-sm:hidden" },
  { emoji: "🏃🏻‍♀️", message: "친구도 불러야지!", seconds: 57, delay: -47, messageDelay: -16, className: "bottom-0.5 max-sm:hidden" },
];

// 응모 기간이 지난 이벤트가 빠지도록 1시간마다 갱신해요.
async function getEvents() {
  "use cache";
  cacheLife("hours");
  return getActiveInstagramEvents(Date.now());
}

export async function MainEvent() {
  const events = await getEvents();
  if (events.length === 0) return null;

  const total = events.reduce((sum, event) => sum + event.tickets, 0);
  const fillers = FILLER_TICKETS.slice(0, Math.max(0, TICKET_SLOTS - events.length));

  return (
    <section
      aria-labelledby="main-event-title"
      className="relative overflow-hidden bg-[linear-gradient(135deg,#f1170f_0%,#e9231b_48%,#ff6a3d_100%)] text-white"
    >
      {/* 배경: 번지는 빛 · 격자무늬 */}
      <div
        className="pointer-events-none absolute -top-28 -right-20 size-80 rounded-full bg-white/10 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-36 left-[35%] size-72 rounded-full bg-amber-300/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-size-[36px_36px] opacity-8"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pt-12 pb-24 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_500px] lg:gap-10 lg:px-8 lg:pt-20 lg:pb-28 xl:grid-cols-[1fr_600px]">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 paperlogy-semibold text-xs text-white backdrop-blur-sm">
            <Gift className="size-3.5" aria-hidden="true" />
            INSTAGRAM EVENT
          </p>
          <h2
            id="main-event-title"
            className="mt-5 break-keep paperlogy-semibold text-3xl leading-tight tracking-tight sm:text-4xl xl:text-5xl"
          >
            {getEventTitle(total).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className="mt-4 max-w-xl break-keep nanum-regular text-sm leading-6 text-white/90 max-sm:hidden sm:text-[15px]">
            {EVENT_DESCRIPTION}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 sm:mt-7">
            <span className={STEP}>
              <Heart className="size-3.5" aria-hidden="true" />
              좋아요 누르기
            </span>
            <span className={STEP}>
              <MessageCircle className="size-3.5" aria-hidden="true" />
              종목 댓글 남기기
            </span>
          </div>
        </div>

        {/* 티켓: 모바일은 가로로 쌓고, PC는 세로 티켓을 나란히 (가운데가 살짝 위로) */}
        <ul className="space-y-2.5 lg:flex lg:flex-wrap lg:justify-center lg:gap-4 lg:space-y-0">
          {events.map((event) => (
            <li key={event.href} className="lg:w-[156px] lg:even:-translate-y-5 xl:w-[184px]">
              <EventTicket event={event} />
            </li>
          ))}
          {fillers.map((filler) => (
            <li
              key={filler.href}
              className="max-lg:hidden lg:w-[156px] lg:even:-translate-y-5 xl:w-[184px]"
            >
              <FillerTicketCard ticket={filler} />
            </li>
          ))}
        </ul>
      </div>

      {/* 달리는 러너들 */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-x-0 bottom-1.5 border-t border-dashed border-white/35" />
        {RUNNERS.map(({ emoji, message, seconds, delay, messageDelay, className }) => (
          <div
            key={message}
            className={cn("detail-title-runner absolute left-0", className)}
            style={{ animationDuration: `${seconds}s`, animationDelay: `${delay}s` }}
          >
            <span className="promo-runner-message" style={{ animationDelay: `${messageDelay}s` }}>
              {message}
            </span>
            <span className="detail-title-runner-icon block text-xl leading-none drop-shadow-sm">
              {emoji}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/** 무료 참가권 티켓 (누르면 이벤트 게시물이 새 창으로 열려요) */
function EventTicket({ event }: { event: InstagramEvent }) {
  const deadline = `${formatDate(event.endDate)}까지`;

  return (
    <a
      href={event.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${event.name} 무료 참가권 ${event.tickets}장 이벤트, ${deadline} (새 창)`}
      className="group block rounded-2xl text-left text-foreground outline-none focus-visible:ring-3 focus-visible:ring-amber-300 lg:rounded-3xl lg:text-center lg:drop-shadow-xl lg:transition-transform lg:duration-300 lg:hover:-translate-y-2 lg:motion-reduce:transition-none"
    >
      <span
        className={cn(
          "flex overflow-hidden rounded-2xl bg-background lg:flex-col lg:rounded-3xl",
          NOTCH,
        )}
      >
        {/* 참가권 수 (점선은 티켓 절취선) */}
        <span className="flex w-20 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-brand/60 bg-amber-300 py-3 text-red-800 sm:w-24 lg:h-34 lg:w-full lg:border-r-0 lg:border-b-2">
          <span className="nanum-bold text-[11px] lg:text-sm">무료 참가권</span>
          <span className="paperlogy-semibold text-2xl leading-tight lg:text-6xl lg:leading-none">
            {event.tickets}
            <span className="ml-0.5 text-sm lg:ml-1 lg:text-xl">장</span>
          </span>
        </span>
        {/* 대회 · 응모 마감일 */}
        <span className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 sm:px-5 lg:flex-col lg:items-stretch lg:gap-4 lg:px-4 lg:pt-5 lg:pb-4">
          <span className="min-w-0 flex-1">
            <span className="block truncate paperlogy-semibold text-base transition-colors duration-300 group-hover:text-brand sm:text-lg lg:flex lg:h-12 lg:items-center lg:justify-center lg:leading-6 lg:break-keep lg:whitespace-normal">
              <span className="lg:text-balance">{event.name}</span>
            </span>
            <span className="mt-0.5 block truncate nanum-regular text-xs text-muted-foreground lg:mt-2 lg:text-[13px] lg:leading-5">
              {formatDate(event.raceDate)}
              <span className="max-sm:hidden"> · {event.region}</span>
              <span className="lg:hidden"> · </span>
              <span className="nanum-bold text-brand lg:block">{deadline} 응모</span>
            </span>
          </span>
          <span className="flex size-7 shrink-0 items-center justify-center gap-1 rounded-full border border-brand/20 text-brand transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground lg:h-10 lg:w-full lg:border-brand lg:bg-brand lg:text-brand-foreground">
            <span className="hidden nanum-bold text-sm lg:inline">응모하기</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
        </span>
      </span>
    </a>
  );
}

/** 빈자리 안내 티켓 (PC 전용 · 진짜 티켓과 같은 크기) */
function FillerTicketCard({ ticket }: { ticket: FillerTicket }) {
  const { icon: Icon, eyebrow, title, description, action, href } = ticket;
  const external = href.startsWith("https://");
  const className =
    "group flex flex-col overflow-hidden rounded-3xl border-2 border-dashed border-white/45 bg-white/10 text-center text-white outline-none backdrop-blur-sm transition-[translate,background-color,border-color] duration-300 hover:-translate-y-2 hover:border-white/80 hover:bg-white/15 focus-visible:ring-3 focus-visible:ring-amber-300 motion-reduce:transition-none";
  const content = (
    <>
      <span className="flex h-34 flex-col items-center justify-center gap-3 border-b-2 border-dashed border-white/45">
        <span className="nanum-bold text-sm text-white/85">{eyebrow}</span>
        <Icon className="size-10" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <span className="flex flex-col gap-4 px-4 pt-5 pb-4">
        <span>
          <span className="flex h-12 items-center justify-center paperlogy-semibold text-base leading-6 break-keep">
            <span className="text-balance">{title}</span>
          </span>
          <span className="mt-2 block break-keep nanum-regular text-[13px] leading-5 text-white/80">
            {description}
          </span>
        </span>
        <span className="flex h-10 items-center justify-center gap-1 rounded-full border border-white/70 nanum-bold text-sm transition-colors duration-300 group-hover:bg-white group-hover:text-brand">
          {action}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </span>
      </span>
    </>
  );

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${title} (새 창)`} className={className}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

/** "2026-12-15" → "12월 15일" */
function formatDate(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  return `${month}월 ${day}일`;
}
