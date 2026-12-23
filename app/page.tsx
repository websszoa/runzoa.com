import type { Metadata } from "next";

import { MainCalendar } from "@/components/main/main-calendar";
import { MainEvent } from "@/components/main/main-event";
import { MainHero } from "@/components/main/main-hero";
import { MainNewsletter } from "@/components/main/main-newsletter";
import { MainOpenRegistration } from "@/components/main/main-open-registration";
import { MainPlannedMarathons } from "@/components/main/main-planned-marathons";
import { MainRegistrationSoon } from "@/components/main/main-registration-soon";
import { MainInstagram, MainToss } from "@/components/main/main-social-banner";
import { MainToday } from "@/components/main/main-today";
import { MainThisMonth } from "@/components/main/main-this-month";
import { MainRegistrationTba } from "@/components/main/main-registration-tba";

// 홈 페이지는 canonical을 "/"로 지정합니다. (루트 layout에는 넣지 않았어요)
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <>
      {/* h1은 MainHero 안에 있어요. 페이지당 h1은 하나만 사용하세요 */}
      <main className="flex-1">
        <MainHero />
        <MainEvent />
        {/* 오늘 대회가 있는 날만 보여요 */}
        <MainToday />
        <MainOpenRegistration />
        <MainInstagram />
        <MainRegistrationSoon />
        <MainToss />
        <MainRegistrationTba />
        <MainCalendar />
        <MainThisMonth />
        <MainNewsletter />
        {/* 대회예정: 개최 월만 나온 대회 (status "대회예정") */}
        <MainPlannedMarathons />
      </main>
    </>
  );
}
