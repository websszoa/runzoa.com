import {
  BellRing,
  CalendarHeart,
  CalendarPlus,
  CircleAlert,
  MousePointerClick,
  RefreshCw,
} from "lucide-react";

import {
  SubscribeGuide,
  type SubscribeNote,
  type SubscribeStep,
} from "@/components/subscribe/subscribe-guide";
import type { PhoneScreen } from "@/components/subscribe/subscribe-phone";
import { NAVER_CALENDAR_URLS } from "@/lib/constants";

// 네이버 캘린더 구독 페이지 (/calendar/naver)
// 런조아 전용 네이버 계정의 공유 캘린더 2개(접수일정 · 대회일정)를 소개하고 배너의 버튼으로 구독 링크에 보내요.
// 캘린더에 일정을 넣는 일은 lib/naver/shared-calendar.ts가 해요. (관리자 → 네이버 캘린더)
// 틀은 카카오 캘린더 · 토스 미니앱과 같아요. (components/subscribe/subscribe-guide.tsx)

// 휴대폰 틀에 넣는 실제 사용 화면 (public/calendar · 아이폰 캡처를 가로 600px WebP로 줄였어요)
const SCREENS: PhoneScreen[] = [
  {
    src: "/calendar/naver-calendar-screen-month.webp",
    label: "달력",
    alt: "네이버 캘린더 월간 달력에 런조아 접수 일정이 표시된 화면",
  },
  {
    src: "/calendar/naver-calendar-screen-event.webp",
    label: "일정 상세",
    alt: "네이버 캘린더 일정 상세에 대회 정보와 런조아 링크가 들어간 화면",
  },
  {
    src: "/calendar/naver-calendar-screen-widget.webp",
    label: "위젯",
    alt: "아이폰 홈 화면 네이버 캘린더 위젯에 오늘의 접수 일정이 보이는 화면",
  },
];

const STEPS: SubscribeStep[] = [
  {
    icon: MousePointerClick,
    title: "참여 버튼 누르기",
    description:
      "위 배너에서 '접수일정 구독하기' 또는 '대회일정 구독하기'를 눌러요. 둘 다 받아도 좋아요.",
  },
  {
    icon: CalendarPlus,
    title: "네이버 캘린더에서 참여하기",
    description:
      "네이버 캘린더 초대 화면이 열리면 로그인하고 '참여하기'를 눌러요.",
  },
  {
    icon: RefreshCw,
    title: "이제 자동으로 들어와요",
    description: "런조아에 새 대회가 올라오면 내 캘린더에도 자동으로 표시돼요.",
  },
];

const NOTES: SubscribeNote[] = [
  {
    icon: RefreshCw,
    content:
      "새로 등록된 대회는 하루 한 번 캘린더에 들어가요. 해외 대회는 넣지 않아요.",
  },
  {
    icon: BellRing,
    content: "알림은 네이버 캘린더 앱에서 캘린더마다 따로 설정할 수 있어요.",
  },
  {
    icon: CircleAlert,
    content:
      "대회 일정은 주최 측 사정으로 바뀔 수 있어요. 신청 전에 공식 홈페이지를 꼭 확인해 주세요.",
  },
];

// 배너 버튼 (구독 링크가 없는 캘린더는 빼요)
const ACTIONS = [
  { label: "접수일정 구독하기", href: NAVER_CALENDAR_URLS.registration, icon: CalendarPlus },
  { label: "대회일정 구독하기", href: NAVER_CALENDAR_URLS.race, icon: CalendarPlus },
].filter(
  (action): action is { label: string; href: string; icon: typeof CalendarPlus } =>
    Boolean(action.href),
);

export function CalendarPage() {
  return (
    <SubscribeGuide
      id="naver-calendar"
      href="/calendar/naver"
      icon={CalendarHeart}
      eyebrow="RUNZOA CALENDAR"
      title="마라톤 일정, 캘린더로 받아보세요"
      description="한 번만 구독하면 런조아에 올라오는 국내 마라톤의 접수 시작일과 대회일이 내 네이버 캘린더에 자동으로 들어가요."
      screens={SCREENS}
      hero={{
        badge: "NAVER CALENDAR",
        title: ["런조아가 접수일, 대회일", "다 등록해놨어요!"],
        description:
          "런조아가 매일 새 대회를 넣어 두는 공유 캘린더예요. 한 번만 참여하면 접수 시작일과 대회일이 내 네이버 캘린더에 함께 보여요.",
        actions: ACTIONS,
        tone: "brand",
      }}
      stepsTitle="구독 방법"
      steps={STEPS}
      notes={NOTES}
    />
  );
}
