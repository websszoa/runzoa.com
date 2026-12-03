"use client";

import { useEffect, useEffectEvent, useRef } from "react";

// 네이버 지도 (대회 상세 "대회 위치" · 주소 좌표 변환에서 같이 써요)
// 부모 요소에 relative와 높이가 있어야 해요.

type NaverMapInstance = { destroy: () => void };

type NaverMapsApi = {
  Map: new (element: HTMLElement, options: Record<string, unknown>) => NaverMapInstance;
  LatLng: new (latitude: number, longitude: number) => object;
  Marker: new (options: Record<string, unknown>) => {
    setMap: (map: NaverMapInstance | null) => void;
  };
  Position: { TOP_RIGHT: string };
  ZoomControlStyle: { SMALL: string };
};

type NaverWindow = {
  naver?: { maps: NaverMapsApi };
  navermap_authFailure?: () => void;
  __runzoaNaverMapsReady?: () => void;
};

const NAVER_MAP_SCRIPT_ID = "naver-maps-sdk";
let naverMapsPromise: Promise<void> | null = null;

function loadNaverMaps(naverMapKey: string) {
  const browserWindow = window as unknown as NaverWindow;
  if (browserWindow.naver?.maps) return Promise.resolve();
  if (naverMapsPromise) return naverMapsPromise;

  naverMapsPromise = new Promise<void>((resolve, reject) => {
    browserWindow.__runzoaNaverMapsReady = resolve;

    const existing = document.getElementById(NAVER_MAP_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("NAVER Maps SDK load failed")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.id = NAVER_MAP_SCRIPT_ID;
    script.async = true;
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(naverMapKey)}&callback=__runzoaNaverMapsReady`;
    script.addEventListener("error", () => reject(new Error("NAVER Maps SDK load failed")), {
      once: true,
    });
    document.head.appendChild(script);
  });

  return naverMapsPromise;
}

export function NaverMap({
  naverMapKey,
  latitude,
  longitude,
  title,
  label,
  zoom = 15,
  onError,
}: {
  naverMapKey: string;
  latitude: number;
  longitude: number;
  title: string; // 마커 이름
  label: string; // 화면 낭독기용 지도 이름
  zoom?: number;
  onError: () => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleError = useEffectEvent(onError);

  useEffect(() => {
    const hostElement = hostRef.current;
    if (!hostElement) return;

    const browserWindow = window as unknown as NaverWindow;
    let map: NaverMapInstance | null = null;
    let marker: { setMap: (map: NaverMapInstance | null) => void } | null = null;
    let initializeTimer: number | null = null;
    let active = true;

    browserWindow.navermap_authFailure = () => handleError();

    loadNaverMaps(naverMapKey)
      .then(() => {
        if (!active || !browserWindow.naver || !hostElement.isConnected) return;

        initializeTimer = window.setTimeout(() => {
          if (!active || !browserWindow.naver || !hostElement.isConnected) return;

          const mapElement = document.createElement("div");
          mapElement.style.width = "100%";
          mapElement.style.height = "100%";
          hostElement.appendChild(mapElement);

          const { maps } = browserWindow.naver;
          const position = new maps.LatLng(latitude, longitude);
          map = new maps.Map(mapElement, {
            center: position,
            zoom,
            minZoom: 7,
            zoomControl: true,
            zoomControlOptions: {
              position: maps.Position.TOP_RIGHT,
              style: maps.ZoomControlStyle.SMALL,
            },
            scaleControl: false,
            mapDataControl: false,
          });
          marker = new maps.Marker({
            map,
            position,
            title,
            icon: {
              content:
                '<div aria-hidden="true" style="width:34px;height:34px;border:3px solid white;border-radius:50% 50% 50% 0;background:#e50914;box-shadow:0 4px 14px rgba(0,0,0,.24);transform:rotate(-45deg);display:grid;place-items:center"><span style="width:9px;height:9px;border-radius:50%;background:white"></span></div>',
              anchor: { x: 17, y: 34 },
            },
          });
        }, 0);
      })
      .catch(() => {
        if (active) handleError();
      });

    return () => {
      active = false;
      if (initializeTimer !== null) window.clearTimeout(initializeTimer);
      try {
        marker?.setMap(null);
        map?.destroy();
      } catch {
        // 지도 인증에 실패하면 SDK가 먼저 정리돼서 오류가 나요. 페이지까지 멈추지 않게 무시해요.
      }
      hostElement.replaceChildren();
      delete browserWindow.navermap_authFailure;
    };
  }, [latitude, longitude, naverMapKey, title, zoom]);

  // isolate: 지도 버튼이 스크롤할 때 상단 헤더 위로 올라오지 않게 해요.
  return <div ref={hostRef} className="absolute inset-0 isolate" aria-label={label} />;
}
