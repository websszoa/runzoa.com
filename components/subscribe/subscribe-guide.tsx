import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

import { PageTitle } from "@/components/page/page-title";
import { SubscribeNav } from "@/components/subscribe/subscribe-nav";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// 소식 받기 안내 페이지의 공통 틀 (카카오 캘린더 · 토스 미니앱)
// 맨 위 제목 → 소개 배너(버튼) → 이용 방법 3단계 → 알아두세요

export type SubscribeStep = { icon: LucideIcon; title: string; description: string };
export type SubscribeNote = { icon: LucideIcon; content: React.ReactNode };

export function SubscribeGuide({
  id,
  href,
  icon,
  eyebrow,
  title,
  description,
  hero,
  steps,
  notes,
}: {
  id: string; // 제목 연결용 (페이지마다 다르게)
  href: string; // 지금 페이지 주소 (탭 메뉴 강조용)
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  hero: {
    title: string;
    description: string;
    action: { label: string; href: string };
    className?: string; // 배너 배경색
  };
  steps: SubscribeStep[];
  notes: SubscribeNote[];
}) {
  const external = hero.action.href.startsWith("https://");

  return (
    <main className="w-full flex-1">
      <PageTitle icon={icon} eyebrow={eyebrow} title={title} description={description} />
      <SubscribeNav href={href} />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        {/* 소개 배너 */}
        <section
          aria-labelledby={`${id}-hero-title`}
          className={cn("rounded-3xl bg-muted/40 px-6 py-10 sm:px-10 sm:py-12", hero.className)}
        >
          <h2
            id={`${id}-hero-title`}
            className="break-keep paperlogy-semibold text-2xl leading-[1.3] tracking-tight text-balance sm:text-4xl"
          >
            {hero.title}
          </h2>
          <p className="mt-4 max-w-xl break-keep nanum-regular text-sm leading-6 text-muted-foreground sm:text-[15px]">
            {hero.description}
          </p>
          <Link
            href={hero.action.href}
            {...(external && { target: "_blank", rel: "noopener noreferrer" })}
            className={cn(
              buttonVariants(),
              "group mt-7 h-12 gap-2 rounded-full bg-brand px-6 nanum-bold text-[15px] text-brand-foreground hover:bg-brand/90",
            )}
          >
            {hero.action.label}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
            {external && <span className="sr-only">(새 창)</span>}
          </Link>
        </section>

        {/* 이용 방법 */}
        <section aria-labelledby={`${id}-steps-title`}>
          <h2 id={`${id}-steps-title`} className="paperlogy-semibold text-2xl">
            이용 방법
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
        </section>
      </div>
    </main>
  );
}
