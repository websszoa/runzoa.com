import { cacheLife } from "next/cache";

import { DEFAULT_COVER_URL, MARATHON_COVER_BASE_URL, getMarathonCoverUrl } from "@/lib/constants";

// 대회 상세 — 포스터 이미지 목록 (Cloudflare R2: img.runzoa.com)
// - <slug>.webp : 대표 포스터 (없을 수도 있어요)
// - <slug>-01.webp, <slug>-02.webp … : 추가 이미지 (번호가 끊기는 곳까지)
// 이미지가 한 장이면 지금처럼 한 장만, 여러 장이면 상세페이지에서 슬라이드로 보여줘요.

const MAX_EXTRA_IMAGES = 30;

async function exists(url: string): Promise<boolean> {
  const res = await fetch(url, { method: "HEAD" });
  return res.ok;
}

export async function getMarathonImages(slug: string): Promise<string[]> {
  "use cache";
  cacheLife("hours");

  try {
    const images: string[] = [];
    const cover = `${MARATHON_COVER_BASE_URL}/${slug}.webp`;
    if (await exists(cover)) images.push(cover);

    for (let i = 1; i <= MAX_EXTRA_IMAGES; i++) {
      const url = `${MARATHON_COVER_BASE_URL}/${slug}-${String(i).padStart(2, "0")}.webp`;
      if (!(await exists(url))) break;
      images.push(url);
    }

    return images.length > 0 ? images : [DEFAULT_COVER_URL];
  } catch {
    // R2에 연결하지 못하면 예전처럼 대표 포스터 한 장
    return [getMarathonCoverUrl(slug)];
  }
}
