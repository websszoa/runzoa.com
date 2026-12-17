import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ADVERTISE_CONTACT_HREF } from "@/components/advertise/advertise-section-title";
import { APP_ENG_NAME, APP_NAME, DEFAULT_COVER_URL, getMarathonCoverUrl } from "@/lib/constants";
import { getRunningMarathons, isDomestic } from "@/lib/marathons";

// 광고 안내(/advertise) 첫 화면: 전용 헤더 + 큰 문구 + 버튼
// 배경은 2027년 국내 대회 포스터를 기울여 깔고 어둡게 덮어요.

// 헤더 메뉴 (페이지 아래 섹션 id로 이동해요)
const MENU = [
  { label: "함께한 대회", href: "#cases" },
  { label: "광고 상품", href: "#products" },
  { label: "진행 과정", href: "#process" },
];

export function AdvertiseHero() {
  // 포스터가 없는 대회는 빼요
  const posters = getRunningMarathons()
    .filter((m) => isDomestic(m) && m.event.startDate >= "2027-01-01")
    .map((m) => getMarathonCoverUrl(m.slug))
    .filter((src) => src !== DEFAULT_COVER_URL)
    .slice(0, 24);

  return (
    <section
      aria-labelledby="advertise-hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-neutral-950 text-white"
    >
      {/* 배경: 대회 포스터 + 어둡게 덮기 */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute -inset-x-1/4 -inset-y-1/4 grid -rotate-6 grid-cols-4 gap-3 opacity-60 sm:grid-cols-6 lg:grid-cols-8">
          {posters.map((src) => (
            <div key={src} className="relative aspect-3/4 overflow-hidden rounded-xl bg-neutral-800">
              <Image src={src} alt="" fill unoptimized sizes="200px" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-neutral-950/70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,var(--color-neutral-950)_75%)]" />
      </div>

      {/* 헤더 (사이트 기본 헤더 대신) */}
      <header className="flex h-16 w-full items-center justify-between gap-6 px-4 sm:h-20 sm:px-6 lg:px-10">
        <Link
          href="/"
          aria-label={`${APP_NAME} 홈으로`}
          className="paperlogy-black text-2xl uppercase leading-none text-white"
        >
          {APP_ENG_NAME}
        </Link>
        <nav aria-label="광고 안내 메뉴" className="flex items-center gap-1 sm:gap-2">
          {MENU.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              className="rounded-md px-3 py-2 nanum-regular text-sm text-white/70 transition-colors hover:text-white max-md:hidden"
            >
              {label}
            </a>
          ))}
          <Link
            href={ADVERTISE_CONTACT_HREF}
            className="ml-1 inline-flex h-9 items-center rounded-full border border-white/25 px-4 nanum-bold text-sm transition-colors hover:bg-white/10"
          >
            문의하기
          </Link>
        </nav>
      </header>

      {/* 가운데 문구 */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-4 pt-10 pb-24 text-center sm:px-6 lg:px-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 paperlogy-medium text-sm text-white/90 backdrop-blur-sm">
          <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
          RUNZOA PARTNERSHIP
        </p>

        <h1
          id="advertise-hero-title"
          className="mt-7 break-keep paperlogy-semibold text-[40px] leading-[1.15] tracking-tight sm:text-6xl lg:text-7xl"
        >
          러너가 모이는 곳
          <br />
          브랜드가 ...<span className="text-brand">연결</span>... 되는 곳
        </h1>

        <p className="mt-8 break-keep nanum-regular text-base sm:text-base">
          마라톤 일정부터 접수 정보까지. 러닝에 관심 있는 사람들과 브랜드를 연결합니다.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a
            href="#cases"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-7 nanum-bold text-[15px] transition-colors hover:bg-white/10 sm:h-14"
          >
            함께한 대회 보기
          </a>
          <Link
            href={ADVERTISE_CONTACT_HREF}
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 nanum-bold text-[15px] text-brand-foreground transition-colors hover:bg-brand/90 sm:h-14"
          >
            광고 문의하기
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
