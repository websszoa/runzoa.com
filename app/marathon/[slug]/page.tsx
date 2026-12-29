import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DetailGallery } from "@/components/detail/detail-gallery";
import { DetailGuide, getGuideItems } from "@/components/detail/detail-guide";
import { DetailInfo } from "@/components/detail/detail-info";
import { DetailLocation } from "@/components/detail/detail-location";
import { DetailNotice } from "@/components/detail/detail-notice";
import { DetailPlannedNotice } from "@/components/detail/detail-planned-notice";
import { DetailRelated } from "@/components/detail/detail-related";
import { DetailReviews } from "@/components/detail/detail-reviews";
import { DetailRegistration } from "@/components/detail/detail-registration";
import { DetailSocial } from "@/components/detail/detail-social";
import { DetailTitle } from "@/components/detail/detail-title";
import { APP_NAME, APP_SITE_URL, getMarathonCoverUrl } from "@/lib/constants";
import {
  formatMonthLabel,
  getDetailPageMarathons,
  getMarathonImages,
  isMonthOnlyDate,
  isPlannedMarathon,
} from "@/lib/marathons";
import { type MarathonDetailData, getMarathonDetail } from "@/lib/pages";
import { getRaceReviews } from "@/lib/reviews";

// 대회 상세 페이지 (runzoa.com과 같은 디자인: 대회 위치 → 지난 대회 후기 → 다른 대회 → 참가 안내 → 주의사항)
// - 모든 대회(지난 대회 포함)를 빌드 때 미리 만들어요.
// - 없는 slug는 proxy.ts에서 진짜 404를 돌려줘요.
// - 접수 상태·D-day는 1시간마다 다시 계산해요. (lib/pages.ts)

// 즉시 이동(Partial Prefetching) 검사에서 제외해요.
// 제목부터 지도까지 대회마다 내용이 달라서 공통 뼈대로 남길 부분이 거의 없어요.
export const instant = false;

export function generateStaticParams() {
  return getDetailPageMarathons().map((m) => ({ slug: m.slug })); // 대회예정 포함
}

export async function generateMetadata({
  params,
}: PageProps<"/marathon/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getMarathonDetail(slug);
  if (!data) return {};

  const { marathon } = data;
  // 제목: "2026 제33회 경주 벚꽃 마라톤대회 일정·접수" (이름에 연도가 없으면 붙여요)
  // 설명: 날짜·장소·종목·참가비·접수 상태를 앞에, 대회 소개를 뒤에 (lib/marathons.ts)
  const title = data.seoTitle;
  const description = data.seoDescription;
  const path = `/marathon/${marathon.slug}`;
  const coverUrl = getMarathonCoverUrl(marathon.slug);

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      siteName: APP_NAME,
      url: path,
      title,
      description,
      images: [{ url: coverUrl, width: 960, height: 1280, alt: `${marathon.name} 포스터` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [coverUrl],
    },
  };
}

export default async function MarathonDetailPage({ params }: PageProps<"/marathon/[slug]">) {
  const { slug } = await params;
  const data = await getMarathonDetail(slug);
  if (!data) notFound();

  const { marathon } = data;
  const { location } = marathon;
  const reviews = getRaceReviews(marathon.slug);
  const guideItems = getGuideItems(
    marathon.details,
    marathon.registration.refund?.policy,
  );

  return (
    <main className="w-full flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildStructuredData(data)).replace(/</g, "\\u003c"),
        }}
      />

      <DetailTitle data={data} />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-4 pt-10 pb-10 sm:px-6 lg:grid-cols-3 lg:px-8 lg:pt-14 lg:pb-14">
        {/* 대회예정(공식 발표 전): 제목 아래 안내 메시지 */}
        {isPlannedMarathon(marathon) && (
          <div className="order-first lg:col-span-3">
            <DetailPlannedNotice date={marathon.event.startDate} />
          </div>
        )}
        <div className="order-2 h-full lg:order-1 lg:col-span-2">
          <DetailInfo data={data} />
        </div>
        <div className="order-1 h-full lg:order-2 lg:col-span-1">
          <DetailGallery
            name={marathon.name}
            images={getMarathonImages(marathon)}
            siteUrl={marathon.event.site}
          />
        </div>
        <div className="order-3 lg:col-span-3">
          <DetailRegistration data={data} />
          {/* 인스타그램 · 토스 · 뉴스레터 */}
          <div className="mt-4">
            <DetailSocial />
          </div>
        </div>
        <div className="order-4 lg:col-span-3">
          <DetailLocation
            name={marathon.name}
            venue={location.venue}
            naver={location.naver ?? null}
            address={location.address ?? null}
            region={location.region}
            country={location.country}
            latitude={location.latitude ?? null}
            longitude={location.longitude ?? null}
            naverMapKey={process.env.NEXT_PUBLIC_NAVER_MAP_NCP_KEY_ID ?? ""}
          />
        </div>
        {/* 지난 대회 후기 (data/reviews.json에 정리된 대회만) */}
        {reviews && (
          <div className="order-5 lg:col-span-3">
            <DetailReviews
              raceName={marathon.name}
              reviews={reviews.reviews}
              naverBlogUrl={reviews.naverBlogUrl}
            />
          </div>
        )}
        {/* 다른 대회 2칸: 같은 지역 · 같은 달 (+ 다음 회차 배너) */}
        <div className="order-6 lg:col-span-3">
          <DetailRelated related={data.related} />
        </div>
        {/* 참가 안내 (details나 환불 정책이 있는 대회만) → 주의사항 (모든 대회 공통) */}
        {guideItems.length > 0 && (
          <div className="order-7 lg:col-span-3">
            <DetailGuide items={guideItems} />
          </div>
        )}
        <div className="order-8 lg:col-span-3">
          <DetailNotice />
        </div>
      </div>
    </main>
  );
}

// 구조화 데이터: 경로 표시 + 스포츠 행사(SportsEvent)
// Google 검색의 "이벤트" 결과에 날짜·장소·참가비가 나올 수 있어요.
function buildStructuredData({ marathon, status }: MarathonDetailData) {
  const url = `${APP_SITE_URL}/marathon/${marathon.slug}`;
  const monthKey = marathon.event.startDate.slice(0, 7);
  const { location, registration, event, hosts } = marathon;
  const isDomestic = !location.country || location.country === "한국";

  // 시각을 모르면 날짜만 넣어요. 해외 대회는 현지 시각이라 한국 시간대(+09:00)를 붙이지 않아요.
  const toEventTime = (date: string, time?: string | null) =>
    time ? `${date}T${time}:00${isDomestic ? "+09:00" : ""}` : date;

  const place =
    location.venue || location.address || location.region
      ? {
          "@type": "Place",
          name: location.venue || marathon.name,
          address: {
            "@type": "PostalAddress",
            ...(location.address && { streetAddress: location.address }),
            ...(location.region && { addressRegion: location.region }),
            addressCountry: isDomestic ? "KR" : location.country,
          },
          ...(location.latitude &&
            location.longitude && {
              geo: {
                "@type": "GeoCoordinates",
                latitude: location.latitude,
                longitude: location.longitude,
              },
            }),
        }
      : undefined;

  const availability =
    status === "접수중"
      ? "https://schema.org/InStock"
      : status === "접수마감" || status === "대회취소"
        ? "https://schema.org/SoldOut"
        : "https://schema.org/PreOrder";
  const validFrom = registration.startDate
    ? toEventTime(registration.startDate, registration.startTime)
    : undefined;
  const offers = Object.entries(registration.price ?? {})
    .filter((entry): entry is [string, number] => typeof entry[1] === "number" && entry[1] > 0)
    .map(([distance, price]) => ({
      "@type": "Offer",
      name: distance,
      price,
      priceCurrency: registration.currency ?? "KRW",
      availability,
      ...(validFrom && { validFrom }),
      url: registration.site ?? url,
    }));
  const organizer = hosts?.organizer || hosts?.manager;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "홈", item: APP_SITE_URL },
          { name: "대회일정", item: `${APP_SITE_URL}/marathon` },
          { name: formatMonthLabel(monthKey), item: `${APP_SITE_URL}/marathon/month/${monthKey}` },
          { name: marathon.name, item: url },
        ].map((c, i) => ({ "@type": "ListItem", position: i + 1, ...c })),
      },
      // 월만 나온 대회예정("2027-05")은 정확한 날짜가 없어서 이벤트 정보를 넣지 않아요
      ...(isMonthOnlyDate(event.startDate)
        ? []
        : [
          {
            "@type": "SportsEvent",
            name: marathon.name,
            description: marathon.description ?? marathon.name,
            url,
            image: [new URL(getMarathonCoverUrl(marathon.slug), APP_SITE_URL).href],
            startDate: toEventTime(event.startDate, event.startTime),
            ...(event.endDate && { endDate: toEventTime(event.endDate, event.endTime) }),
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            eventStatus:
              status === "대회취소"
                ? "https://schema.org/EventCancelled"
                : "https://schema.org/EventScheduled",
            ...(place && { location: place }),
            performer: { "@type": "PerformingGroup", name: `${marathon.name} 참가자` },
            ...(organizer && {
              organizer: {
                "@type": "Organization",
                name: organizer,
                url: event.site ?? APP_SITE_URL,
              },
            }),
            ...(offers.length > 0 && { offers }),
          },
          ]),
    ],
  };
}
