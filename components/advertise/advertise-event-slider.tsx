"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";

// 광고 안내(/advertise) "함께한 대회" 슬라이드 (GSAP 무한 카드 슬라이더) · advertise-cases.tsx에서 써요
// - 카드가 한 줄로 끝없이 이어지고, 가운데 카드는 크게 · 양옆 카드는 작고 흐리게 보여요.
// - 10초마다 한 칸씩 넘어가요. 마우스를 올리면 멈춰요. "동작 줄이기" 설정이면 자동으로 넘어가지 않아요.
// - 좌우 버튼, 마우스 드래그, 손가락 스와이프로 넘길 수 있어요. 끌었다 놓을 때는 링크가 열리지 않아요.
// - 위치 계산: pos(지금 가운데에 있는 카드 번호, 소수 가능)를 GSAP으로 움직이고,
//   카드마다 가운데와의 거리(d)로 위치·크기·투명도를 정해요.

export type AdvertiseEvent = {
  image: string;
  name: string;
  raceDate: string;
  region: string;
  href: string;
};

// 넓은 화면에서도 양쪽 끝까지 카드가 차도록 최소 MIN_SLIDES장이 되게 목록을 이어 붙여요.
// 복사본은 화면 읽기·Tab 이동에서 빠져요.
const MIN_SLIDES = 14;
const AUTOPLAY_SECONDS = 10;
const GAP = 12; // 가운데 카드와 옆 카드 사이 간격(px)
const SIDE_SCALE = 0.82; // 옆 카드 크기
const DRAG_THRESHOLD = 6; // 이만큼(px) 움직여야 드래그로 봐요

export function EventSlider({ events }: { events: AdvertiseEvent[] }) {
  const copies = Math.max(1, Math.ceil(MIN_SLIDES / Math.max(events.length, 1)));
  const slides = Array.from({ length: copies }, (_, copy) =>
    events.map((event) => ({ ...event, copy })),
  ).flat();

  const trackRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ prev: () => void; next: () => void } | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>("[data-card]"));
    const count = cards.length;
    if (count === 0) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { pos: 0 };
    let cardWidth = 0;
    let step = 0;
    let center = 0;

    const measure = () => {
      cardWidth = cards[0].offsetWidth;
      // 가운데 카드(1배)와 옆 카드(SIDE_SCALE배) 사이가 GAP이 되도록
      step = cardWidth * (1 + SIDE_SCALE) / 2 + GAP;
      center = track.clientWidth / 2 - cardWidth / 2;
    };

    const render = () => {
      for (let i = 0; i < count; i++) {
        // 가운데와의 거리: -count/2 ~ count/2 로 감아서 끝없이 이어지게
        let d = (((i - state.pos) % count) + count) % count;
        if (d > count / 2) d -= count;
        const near = Math.min(Math.abs(d), 1);
        const far = Math.min(Math.abs(d), 3);
        // 옆 카드부터는 SIDE_SCALE 크기라서, 그 바깥 카드는 작은 카드 간격으로 붙여요
        const shift =
          Math.abs(d) <= 1
            ? d * step
            : Math.sign(d) * (step + (Math.abs(d) - 1) * (cardWidth * SIDE_SCALE + GAP));
        gsap.set(cards[i], {
          x: center + shift,
          scale: 1 - near * (1 - SIDE_SCALE),
          opacity: 1 - Math.max(far - 1, 0) * 0.2 - near * 0.25,
          zIndex: 100 - Math.round(Math.abs(d) * 10),
        });
      }
    };

    let tween: gsap.core.Tween | null = null;
    const goTo = (target: number) => {
      tween?.kill();
      tween = gsap.to(state, {
        pos: target,
        duration: reduce ? 0 : 0.8,
        ease: "power3.out",
        onUpdate: render,
      });
      restartAutoplay();
    };

    // 자동 넘김
    let autoplay: gsap.core.Tween | null = null;
    let hovering = false;
    const restartAutoplay = () => {
      autoplay?.kill();
      if (reduce || hovering) return;
      autoplay = gsap.delayedCall(AUTOPLAY_SECONDS, () => goTo(Math.round(state.pos) + 1));
    };

    controlsRef.current = {
      prev: () => goTo(Math.round(state.pos) - 1),
      next: () => goTo(Math.round(state.pos) + 1),
    };

    // 드래그 (마우스·손가락)
    let startX = 0;
    let startPos = 0;
    let pointerId: number | null = null;
    let dragging = false;
    let justDragged = false;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startPos = state.pos;
      dragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        dragging = true;
        tween?.kill();
        autoplay?.kill();
        track.setPointerCapture(e.pointerId);
        track.dataset.dragging = "";
      }
      state.pos = startPos - dx / step;
      render();
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      if (!dragging) return;
      dragging = false;
      justDragged = true;
      delete track.dataset.dragging;
      const moved = state.pos - startPos;
      // 조금만 끌어도 끈 방향으로 한 칸은 넘어가요
      const target =
        Math.abs(moved) < 0.5 && Math.abs(moved) > 0.08
          ? Math.round(startPos) + Math.sign(moved)
          : Math.round(state.pos);
      goTo(target);
    };
    // 드래그 직후의 클릭은 링크로 넘어가지 않게 막아요
    const onClickCapture = (e: MouseEvent) => {
      if (!justDragged) return;
      justDragged = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const onDownReset = () => {
      justDragged = false;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovering = true;
      autoplay?.kill();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovering = false;
      restartAutoplay();
    };

    track.addEventListener("pointerdown", onDownReset, true);
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", onPointerUp);
    track.addEventListener("pointercancel", onPointerUp);
    track.addEventListener("click", onClickCapture, true);
    track.addEventListener("pointerenter", onEnter);
    track.addEventListener("pointerleave", onLeave);

    const resizeObserver = new ResizeObserver(() => {
      measure();
      render();
    });
    resizeObserver.observe(track);

    measure();
    render();
    track.dataset.ready = "";
    restartAutoplay();

    return () => {
      tween?.kill();
      autoplay?.kill();
      resizeObserver.disconnect();
      controlsRef.current = null;
      track.removeEventListener("pointerdown", onDownReset, true);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", onPointerUp);
      track.removeEventListener("pointercancel", onPointerUp);
      track.removeEventListener("click", onClickCapture, true);
      track.removeEventListener("pointerenter", onEnter);
      track.removeEventListener("pointerleave", onLeave);
    };
  }, [slides.length]);

  const nameClass =
    "mt-1 truncate nanum-bold text-[15px] leading-6 group-hover:text-brand sm:text-base";

  const buttonClass =
    "absolute top-[calc(50%-1.5rem)] z-[200] flex size-9 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-brand/40 hover:text-brand sm:size-11";

  return (
    <div role="region" aria-roledescription="carousel" aria-label="함께한 대회" className="relative isolate w-full overflow-hidden">
      {/* 카드는 모두 같은 칸(grid 1/1)에 겹쳐 두고, GSAP이 x 위치로 펼쳐요 */}
      <div
        ref={trackRef}
        className="grid cursor-grab touch-pan-y select-none opacity-0 transition-opacity duration-300 data-dragging:cursor-grabbing data-ready:opacity-100"
      >
        {slides.map(({ image, name, raceDate, region, href, copy }) => (
          <div
            key={`${copy}-${image}`}
            data-card
            aria-hidden={copy > 0 || undefined}
            className="col-start-1 row-start-1 w-[68vw] origin-[50%_40%] will-change-transform sm:w-72 lg:w-80"
          >
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              tabIndex={copy > 0 ? -1 : undefined}
              aria-label={`${name} 이벤트 인스타그램 보기 (새 창)`}
              className="group block"
            >
              <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-background shadow-lg ring-1 ring-border">
                <Image
                  src={`/marathon/event/${image}.webp`}
                  alt={copy > 0 ? "" : `${name} 참가권 증정 이벤트`}
                  fill
                  unoptimized
                  draggable={false}
                  sizes="320px"
                  className="object-cover"
                />
              </div>
              <p className="mt-3 nanum-regular text-xs text-muted-foreground">
                {region} · {raceDate}
              </p>
              {/* 복사본은 제목(h3)이 아닌 p로: 검색엔진에 같은 제목이 두 번 잡히지 않게 */}
              {copy > 0 ? (
                <p className={nameClass}>{name}</p>
              ) : (
                <h3 className={nameClass}>{name}</h3>
              )}
            </a>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => controlsRef.current?.prev()}
        aria-label="이전 대회"
        className={`${buttonClass} left-2 sm:left-4 lg:left-8`}
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => controlsRef.current?.next()}
        aria-label="다음 대회"
        className={`${buttonClass} right-2 sm:right-4 lg:right-8`}
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
