import { EventSlider } from "@/components/advertise/advertise-event-slider";
import { AdvertiseSectionTitle } from "@/components/advertise/advertise-section-title";
import { APP_INSTAGRAM_URL } from "@/lib/constants";

// 광고 안내(/advertise) 세 번째 섹션: 함께한 대회 (참가권 이벤트, 최근 순)
// 이미지: public/marathon/event/{image}.webp (960×1280) · 누르면 인스타그램 게시물로 가요.
// href를 아직 모르는 이벤트는 런조아 인스타그램 프로필로 가요. 게시물 주소를 알면 href에 넣어 주세요.

export const ADVERTISE_EVENTS: {
  image: string;
  name: string;
  raceDate: string;
  region: string;
  href?: string;
}[] = [
  { image: "2026-12-17-01", name: "2027 서천 마라톤대회", raceDate: "2027.04.24", region: "충남" },
  { image: "2026-12-16-01", name: "2027 울산런페스타 U-RUN", raceDate: "2027.05.16", region: "울산", href: "https://www.instagram.com/p/DhBlnoOH862" },
  { image: "2026-12-02-01", name: "2027 부산 다대포 마라톤", raceDate: "2027.03.14", region: "부산", href: "https://www.instagram.com/p/DgbvmH4Hy96" },
  { image: "2026-11-24-01", name: "제24회 동계국제마라톤", raceDate: "2027.02.27", region: "서울", href: "https://www.instagram.com/p/DgHA7uUn1K5" },
  { image: "2026-11-19-01", name: "2027 전북 3.1절 마라톤", raceDate: "2027.02.28", region: "전북", href: "https://www.instagram.com/p/DgQpWecEiQy" },
  { image: "2026-11-09-01", name: "비템포 코리아 2026", raceDate: "2026.12.25", region: "경기", href: "https://www.instagram.com/p/DfiZHG_H--o" },
  { image: "2026-11-01", name: "2026 자이스 스마일 레이스", raceDate: "2026.11.22", region: "서울", href: "https://www.instagram.com/p/DfT98aHH0ij" },
];

export function AdvertiseCases() {
  return (
    <section
      id="cases"
      aria-labelledby="advertise-cases-title"
      className="scroll-mt-4 bg-muted py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdvertiseSectionTitle
          id="advertise-cases-title"
          eyebrow="CASES"
          title={
            <>
              런조아와 <span className="text-brand">함께한 대회</span>
            </>
          }
          description="인스타그램 참가권 증정 이벤트로 러너들에게 대회를 알렸어요."
          className="max-w-2xl"
        />
      </div>

      {/* 한 줄 슬라이드 (화면 가로 전체): 좌우 버튼 + 5초마다 자동 이동, 끝없이 이어져요 */}
      <div className="mt-12">
        <EventSlider events={ADVERTISE_EVENTS.map((e) => ({ ...e, href: e.href ?? APP_INSTAGRAM_URL }))} />
      </div>
    </section>
  );
}
