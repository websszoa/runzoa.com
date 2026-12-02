"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Fan, Globe, LoaderCircle } from "lucide-react";

import { APP_INSTAGRAM_URL } from "@/lib/constants";

// 대회 상세 — 포스터(커버) 이미지 (runzoa.com과 같은 디자인)
// 이미지가 없거나 불러오지 못하면 "이미지 준비 중"을 보여줘요.
// 이미지 아래에 공식 사이트 버튼 (공식 사이트 주소가 있을 때만)

export function DetailGallery({
  name,
  coverUrl,
  siteUrl,
}: {
  name: string;
  coverUrl: string;
  siteUrl: string | null;
}) {
  const [imgError, setImgError] = useState(false);
  const [imgLoading, setImgLoading] = useState(true);

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border bg-background">
      {/* 인스타그램 링크 */}
      <a
        href={APP_INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-6 right-6 z-10 flex size-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
        aria-label="런조아 인스타그램 보기 (새 창)"
      >
        <Image
          src="/svg/instagram.svg"
          alt=""
          width={20}
          height={20}
          className="invert"
          aria-hidden="true"
        />
      </a>

      <div className="flex min-h-0 flex-1 p-4">
        {!imgError ? (
          <div className="relative min-h-48 w-full self-start overflow-hidden rounded-lg bg-muted">
            <Image
              src={coverUrl}
              alt={`${name} 대회 포스터`}
              width={960}
              height={1280}
              unoptimized
              priority
              sizes="(max-width: 1024px) 100vw, 33vw"
              className={`h-auto w-full object-cover transition-opacity ${imgLoading ? "opacity-0" : "opacity-100"}`}
              onLoad={() => setImgLoading(false)}
              onError={() => {
                setImgError(true);
                setImgLoading(false);
              }}
            />
            {imgLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <LoaderCircle className="size-8 animate-spin" aria-hidden="true" />
                <p className="nanum-regular text-sm">이미지 불러오는 중입니다.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex min-h-48 w-full flex-1 flex-col items-center justify-center gap-2 rounded-lg bg-muted text-muted-foreground">
            <Fan className="size-8 animate-spin" aria-hidden="true" />
            <p className="nanum-regular text-sm">이미지 준비 중입니다.</p>
          </div>
        )}
      </div>

      {/* 공식 사이트 버튼 (런조아 소식의 인스타그램 팔로우 버튼과 같은 모양) */}
      {siteUrl && (
        <div className="px-4 pb-4">
          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} 공식 사이트 (새 창)`}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 nanum-bold text-sm text-brand-foreground transition-colors hover:bg-brand/90"
          >
            <Globe className="size-4" aria-hidden="true" />
            공식 사이트 바로가기
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
