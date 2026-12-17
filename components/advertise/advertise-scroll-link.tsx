"use client";

import type { ComponentProps, MouseEvent } from "react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

// 광고 안내(/advertise) 헤더 메뉴: 누르면 해당 섹션까지 GSAP으로 부드럽게 스크롤해요.
// - href는 "#cases"처럼 섹션 id를 넣어요. 섹션이 없으면 아무 일도 하지 않아요.
// - "동작 줄이기" 설정이면 애니메이션 없이 바로 이동해요.
// - 이동이 끝나면 주소에 #id를 남겨요.
export function AdvertiseScrollLink({
  href,
  onClick,
  ...props
}: ComponentProps<"a"> & { href: `#${string}` }) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(window, {
      duration: reduce ? 0 : 1,
      ease: "power3.inOut",
      // 고정 헤더에 가려지지 않게 헤더 높이만큼 덜 내려가요
      scrollTo: {
        y: target,
        offsetY: document.querySelector<HTMLElement>("[data-advertise-header]")?.offsetHeight ?? 0,
        autoKill: true,
      },
      onComplete: () => history.replaceState(null, "", href),
    });
  }

  return <a href={href} onClick={handleClick} {...props} />;
}
