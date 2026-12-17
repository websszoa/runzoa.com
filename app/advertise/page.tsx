import type { Metadata } from "next";

import { AdvertiseAbout } from "@/components/advertise/advertise-about";
import { AdvertiseCases } from "@/components/advertise/advertise-cases";
import { AdvertiseHero } from "@/components/advertise/advertise-hero";
import { AdvertiseProducts } from "@/components/advertise/advertise-products";
import { AdvertiseStats } from "@/components/advertise/advertise-stats";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";

// 광고 안내 페이지 (광고주·대회 주최 측용 소개)
// 다른 페이지와 다른 스타일이에요. 섹션은 components/advertise/에 있어요.
// data-standalone: 사이트 헤더·푸터·하단 메뉴를 숨겨요 (app/globals.css)

const title = "광고 안내";
const description =
  "대회를 찾는 러너에게 대회와 브랜드를 알려 보세요. 런조아의 채널과 인스타그램·뉴스레터 광고 상품을 소개해요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/advertise" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    url: "/advertise",
    title: `${title} | ${APP_NAME}`,
    description,
    images: [APP_OG_IMAGE],
  },
};

export default function AdvertiseRoute() {
  return (
    <main data-standalone className="w-full flex-1 bg-neutral-950 text-white">
      <AdvertiseHero />
      <AdvertiseAbout />
      <AdvertiseCases />
      <AdvertiseProducts />
      <AdvertiseStats />
    </main>
  );
}
