import type { Metadata } from "next";
import { BellRing, CalendarPlus, CircleAlert, LogIn, MousePointerClick } from "lucide-react";

import { SubscribeGuide } from "@/components/subscribe/subscribe-guide";
import { APP_NAME, APP_OG_IMAGE } from "@/lib/constants";

// 카카오 톡캘린더 안내 (/calendar/kakao)
// /kakao-calendar 는 톡캘린더 연결 API 주소라서 이 주소를 써요.
// 실제 추가는 대회 상세 페이지의 "캘린더 추가" 카드에서 해요.

const title = "카카오 톡캘린더에 대회 담기";
const description =
  "원하는 마라톤 대회의 접수 시작일과 대회일을 카카오 톡캘린더에 담고, 카카오톡으로 알림을 받아보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/calendar/kakao" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    url: "/calendar/kakao",
    title: `${title} | ${APP_NAME}`,
    description,
    images: [APP_OG_IMAGE],
  },
};

export default function KakaoCalendarRoute() {
  return (
    <SubscribeGuide
      id="kakao-calendar"
      href="/calendar/kakao"
      icon={CalendarPlus}
      eyebrow="KAKAOTALK CALENDAR"
      title="원하는 대회만 톡캘린더에 담으세요"
      description="접수 시작일과 대회일을 카카오 톡캘린더에 저장하면 카카오톡으로 알림이 와요."
      hero={{
        title: "대회 상세에서 버튼 한 번이면 끝!",
        description:
          "처음 한 번만 런조아 로그인과 카카오 연결이 필요하고, 그다음부터는 바로 추가돼요.",
        action: { label: "접수 예정 대회 보기", href: "/marathon/upcoming" },
        className: "bg-linear-to-br from-emerald-600/12 via-background to-lime-100/70 dark:to-lime-500/10",
      }}
      steps={[
        {
          icon: MousePointerClick,
          title: "대회 고르기",
          description: "담고 싶은 대회의 상세 페이지를 열어요.",
        },
        {
          icon: LogIn,
          title: "카카오 연결하기",
          description: "‘캘린더 추가’ 카드에서 처음 한 번만 카카오 계정을 연결해요.",
        },
        {
          icon: BellRing,
          title: "카카오톡으로 알림 받기",
          description: "접수 시작일과 대회일이 톡캘린더에 들어가고 알림이 와요.",
        },
      ]}
      notes={[
        { icon: BellRing, content: "접수 시작일은 하루 전과 10분 전, 대회일은 하루 전과 1시간 전에 알림이 와요." },
        { icon: CircleAlert, content: "지난 대회와 취소된 대회는 추가할 수 없어요." },
      ]}
    />
  );
}
