import { ArrowUpRight, CalendarHeart, Globe, Mail, Smartphone, type LucideIcon } from "lucide-react";

import { AdvertiseSectionTitle } from "@/components/advertise/advertise-section-title";
import { InstagramIcon } from "@/components/main/main-registration-list";
import { APP_INSTAGRAM_URL, APP_TOSS_URL } from "@/lib/constants";

// 광고 안내(/advertise) 두 번째 섹션: 런조아 채널 소개
// 첫 번째 카드(웹사이트)는 PC에서 두 칸을 차지해요.

const CHANNELS: {
  icon: LucideIcon | "instagram";
  name: string;
  handle: string;
  description: string;
  href: string;
  external?: boolean;
}[] = [
  {
    icon: Globe,
    name: "웹사이트",
    handle: "runzoa.com",
    description:
      "전국 마라톤·트레일러닝 대회의 일정과 접수 정보를 한곳에 모았어요. 러너들이 다음 대회를 찾을 때 가장 먼저 들르는 곳이에요.",
    href: "/",
  },
  {
    icon: "instagram",
    name: "인스타그램",
    handle: "@runzoa_official",
    description: "새로운 대회 소식과 접수 일정, 무료 참가권 이벤트를 올려요.",
    href: APP_INSTAGRAM_URL,
    external: true,
  },
  {
    icon: Mail,
    name: "뉴스레터",
    handle: "매주 월요일",
    description: "접수가 열리고 닫히는 대회를 골라 구독자에게 메일로 보내요.",
    href: "/newsletter",
  },
  {
    icon: Smartphone,
    name: "토스 미니앱",
    handle: "앱 설치 없이",
    description: "원하는 대회의 접수 시작을 토스 알림으로 알려 드려요.",
    href: APP_TOSS_URL,
    external: true,
  },
  {
    icon: CalendarHeart,
    name: "캘린더 구독",
    handle: "네이버 · 카카오",
    description: "접수일과 대회일을 러너의 캘린더에 바로 넣어 드려요.",
    href: "/calendar/naver",
  },
];

export function AdvertiseAbout() {
  return (
    <section
      id="about"
      aria-labelledby="advertise-about-title"
      className="bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdvertiseSectionTitle
          id="advertise-about-title"
          eyebrow="ABOUT RUNZOA"
          title={
            <>
              러너가 대회를 찾는 모든 순간,
              <br />
              <span className="text-brand">런조아</span>가 있어요.
            </>
          }
          description="대회를 고르고, 접수일을 챙기고, 소식을 받아보는 순간까지. 런조아는 웹사이트와 SNS, 메일과 알림으로 러너 곁에 있어요."
        />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHANNELS.map(({ icon: Icon, name, handle, description, href, external }, index) => (
            <li key={name} className={index === 0 ? "sm:col-span-2" : undefined}>
              <a
                href={href}
                {...(external
                  ? {
                      target: "_blank",
                      rel: "noopener noreferrer",
                      "aria-label": `${name} ${handle} (새 창)`,
                    }
                  : {})}
                className="group flex h-full flex-col rounded-3xl border bg-muted/30 p-6 transition-colors hover:border-brand/40 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    {Icon === "instagram" ? (
                      <InstagramIcon className="size-6 bg-current" />
                    ) : (
                      <Icon className="size-6" aria-hidden="true" />
                    )}
                  </span>
                  <ArrowUpRight
                    className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="nanum-bold text-xl">{name}</span>
                  <span className="nanum-regular text-sm text-muted-foreground">{handle}</span>
                </h3>
                <p className="mt-3 break-keep nanum-regular text-[15px] leading-7 text-muted-foreground">
                  {description}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
