"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy, ExternalLink, MapPin } from "lucide-react";

import { NaverMap } from "@/components/marathon/naver-map";

// 대회 상세 — 대회 위치 (runzoa.com과 같은 디자인)
// 국내: 네이버 지도 (NEXT_PUBLIC_NAVER_MAP_NCP_KEY_ID 필요) + 네이버·카카오 지도 바로가기
// 해외: Google 지도 + Google 지도 바로가기

export function DetailLocation({
  name,
  venue,
  naver,
  address,
  region,
  country,
  latitude,
  longitude,
  naverMapKey,
}: {
  name: string;
  venue: string | null;
  naver: string | null;
  address: string | null;
  region: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  naverMapKey: string;
}) {
  const [mapError, setMapError] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);

  const hasCoordinates = latitude !== null && longitude !== null;
  const isDomestic = !country || country === "한국";
  const locationLabel = venue || address || [region, country].filter(Boolean).join(" ");
  const mapSearchQuery =
    naver || address || venue || [region, country].filter(Boolean).join(" ") || name;

  const naverMapUrl = hasCoordinates
    ? `https://map.naver.com/p/search/${encodeURIComponent(mapSearchQuery)}?c=${longitude},${latitude},15,0,0,0,dh`
    : `https://map.naver.com/p/search/${encodeURIComponent(mapSearchQuery)}`;
  const kakaoMapUrl = hasCoordinates
    ? `https://map.kakao.com/link/map/${encodeURIComponent(mapSearchQuery)},${latitude},${longitude}`
    : `https://map.kakao.com/link/search/${encodeURIComponent(mapSearchQuery)}`;
  const googleMapQuery = hasCoordinates ? `${latitude},${longitude}` : mapSearchQuery;
  const googleMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(googleMapQuery)}`;
  const googleMapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(googleMapQuery)}&output=embed`;

  const copyAddress = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setAddressCopied(true);
      window.setTimeout(() => setAddressCopied(false), 2000);
    } catch {
      // 클립보드를 쓸 수 없는 환경에서는 그대로 둬요.
    }
  };

  const linkClass =
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-3 nanum-regular text-xs text-muted-foreground transition-colors";

  return (
    <section
      aria-labelledby="detail-location-title"
      className="overflow-hidden rounded-2xl border bg-card"
    >
      <div className="flex min-h-16 items-center gap-2.5 border-b px-5 sm:px-6">
        <MapPin className="size-5 shrink-0 text-brand" aria-hidden="true" />
        <h2 id="detail-location-title" className="paperlogy-semibold text-lg">
          대회 위치
        </h2>
        {locationLabel && (
          <div className="ml-auto flex items-center gap-1.5">
            {isDomestic ? (
              <>
                <a
                  href={naverMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="네이버 지도에서 보기 (새 창)"
                  className={`${linkClass} hover:border-[#03c75a]/40 hover:bg-[#03c75a]/5 hover:text-[#03a94f]`}
                >
                  <Image src="/svg/naver-map.webp" alt="" width={20} height={20} className="size-5 rounded-md" />
                  <span className="hidden sm:inline">네이버 지도</span>
                  <ExternalLink className="hidden size-3 sm:block" aria-hidden="true" />
                </a>
                <a
                  href={kakaoMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="카카오맵에서 보기 (새 창)"
                  className={`${linkClass} hover:border-[#fee500] hover:bg-[#fee500]/10 hover:text-foreground`}
                >
                  <Image src="/svg/kakao-map.webp" alt="" width={20} height={20} className="size-5 rounded-md" />
                  <span className="hidden sm:inline">카카오맵</span>
                  <ExternalLink className="hidden size-3 sm:block" aria-hidden="true" />
                </a>
              </>
            ) : (
              <a
                href={googleMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google 지도에서 보기 (새 창)"
                className={`${linkClass} hover:border-blue-500/40 hover:bg-blue-500/5 hover:text-blue-600`}
              >
                <Image src="/svg/google-maps.webp" alt="" width={20} height={20} className="size-5 rounded-md" />
                <span className="hidden sm:inline">Google 지도</span>
                <ExternalLink className="hidden size-3 sm:block" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="relative h-80 bg-muted sm:h-96">
        {!isDomestic ? (
          <iframe
            src={googleMapEmbedUrl}
            title={`${name} Google 지도`}
            className="absolute inset-0 size-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : hasCoordinates && naverMapKey && !mapError ? (
          <NaverMap
            naverMapKey={naverMapKey}
            latitude={latitude}
            longitude={longitude}
            title={venue || name}
            label={`${name} 위치 지도`}
            onError={() => setMapError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground">
            <span className="flex size-12 items-center justify-center rounded-full bg-background">
              <MapPin className="size-5 text-brand" aria-hidden="true" />
            </span>
            <p className="nanum-regular text-sm">
              {mapError
                ? "지도를 불러오지 못했습니다. 잠시 후 다시 확인해주세요."
                : !hasCoordinates
                  ? "등록된 위치 좌표가 없습니다."
                  : "지도 API 설정을 확인해주세요."}
            </p>
          </div>
        )}
      </div>

      {address && (
        <div className="flex min-h-16 items-center gap-3 border-t px-4 md:px-6">
          <address className="min-w-0 flex-1 truncate nanum-regular text-sm not-italic text-muted-foreground">
            {address}
          </address>
          <button
            type="button"
            onClick={copyAddress}
            className={`${linkClass} shrink-0 hover:border-brand/40 hover:bg-brand/5 hover:text-brand`}
            aria-label={addressCopied ? "주소가 복사되었습니다" : "주소 복사"}
          >
            {addressCopied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {addressCopied ? "복사됨" : "주소 복사"}
          </button>
        </div>
      )}
    </section>
  );
}
