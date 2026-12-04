import Link from "next/link";
import { cacheLife } from "next/cache";
import { APP_INSTAGRAM_URL, APP_SLOGAN, APP_TOSS_URL } from "@/lib/constants";
import { MarathonSearchForm } from "@/components/marathon/marathon-search-form";
import {
  getKoreanToday,
  getOpenRegistrations,
  getTbaRegistrations,
  getUpcomingMarathons,
  getUpcomingRegistrations,
} from "@/lib/marathons";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Flag,
  Smartphone,
  Sparkles,
  TimerReset,
} from "lucide-react";

// 숫자는 아래 섹션(접수중·접수 예정·접수 미정)과 같은 함수로 계산해서 항상 일치해요.
// "use cache" + cacheLife("hours"): 정적 HTML로 보내되(SEO·속도), 1시간마다 다시 계산해요.
async function getHeroStats() {
  "use cache";
  cacheLife("hours");

  const now = Date.now();
  const today = getKoreanToday(now);

  return {
    today,
    // 현재 확인 가능한 대회: 아직 열리지 않은 대회 (취소 제외)
    available: getUpcomingMarathons(now).length,
    open: getOpenRegistrations(now).length,
    upcoming: getUpcomingRegistrations(now).length,
    tba: getTbaRegistrations(now).length,
  };
}

export async function MainHero() {
  const stats = await getHeroStats();

  return (
    <section
      aria-labelledby="main-hero-title"
      className="relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-size-[48px_48px] bg-position-[0_-1px] opacity-35 mask-[linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-10 sm:px-6 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:px-8 lg:py-20">
        {/* 왼쪽: 제목 + 검색 */}
        <div className="max-w-3xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 nanum-regular text-sm text-muted-foreground">
            <Sparkles aria-hidden="true" className="size-3.5 text-brand" />
            {APP_SLOGAN}
          </p>

          <h1
            id="main-hero-title"
            className="break-keep paperlogy-semibold text-balance text-[clamp(2.25rem,12vw,3rem)] leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl"
          >
            달리고 싶은 <br />
            마라톤 대회를 찾는
            <br />
            가장 빠른 방법.
          </h1>

          <MarathonSearchForm id="hero-race-query" className="mt-9" />
        </div>

        {/* 오른쪽: 대회 현황 카드 */}
        <div className="relative mx-auto w-full max-w-xl">
          <div
            aria-hidden="true"
            className="absolute -inset-10 -z-10 rounded-full bg-brand/10 blur-3xl"
          />

          <div className="overflow-hidden rounded-2xl border bg-card">
            <div className="flex min-h-14 items-center gap-2 border-b px-5 sm:px-6">
              <span className="pt-1 paperlogy-black text-xl uppercase tracking-wide text-brand">
                Runzoa live
              </span>
              <time
                dateTime={stats.today}
                className="ml-auto pt-1 nanum-regular text-sm text-muted-foreground"
              >
                {stats.today.replaceAll("-", ".")} 기준
              </time>
            </div>

            <div className="grid grid-cols-2 gap-px bg-border">
              <Link
                href="/marathon"
                className="group flex min-h-44 flex-col justify-between bg-background p-6 transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:outline-none"
              >
                <span className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <Flag className="size-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </span>
                <span>
                  <span className="nanum-regular text-sm text-muted-foreground">
                    현재 확인 가능한 대회
                  </span>
                  <strong className="mt-1 block nanum-bold text-5xl leading-none tracking-tight tabular-nums">
                    {stats.available.toLocaleString("ko-KR")}
                    <span className="ml-1.5 nanum-regular text-base text-muted-foreground">
                      개
                    </span>
                  </strong>
                </span>
              </Link>

              <Link
                href="/marathon/open"
                className="group flex min-h-44 flex-col justify-between bg-brand p-6 text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:bg-brand/90 focus-visible:outline-none"
              >
                <span className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
                    <CalendarCheck className="size-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 nanum-bold text-[11px] text-brand">
                    접수중
                    <ArrowRight
                      className="size-3 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span>
                  <span className="nanum-regular text-sm text-white/75">
                    지금 접수 중인 대회
                  </span>
                  <strong className="mt-1 block nanum-bold text-5xl leading-none tracking-tight tabular-nums">
                    {stats.open.toLocaleString("ko-KR")}
                    <span className="ml-1.5 nanum-regular text-base text-white/70">
                      개
                    </span>
                  </strong>
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-px border-t bg-border">
              <StatLink
                href="/marathon/upcoming"
                label="접수 예정"
                value={stats.upcoming}
                icon={
                  <TimerReset
                    className="size-4 shrink-0 text-blue-500"
                    aria-hidden="true"
                  />
                }
              />
              <StatLink
                href="/marathon/tba"
                label="접수 미정"
                value={stats.tba}
                icon={
                  <CalendarDays
                    className="size-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                }
              />
            </div>

            <ExternalBanner
              href={APP_INSTAGRAM_URL}
              ariaLabel="런조아 인스타그램 새 창에서 보기"
              title="새로운 대회 소식, 인스타그램에서 만나요"
              description="@runzoa_official"
              icon={
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10">
                  <span
                    aria-hidden="true"
                    className="size-4.5 bg-brand"
                    style={{
                      mask: "url('/svg/instagram.svg') center / contain no-repeat",
                      WebkitMask:
                        "url('/svg/instagram.svg') center / contain no-repeat",
                    }}
                  />
                </span>
              }
              arrowClassName="text-muted-foreground group-hover:text-brand"
            />

            <ExternalBanner
              href={APP_TOSS_URL}
              ariaLabel="토스 앱에서 런조아 새 창으로 열기"
              title="이제 토스 앱에서도 런조아를 만나보세요"
              description="앱 설치 없이 토스에서 바로 시작해요"
              icon={
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                  <Smartphone className="size-4.5" aria-hidden="true" />
                </span>
              }
              arrowClassName="text-blue-500"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function StatLink({
  href,
  label,
  value,
  icon,
}: {
  href: string;
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex min-w-0 items-center justify-center gap-1.5 bg-background px-2 py-3.5 nanum-regular text-sm text-muted-foreground transition-colors hover:text-brand"
    >
      {icon}
      <span className="truncate">{label}</span>
      <strong className="nanum-bold text-foreground tabular-nums">
        {value}
      </strong>
    </Link>
  );
}

function ExternalBanner({
  href,
  ariaLabel,
  title,
  description,
  icon,
  arrowClassName,
}: {
  href: string;
  ariaLabel: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  arrowClassName: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className="group flex items-center gap-3 border-t bg-background px-5 py-4 transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:outline-none sm:px-6"
    >
      {icon}
      <span className="min-w-0">
        <span className="block nanum-bold text-sm text-foreground">
          {title}
        </span>
        <span className="block nanum-regular text-xs text-muted-foreground">
          {description}
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className={`ml-auto size-4 shrink-0 transition-transform group-hover:translate-x-1 ${arrowClassName}`}
      />
    </a>
  );
}
