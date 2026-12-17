"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AdvertiseScrollLink } from "@/components/advertise/advertise-scroll-link";
import { ADVERTISE_CONTACT_HREF } from "@/components/advertise/advertise-section-title";
import { APP_ENG_NAME, APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

// 광고 안내(/advertise) 전용 헤더 (사이트 기본 헤더 대신)
// - 화면 위에 고정(fixed)돼요. 맨 위에서는 투명하고, 조금 내려가면 어두운 배경이 깔려요.
// - 메뉴를 누르면 해당 섹션으로 GSAP 스크롤 이동해요. (헤더 높이만큼 덜 내려가요)

const MENU: { label: string; href: `#${string}` }[] = [
  { label: "런조아 소개", href: "#about" },
  { label: "함께한 대회", href: "#cases" },
  { label: "광고 상품", href: "#products" },
  { label: "런조아의 지금", href: "#now" },
];

export function AdvertiseHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 10);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      data-advertise-header
      className={cn(
        "fixed inset-x-0 top-0 z-100 border-b text-white transition-colors duration-300",
        scrolled
          ? "border-white/10 bg-neutral-950/60 backdrop-blur-xl"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="flex h-16 w-full items-center justify-between gap-6 px-4 sm:h-20 sm:px-6 lg:px-10">
        <Link
          href="/"
          aria-label={`${APP_NAME} 홈으로`}
          className="paperlogy-black text-2xl uppercase leading-none text-white"
        >
          {APP_ENG_NAME}
        </Link>
        <nav aria-label="광고 안내 메뉴" className="flex items-center gap-1 sm:gap-2">
          {MENU.map(({ label, href }) => (
            <AdvertiseScrollLink
              key={href}
              href={href}
              className="rounded-md px-3 py-2 nanum-regular text-sm text-white/70 transition-colors hover:text-white max-md:hidden"
            >
              {label}
            </AdvertiseScrollLink>
          ))}
          <Link
            href={ADVERTISE_CONTACT_HREF}
            className="ml-1 inline-flex h-9 items-center rounded-full border border-white/25 px-4 nanum-bold text-sm transition-colors hover:bg-white/10"
          >
            문의하기
          </Link>
        </nav>
      </div>
    </header>
  );
}
