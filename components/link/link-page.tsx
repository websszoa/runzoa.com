import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { LinkRace, getLinkPage } from "@/lib/pages";
import { LinkCopyButton } from "@/components/link/link-copy-button";
import {
  AlarmClock,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarHeart,
  CalendarPlus,
  Gift,
  Home,
  Megaphone,
  Smartphone,
  Star,
  type LucideIcon,
} from "lucide-react";
import {
  APP_COPYRIGHT,
  APP_EMAIL,
  APP_INSTAGRAM_URL,
  APP_NAME,
  APP_THREADS_URL,
} from "@/lib/constants";

// 링크 모음 (runzoa.com과 같은 디자인: 빨간 배경 + 프로필 + 대회 링크 + 달리는 러너)

const RUNNERS = [
  {
    icon: "🏃🏻‍♂️",
    message: "포기하고 싶다!!",
    duration: "22s",
    delay: "-2s",
    messageDelay: "-1s",
    className: "bottom-1.5 text-xl",
  },
  {
    icon: "🏃🏽‍♀️",
    message: "달려!",
    duration: "29s",
    delay: "-11s",
    messageDelay: "-4s",
    className: "bottom-1 text-lg",
  },
  {
    icon: "🏃🏿",
    message: "조금만 더!",
    duration: "36s",
    delay: "-20s",
    messageDelay: "-7s",
    className: "bottom-2 text-[22px]",
  },
];

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: APP_INSTAGRAM_URL,
    path: "M5.10091 1.04896C4.3561 1.0841 3.84748 1.20296 3.40284 1.37768C2.94266 1.55702 2.55262 1.79768 2.16454 2.18716C1.77645 2.57664 1.53747 2.96696 1.35939 3.42784C1.18705 3.87347 1.07029 4.38251 1.03739 5.12773C1.00449 5.87295 0.997211 6.11249 1.00085 8.01342C1.00449 9.91435 1.01289 10.1526 1.04901 10.8994C1.08457 11.6441 1.20301 12.1525 1.37773 12.5973C1.55735 13.0575 1.79773 13.4474 2.18736 13.8356C2.57698 14.2238 2.96702 14.4623 3.42902 14.6406C3.87422 14.8127 4.3834 14.93 5.12849 14.9626C5.87357 14.9952 6.11339 15.0028 8.01376 14.9992C9.91412 14.9955 10.1534 14.9871 10.9 14.9517C11.6466 14.9163 12.1524 14.797 12.5974 14.6231C13.0576 14.4431 13.4477 14.2031 13.8357 13.8134C14.2236 13.4236 14.4625 13.033 14.6404 12.5718C14.8129 12.1266 14.9301 11.6175 14.9624 10.8729C14.995 10.1257 15.0027 9.88719 14.9991 7.98654C14.9954 6.08589 14.9869 5.84761 14.9515 5.10113C14.9161 4.35465 14.7975 3.84771 14.6229 3.40264C14.443 2.94246 14.2029 2.55284 13.8134 2.16434C13.4239 1.77584 13.0331 1.53714 12.572 1.35962C12.1265 1.18728 11.6176 1.06982 10.8726 1.03762C10.1275 1.00542 9.88766 0.997156 7.9866 1.0008C6.08553 1.00444 5.84753 1.01256 5.10091 1.04896ZM5.18267 13.7033C4.50016 13.6736 4.12958 13.5602 3.88262 13.4653C3.55558 13.3393 3.32262 13.187 3.0765 12.9433C2.83038 12.6995 2.67918 12.4657 2.5515 12.1394C2.4556 11.8924 2.3401 11.5223 2.30818 10.8398C2.27346 10.1021 2.26618 9.88061 2.26212 8.01174C2.25806 6.14287 2.2652 5.92167 2.29754 5.18373C2.32666 4.50179 2.44076 4.13079 2.53554 3.88397C2.66154 3.55651 2.8133 3.32396 3.0576 3.07798C3.3019 2.832 3.535 2.68052 3.86162 2.55284C4.1083 2.45652 4.47846 2.342 5.16069 2.30952C5.89891 2.27452 6.12011 2.26752 7.9887 2.26346C9.85728 2.2594 10.079 2.2664 10.8175 2.29888C11.4995 2.32856 11.8706 2.44154 12.1172 2.53688C12.4444 2.66288 12.6772 2.81422 12.9232 3.05894C13.1691 3.30366 13.3208 3.53593 13.4484 3.86325C13.5449 4.10923 13.6594 4.47925 13.6916 5.16189C13.7268 5.90011 13.7347 6.12145 13.7381 7.9899C13.7415 9.85835 13.7349 10.0802 13.7025 10.8179C13.6727 11.5004 13.5596 11.8711 13.4645 12.1184C13.3385 12.4453 13.1866 12.6784 12.9422 12.9242C12.6978 13.1701 12.4649 13.3215 12.1382 13.4492C11.8918 13.5454 11.5212 13.6602 10.8395 13.6927C10.1013 13.7274 9.8801 13.7347 8.01082 13.7387C6.14153 13.7428 5.92103 13.7352 5.18281 13.7033M10.8892 4.25875C10.8895 4.4249 10.939 4.58723 11.0316 4.72522C11.1241 4.86321 11.2555 4.97066 11.4091 5.03397C11.5627 5.09728 11.7317 5.11362 11.8946 5.08091C12.0575 5.04821 12.207 4.96793 12.3243 4.85023C12.4416 4.73253 12.5213 4.58269 12.5534 4.41968C12.5855 4.25666 12.5685 4.08778 12.5047 3.9344C12.4408 3.78103 12.3329 3.65003 12.1945 3.558C12.0562 3.46596 11.8937 3.41701 11.7275 3.41734C11.5048 3.41779 11.2914 3.50668 11.1342 3.66446C10.977 3.82225 10.8889 4.03601 10.8892 4.25875ZM4.4058 8.00698C4.40972 9.99219 6.02197 11.5979 8.00676 11.5941C9.99154 11.5903 11.5983 9.97819 11.5945 7.99298C11.5908 6.00777 9.9781 4.40169 7.99304 4.40561C6.00797 4.40953 4.40202 6.02205 4.4058 8.00698ZM5.66665 8.00446C5.66573 7.54296 5.80169 7.09156 6.05733 6.70733C6.31296 6.3231 6.6768 6.0233 7.10282 5.84585C7.52884 5.6684 7.99791 5.62126 8.45072 5.7104C8.90353 5.79953 9.31974 6.02094 9.64671 6.34663C9.97369 6.67231 10.1967 7.08764 10.2877 7.54009C10.3786 7.99255 10.3333 8.4618 10.1576 8.88852C9.9818 9.31524 9.68345 9.68026 9.30023 9.93741C8.91702 10.1946 8.46615 10.3323 8.00466 10.3332C7.69822 10.3339 7.39466 10.2741 7.11131 10.1575C6.82796 10.0408 6.57038 9.8694 6.35326 9.65315C6.13615 9.43689 5.96377 9.17999 5.84596 8.8971C5.72815 8.61422 5.66722 8.3109 5.66665 8.00446Z",
  },
  {
    label: "Threads",
    href: APP_THREADS_URL,
    path: "M8.10849 15H8.10429C6.01549 14.986 4.40969 14.2972 3.33029 12.9532C2.37129 11.7562 1.87569 10.0916 1.85889 8.0056V7.9958C1.87569 5.9084 2.37129 4.2452 3.33169 3.0482C4.40969 1.7028 6.01689 1.014 8.10429 1H8.10849H8.11269C9.71429 1.0112 11.0541 1.4228 12.0943 2.2236C13.0729 2.9768 13.7617 4.0492 14.1411 5.4128L12.9511 5.7446C12.3071 3.4346 10.6775 2.2544 8.10709 2.2362C6.41029 2.2488 5.12649 2.7822 4.29209 3.821C3.51229 4.794 3.10909 6.1996 3.09369 8C3.10909 9.8004 3.51229 11.206 4.29349 12.179C5.12789 13.2192 6.41169 13.7526 8.10849 13.7638C9.63869 13.7526 10.6509 13.3956 11.4923 12.571C12.4527 11.6302 12.4359 10.4752 12.1279 9.7724C11.9473 9.358 11.6183 9.0136 11.1745 8.7518C11.0625 9.54 10.8119 10.1784 10.4255 10.66C9.90889 11.3026 9.17669 11.654 8.24989 11.7044C7.54849 11.7422 6.87229 11.577 6.34869 11.2368C5.72849 10.835 5.36589 10.2218 5.32669 9.5078C5.28889 8.8134 5.56469 8.175 6.10229 7.7102C6.61609 7.2664 7.33849 7.006 8.19249 6.957C8.82109 6.922 9.41049 6.95 9.95369 7.0396C9.88089 6.607 9.73529 6.2626 9.51689 6.0148C9.21729 5.6732 8.75389 5.4996 8.14069 5.4954C8.13509 5.4954 8.12949 5.4954 8.12389 5.4954C7.63109 5.4954 6.96189 5.6312 6.53629 6.2654L5.51149 5.578C6.08269 4.7296 7.00949 4.262 8.12389 4.262C8.13229 4.262 8.14069 4.262 8.14909 4.262C10.0125 4.2732 11.1227 5.4142 11.2333 7.405C11.2963 7.4316 11.3593 7.4596 11.4209 7.4876C12.2903 7.8964 12.9259 8.5152 13.2605 9.2782C13.7253 10.3408 13.7687 12.0726 12.3575 13.4544C11.2781 14.51 9.96909 14.9874 8.11269 15H8.10849ZM8.69369 8.1806C8.55229 8.1806 8.40949 8.1848 8.26249 8.1932C7.19149 8.2534 6.52369 8.7448 6.56149 9.4434C6.60069 10.1756 7.40849 10.5158 8.18549 10.4738C8.89949 10.436 9.82909 10.1574 9.98589 8.3094C9.59109 8.224 9.15849 8.1806 8.69369 8.1806Z",
  },
  {
    label: "이메일",
    href: `mailto:${APP_EMAIL}`,
    path: "M2.5 3h11A1.5 1.5 0 0 1 15 4.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 11.5v-7A1.5 1.5 0 0 1 2.5 3Zm0 1a.5.5 0 0 0-.32.116L8 8.966l5.82-4.85A.5.5 0 0 0 13.5 4h-11Zm11.5 1.15-5.68 4.733a.5.5 0 0 1-.64 0L2 5.15v6.35a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5V5.15Z",
  },
];

const focusClass =
  "outline-none focus-visible:ring-3 focus-visible:ring-white/70";
const circleButtonClass = cn(
  "flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition-colors hover:bg-white/20",
  focusClass,
);

/** 외부 주소면 새 창으로 열어요 */
const externalProps = (href: string) =>
  href.startsWith("http")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

export function LinkPage({
  data,
}: {
  data: Awaited<ReturnType<typeof getLinkPage>>;
}) {
  const { year, events, upcoming, open, openTotal } = data;

  return (
    // data-standalone: 사이트 헤더·푸터를 숨겨요 (app/globals.css)
    <main
      data-standalone
      className="relative isolate min-h-dvh w-full flex-1 overflow-hidden bg-[linear-gradient(135deg,#f1170f_0%,#e9231b_48%,#ff6a3d_100%)] px-4 pt-6 pb-24 text-white"
    >
      <div
        className="absolute -top-28 -right-20 -z-10 size-80 rounded-full bg-white/10 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 -left-24 -z-10 size-72 rounded-full bg-amber-300/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-size-[36px_36px] opacity-[0.08]"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-110 rounded-[2rem] border border-white/20 bg-white/10 px-5 py-7 backdrop-blur-sm sm:px-7 sm:py-9">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            aria-label={`${APP_NAME} 홈으로`}
            className={circleButtonClass}
          >
            <Home className="size-4" aria-hidden="true" />
          </Link>
          <LinkCopyButton className={circleButtonClass} />
        </div>

        {/* 프로필 */}
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <Image
              src="/icons/icon512.png"
              alt={`${APP_NAME} 로고`}
              width={112}
              height={112}
              loading="eager"
              className="size-24 rounded-full ring-4 ring-white/30 sm:size-28"
            />
            <span
              className="absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full bg-amber-300 text-red-700 ring-2 ring-white"
              aria-hidden="true"
            >
              <BadgeCheck className="size-4" />
            </span>
          </div>
          <h1 className="mt-4 paperlogy-semibold text-2xl tracking-tight">
            @runzoa_official
          </h1>
          <p className="mt-2 break-keep nanum-regular text-sm leading-5.5 text-white/85">
            &ldquo;{year && `${year} `}마라톤 일정&rdquo; &amp; &ldquo;접수중인
            대회&rdquo;
            <br />
            지금 바로 확인하세요
          </p>
        </div>

        <div className="mt-7 space-y-3">
          <MainLink title="런조아 홈" href="/" icon={Star} featured />
          <MainLink
            title="네이버 캘린더로 일정 구독하기"
            href="/calendar/naver"
            icon={CalendarHeart}
          />
          <MainLink
            title="카카오 캘린더에 대회 담기"
            href="/calendar/kakao"
            icon={CalendarPlus}
          />
          <MainLink
            title="토스 미니앱으로 접수 알림 받기"
            href="/toss"
            icon={Smartphone}
          />
        </div>

        {/* 응모 기간인 이벤트가 없으면 안 보여요 (data/events.json) */}
        {events.length > 0 && (
          <RaceSection
            id="link-event-title"
            title="이벤트 중인 대회"
            icon={Gift}
            total={events.length}
            className="border-t border-white/25 pt-6"
          >
            {events.map((race) => (
              <RaceLink
                key={race.slug}
                race={race}
                icon={Gift}
                iconClass={
                  race.isToday
                    ? "bg-purple-600 text-white"
                    : "bg-white text-brand"
                }
              />
            ))}
          </RaceSection>
        )}

        {upcoming.length > 0 && (
          <RaceSection
            id="link-upcoming-title"
            title="접수 예정인 대회"
            icon={AlarmClock}
            total={upcoming.length}
            className="border-t border-white/25 pt-6"
          >
            {upcoming.map((race) => (
              <RaceLink
                key={race.slug}
                race={race}
                icon={AlarmClock}
                iconClass={
                  race.isToday
                    ? "bg-purple-600 text-white"
                    : "bg-amber-300 text-red-700"
                }
              />
            ))}
          </RaceSection>
        )}

        {open.length > 0 && (
          <RaceSection
            id="link-open-title"
            title="지금 접수 중인 대회"
            icon={CalendarCheck}
            total={openTotal}
            className="border-t border-white/25 pt-6"
          >
            {open.map((race) => (
              <RaceLink
                key={race.slug}
                race={race}
                icon={Megaphone}
                iconClass="bg-white text-brand"
              />
            ))}
          </RaceSection>
        )}

        {open.length > 0 && (
          <Link
            href="/marathon/open"
            className={cn(
              "group mt-3 flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-3.5 nanum-bold text-sm text-brand transition-colors hover:bg-white/90",
              focusClass,
            )}
          >
            접수 중인 대회 더보기
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        )}

        <div className="mt-8 flex items-center justify-center gap-2">
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              {...externalProps(social.href)}
              aria-label={`${APP_NAME} ${social.label}`}
              className={cn(
                "flex size-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/85 transition-colors hover:bg-white hover:text-brand",
                focusClass,
              )}
            >
              <svg
                aria-hidden="true"
                className="size-4"
                viewBox="0 0 16 16"
                fill="currentColor"
              >
                <path d={social.path} />
              </svg>
            </a>
          ))}
        </div>

        <p className="mt-8 text-center nanum-regular text-xs text-white/70">
          {APP_COPYRIGHT}
        </p>
      </div>

      {/* 아래쪽을 달리는 러너 */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-x-0 bottom-1.5 border-t border-dashed border-white/35" />
        {RUNNERS.map((runner) => (
          <div
            key={runner.message}
            className={cn(
              "detail-title-runner absolute left-0",
              runner.className,
            )}
            style={{
              animationDuration: runner.duration,
              animationDelay: runner.delay,
            }}
          >
            <span
              className="promo-runner-message"
              style={{ animationDelay: runner.messageDelay }}
            >
              {runner.message}
            </span>
            <span className="detail-title-runner-icon block leading-none">
              {runner.icon}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}

function MainLink({
  title,
  href,
  icon: Icon,
  featured,
}: {
  title: string;
  href: string;
  icon: LucideIcon;
  featured?: boolean;
}) {
  return (
    <Link
      href={href}
      {...externalProps(href)}
      className={cn(
        "group relative flex items-center justify-center rounded-full border px-14 py-4 text-center nanum-bold text-sm transition-colors",
        featured
          ? "border-white bg-white text-brand hover:bg-white/90"
          : "border-white/30 bg-white/10 text-white hover:bg-white/20",
        focusClass,
      )}
    >
      <span
        className={cn(
          "absolute left-2.5 flex size-9 items-center justify-center rounded-full",
          featured ? "bg-brand text-white" : "bg-white text-brand",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      {title}
      <ArrowRight
        className="absolute right-4 size-4 transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

function RaceSection({
  id,
  title,
  icon: Icon,
  total,
  className,
  children,
}: {
  id: string;
  title: string;
  icon: LucideIcon;
  total: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn("mt-6", className)}>
      <div className="flex items-center justify-between px-2 nanum-regular text-xs text-white/90">
        <h2 id={id} className="inline-flex items-center gap-1.5">
          <Icon className="size-4" aria-hidden="true" />
          {title}
        </h2>
        <span>{total.toLocaleString("ko-KR")}개</span>
      </div>
      <ul className="mt-3 space-y-3">{children}</ul>
    </section>
  );
}

function RaceLink({
  race,
  icon: Icon,
  iconClass,
}: {
  race: LinkRace;
  icon: LucideIcon;
  iconClass: string;
}) {
  return (
    <li>
      <Link
        href={race.href}
        {...externalProps(race.href)}
        className={cn(
          "group relative flex items-center rounded-full border border-white/30 bg-white/10 py-2 pr-10 pl-14 text-white transition-colors hover:bg-white/20",
          focusClass,
        )}
      >
        <span
          className={cn(
            "absolute left-2.5 flex size-9 items-center justify-center rounded-full",
            iconClass,
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="mt-0.5 min-w-0 flex-1">
          <span className="block nanum-bold text-xs text-amber-200">
            [{race.badge}]
          </span>
          <span className="block truncate nanum-regular text-sm">
            {race.name}
          </span>
        </span>
        <ArrowRight
          className="absolute right-4 size-4 text-white/70 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
