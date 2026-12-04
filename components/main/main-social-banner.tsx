import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Megaphone,
  Smartphone,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { InstagramIcon } from "@/components/main/main-registration-list";
import { APP_INSTAGRAM_URL, APP_TOSS_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

// 메인 "접수중" 밑: 인스타그램 배너 (빨강) · "접수예정" 밑: 토스 배너 (파랑)
// 뉴스레터 배너(main-newsletter.tsx)와 같은 디자인이에요. 달리는 러너 애니메이션은 app/globals.css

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
    track: "border-brand/20",
  },
  blue: {
    section: "from-blue-500/10 to-sky-50 dark:to-sky-500/10",
    circleTop: "bg-blue-500/6",
    circleBottom: "bg-sky-300/15",
    dotTop: "bg-blue-500/20",
    dotBottom: "bg-sky-400/30",
    eyebrow: "border-blue-500/20 text-blue-600 dark:text-blue-400",
    button: "bg-blue-600 text-white hover:bg-blue-600/90",
    track: "border-blue-500/25",
  },
};

type Props = {
  id: string; // 제목 id (aria-labelledby용)
  tone: keyof typeof TONES;
  eyebrow: string;
  title: string;
  description: string; // 모바일에서는 안 보여요
  chips: { label: string; icon: LucideIcon; iconClass: string }[];
  href: string; // 새 창으로 열려요
  buttonLabel: string;
  icon: React.ReactNode; // 제목 위 배지
  buttonIcon: React.ReactNode;
  messages: [string, string, string]; // 러너 말풍선 (세 번째는 모바일에서 안 보여요)
};

export function MainInstagram() {
  return (
    <SocialBanner
      id="main-instagram-title"
      tone="brand"
      eyebrow="RUNZOA INSTAGRAM"
      title="인스타그램에서도 만나요!"
      description="새로운 대회 소식과 접수 일정을 런조아 인스타그램 @runzoa_official에서도 볼 수 있어요."
      chips={[
        { label: "새로운 대회 소식", icon: Megaphone, iconClass: "text-blue-500" },
        { label: "접수 일정", icon: CalendarCheck, iconClass: "text-violet-500" },
      ]}
      href={APP_INSTAGRAM_URL}
      buttonLabel="인스타그램 보러 가기"
      icon={<InstagramIcon className="size-3.5 bg-current" />}
      buttonIcon={<InstagramIcon className="size-4 bg-current" />}
      messages={["팔로우해야겠다!", "대회 소식 발견!", "같이 달릴 사람?"]}
    />
  );
}

export function MainToss() {
  return (
    <SocialBanner
      id="main-toss-title"
      tone="blue"
      eyebrow="RUNZOA IN TOSS"
      title="토스에서도 볼 수 있어요!"
      description="앱을 따로 설치하지 않아도 토스에서 런조아를 바로 열고 대회 일정을 확인할 수 있어요."
      chips={[
        { label: "설치 없이 바로", icon: Zap, iconClass: "text-amber-500" },
        { label: "대회 일정 확인", icon: CalendarDays, iconClass: "text-blue-500" },
      ]}
      href={APP_TOSS_URL}
      buttonLabel="토스에서 런조아 열기"
      icon={<Smartphone className="size-3.5" aria-hidden="true" />}
      buttonIcon={<Smartphone className="size-4" aria-hidden="true" />}
      messages={["토스에도 있네!", "설치 없이 바로!", "접수일 확인 완료!"]}
    />
  );
}

function SocialBanner({
  id,
  tone,
  eyebrow,
  title,
  description,
  chips,
  href,
  buttonLabel,
  icon,
  buttonIcon,
  messages,
}: Props) {
  const t = TONES[tone];

  return (
    <section
      aria-labelledby={id}
      className={cn("relative overflow-hidden bg-linear-to-br via-background", t.section)}
    >
      <span
        className={cn(
          "pointer-events-none absolute -top-28 -right-20 size-72 rounded-full",
          t.circleTop,
        )}
        aria-hidden="true"
      />
      <span
        className={cn(
          "pointer-events-none absolute -bottom-36 -left-20 size-80 rounded-full",
          t.circleBottom,
        )}
        aria-hidden="true"
      />
      <span
        className={cn(
          "pointer-events-none absolute top-16 right-[16%] hidden size-3 rounded-full lg:block",
          t.dotTop,
        )}
        aria-hidden="true"
      />
      <span
        className={cn(
          "pointer-events-none absolute bottom-20 left-[13%] hidden size-2 rounded-full lg:block",
          t.dotBottom,
        )}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-80 flex-col items-center justify-center py-12 text-center sm:py-14">
          <p
            className={cn(
              "inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 paperlogy-semibold text-xs backdrop-blur-sm",
              t.eyebrow,
            )}
          >
            {icon}
            {eyebrow}
          </p>

          <h2
            id={id}
            className="mt-6 max-w-3xl break-keep paperlogy-semibold text-3xl leading-[1.15] tracking-tight text-balance sm:text-5xl"
          >
            {title}
          </h2>

          <p className="mt-4 max-w-xl break-keep text-balance nanum-regular text-sm leading-6 text-muted-foreground max-sm:hidden sm:text-[15px]">
            {description}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2 nanum-regular text-sm text-muted-foreground">
            {chips.map(({ label, icon: Icon, iconClass }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1.5 backdrop-blur-sm"
              >
                <Icon className={cn("size-3.5", iconClass)} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>

          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${buttonLabel} (새 창)`}
            className={cn(
              "group mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 nanum-bold text-sm transition-colors duration-300 ease-out",
              t.button,
            )}
          >
            {buttonIcon}
            {buttonLabel}
            <ArrowRight
              className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>

      {/* 달리는 러너들 */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 overflow-hidden"
        aria-hidden="true"
      >
        <div className={cn("absolute inset-x-0 bottom-1.5 border-t border-dashed", t.track)} />
        <div
          className="detail-title-runner absolute bottom-0.5 left-0"
          style={{ animationDuration: "25s", animationDelay: "-6s" }}
        >
          <span className="promo-runner-message" style={{ animationDelay: "-2s" }}>
            {messages[0]}
          </span>
          <span className="detail-title-runner-icon block text-xl leading-none drop-shadow-sm">
            🏃🏻‍♀️
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-0 left-0"
          style={{ animationDuration: "35s", animationDelay: "-23s" }}
        >
          <span className="promo-runner-message" style={{ animationDelay: "-8s" }}>
            {messages[1]}
          </span>
          <span className="newsletter-runner-jump block text-[22px] leading-none drop-shadow-sm">
            🏃🏽‍♂️
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-1 left-0 hidden sm:block"
          style={{ animationDuration: "44s", animationDelay: "-30s" }}
        >
          <span className="promo-runner-message" style={{ animationDelay: "-14s" }}>
            {messages[2]}
          </span>
          <span className="detail-title-runner-icon detail-title-runner-icon--two block text-lg leading-none drop-shadow-sm">
            🏃🏾
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-0 left-0 hidden sm:block"
          style={{ animationDuration: "19s", animationDelay: "-8s" }}
        >
          <span className="newsletter-runner-rabbit block text-xl leading-none drop-shadow-sm">
            🐇
          </span>
        </div>
        <div
          className="detail-title-runner absolute bottom-0 left-0"
          style={{ animationDuration: "72s", animationDelay: "-46s" }}
        >
          <span className="newsletter-runner-turtle block text-lg leading-none drop-shadow-sm">
            🐢
          </span>
        </div>
      </div>
    </section>
  );
}
