import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";

import { ADVERTISE_CONTACT_HREF } from "@/components/advertise/advertise-section-title";
import {
  APP_COPYRIGHT,
  APP_EMAIL,
  APP_ENG_NAME,
  APP_INSTAGRAM_URL,
  APP_NAME,
  APP_PHONE,
  APP_TOSS_URL,
} from "@/lib/constants";

// 광고 안내(/advertise) 마지막 섹션: 문의 + 간단한 푸터
// 이 페이지는 사이트 기본 푸터를 숨겨서(data-standalone) 여기서 따로 보여줘요.

const FOOTER_LINKS = [
  { label: "런조아 홈", href: "/" },
  { label: "인스타그램", href: APP_INSTAGRAM_URL, external: true },
  { label: "토스 미니앱", href: APP_TOSS_URL, external: true },
];

export function AdvertiseContact() {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="advertise-contact-title"
        className="relative isolate overflow-hidden bg-neutral-950 py-24 text-white sm:py-32"
      >
        {/* 위쪽 가운데에 은은한 빨간 빛 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_oklab,var(--color-brand)_22%,transparent),transparent)]"
        />

        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 text-center sm:px-6">
          <p className="paperlogy-semibold text-sm text-brand">Contact</p>
          <h2
            id="advertise-contact-title"
            className="mt-5 break-keep paperlogy-semibold text-3xl leading-tight tracking-tight text-balance sm:text-5xl"
          >
            대회 홍보는 런조아가 맡을게요.
            <br />
            주최 측은{" "}
            <span className="text-brand">대회 준비에만 집중하세요.</span>
          </h2>
          <p className="mt-6 break-keep text-balance nanum-regular text-[15px] leading-7 text-white/60 sm:text-base">
            포스터와 요강만 보내 주시면 인스타그램과 메인 배너, 뉴스레터로
            러너들에게 알려 드려요. 궁금한 점은 편하게 문의해 주세요.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href={ADVERTISE_CONTACT_HREF}
              className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand px-8 nanum-bold text-base text-brand-foreground transition-colors hover:bg-brand/90"
            >
              문의하기
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <a
              href={`tel:${APP_PHONE.replaceAll("-", "")}`}
              aria-label={`대표번호 ${APP_PHONE}로 전화하기`}
              className="inline-flex h-14 items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-7 nanum-bold text-base tabular-nums transition-colors hover:bg-white/10"
            >
              <Phone className="size-4" aria-hidden="true" />
              {APP_PHONE}
            </a>
          </div>

          <a
            href={`mailto:${APP_EMAIL}`}
            className="mt-8 nanum-regular text-[15px] text-white/90 underline-offset-4 hover:underline"
          >
            {APP_EMAIL}
          </a>
          <p className="mt-2 nanum-regular text-sm text-white/50">
            전화 문의도 환영해요.
          </p>
        </div>
      </section>

      {/* 간단한 푸터 */}
      <footer className="bg-background text-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
          <div>
            <p className="paperlogy-black text-2xl uppercase leading-none text-brand">
              {APP_ENG_NAME}
            </p>
            <p className="mt-3 break-keep nanum-regular text-sm leading-5 text-muted-foreground">
              {APP_NAME} · 대표번호 {APP_PHONE} · {APP_EMAIL}
            </p>
            <p className="mt-4 nanum-regular text-xs text-muted-foreground/80">
              {APP_COPYRIGHT}
            </p>
          </div>
          <nav aria-label="광고 안내 하단 메뉴">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 nanum-regular text-sm text-muted-foreground">
              {FOOTER_LINKS.map(({ label, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external
                      ? {
                          target: "_blank",
                          rel: "noopener noreferrer",
                          "aria-label": `${label} (새 창)`,
                        }
                      : {})}
                    className="transition-colors hover:text-foreground"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </>
  );
}
