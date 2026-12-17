import type { Metadata } from "next";
import { BellRing, CircleAlert, MousePointerClick, Search, Smartphone } from "lucide-react";

import { SubscribeGuide } from "@/components/subscribe/subscribe-guide";
import { APP_NAME, APP_OG_IMAGE, APP_TOSS_URL } from "@/lib/constants";

// 토스 미니앱 안내 (/toss)
// 같은 폴더 아래 send-alerts · registration-alerts 는 토스 알림용 API 주소예요.

const title = "토스 미니앱으로 런조아 이용하기";
const description =
  "앱 설치 없이 토스에서 마라톤 대회 일정을 보고, 관심 대회의 접수 알림을 토스 푸시로 받아보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/toss" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    url: "/toss",
    title: `${title} | ${APP_NAME}`,
    description,
    images: [APP_OG_IMAGE],
  },
};

export default function TossRoute() {
  return (
    <SubscribeGuide
      id="toss"
      href="/toss"
      icon={Smartphone}
      eyebrow="TOSS MINI APP"
      screens={[
        { src: "/toss/toss-screen-home.webp", label: "홈", alt: "토스 런조아 미니앱 홈에서 지금 대회 현황을 보여주는 화면" },
        { src: "/toss/toss-screen-alarm.webp", label: "접수 알림", alt: "토스 런조아 미니앱에서 대회별 접수 알림을 신청한 화면" },
        { src: "/toss/toss-screen-push.webp", label: "푸시 알림", alt: "잠금 화면에 토스로 대회 접수 시작 알림이 온 화면" },
        { src: "/toss/toss-screen-intro.webp", label: "미니앱 소개", alt: "토스 앱의 런조아 미니앱 소개와 시작하기 화면" },
      ]}
      title="토스에서 접수 알림 받으세요"
      description="앱을 따로 설치하지 않아도 토스 안에서 대회 일정과 접수 정보를 바로 볼 수 있어요."
      hero={{
        badge: "TOSS MINI APP",
        title: ["접수 시작,", "토스 푸시로 알려드려요!"],
        description: "관심 있는 대회에 알림을 신청하면 접수가 열리기 전에 토스로 알려드려요.",
        actions: [{ label: "토스 미니앱 열기", href: APP_TOSS_URL, icon: Smartphone }],
        tone: "blue",
      }}
      steps={[
        {
          icon: Smartphone,
          title: "토스 미니앱 열기",
          description: "위 버튼을 누르거나 토스에서 ‘런조아’를 검색해요.",
        },
        {
          icon: Search,
          title: "대회 고르기",
          description: "접수 예정인 대회 중 관심 있는 대회를 골라요.",
        },
        {
          icon: MousePointerClick,
          title: "알림 신청하기",
          description: "‘접수 알림 받기’를 누르면 신청이 끝나요.",
        },
      ]}
      notes={[
        { icon: BellRing, content: "접수 시작 전날 저녁 7시와 당일 아침 8시에 알림이 와요." },
        { icon: CircleAlert, content: "접수 일정이 바뀌면 바뀐 날짜에 맞춰 알림을 보내요." },
      ]}
    />
  );
}
