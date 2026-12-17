import type { Metadata } from "next";

import { AdvertiseAbout } from "@/components/advertise/advertise-about";
import { AdvertiseCases } from "@/components/advertise/advertise-cases";
import { AdvertiseContact } from "@/components/advertise/advertise-contact";
import { AdvertiseHeader } from "@/components/advertise/advertise-header";
import { AdvertiseHero } from "@/components/advertise/advertise-hero";
import { AdvertiseProducts } from "@/components/advertise/advertise-products";
import { AdvertiseStats } from "@/components/advertise/advertise-stats";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";

// 광고 안내 페이지 (광고주·대회 주최 측용 소개)
// 다른 페이지와 다른 스타일이에요. 섹션은 components/advertise/에 있어요.
// data-standalone: 사이트 헤더·푸터·하단 메뉴를 숨겨요 (app/globals.css)

const title = "마라톤 대회 홍보·광고 안내";

const description =
  "마라톤 대회와 러닝 브랜드를 러너에게 알려 보세요. 런조아 웹사이트·인스타그램·뉴스레터·토스 미니앱으로 대회를 홍보하고, 무료 참가권 이벤트도 함께 진행해요.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "마라톤 대회 홍보",
    "마라톤 광고",
    "러닝 광고",
    "러닝 브랜드 마케팅",
    "마라톤 참가권 이벤트",
    "러너 타깃 광고",
    "런조아 광고",
    "런조아 제휴",
  ],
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
      <AdvertiseHeader />
      <AdvertiseHero />
      <AdvertiseAbout />
      <AdvertiseCases />
      <AdvertiseProducts />
      <AdvertiseStats />
      <AdvertiseContact />
    </main>
  );
}
