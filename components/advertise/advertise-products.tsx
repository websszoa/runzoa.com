import { Check, Gift, Mail, type LucideIcon } from "lucide-react";

import { AdvertiseSectionTitle } from "@/components/advertise/advertise-section-title";
import { InstagramIcon } from "@/components/main/main-registration-list";

// 광고 안내(/advertise) 네 번째 섹션: 광고 상품
// 상품·설명·비용은 PRODUCTS에서 고쳐요. 가격을 공개하려면 price에 "40만원부터"처럼 적으면 돼요.

const PRODUCTS: {
  icon: LucideIcon | "instagram";
  name: string;
  description: string;
  points: string[];
  price: string;
}[] = [
  {
    icon: "instagram",
    name: "인스타그램 게시물",
    description: "피드·릴스 게시물로 대회나 러닝 브랜드를 러너들에게 소개해요.",
    points: ["런조아 스타일에 맞춰 편집 후 게시", "게시 전 내용 확인", "게시 후 반응 결과 공유"],
    price: "15만원",
  },
  {
    icon: Gift,
    name: "무료 참가권 이벤트",
    description: "댓글 이벤트로 참가권을 나눠 드리며 대회를 자연스럽게 알려요.",
    points: ["런조아가 직접 기획·제작", "런조아 메인 이벤트 배너 노출", "추첨·당첨자 안내 대행"],
    price: "무료",
  },
  {
    icon: Mail,
    name: "뉴스레터 소개",
    description: "매주 월요일 뉴스레터에 대회나 브랜드를 소개해요.",
    points: ["구독에 동의한 러너에게만 발송", "대회 상세 페이지로 연결", "발송 결과 공유"],
    price: "무료",
  },
];

export function AdvertiseProducts() {
  return (
    <section
      id="products"
      aria-labelledby="advertise-products-title"
      className="scroll-mt-4 bg-background py-20 text-foreground sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdvertiseSectionTitle
          id="advertise-products-title"
          eyebrow="PRODUCTS"
          title={
            <>
              러너에게 닿는 <span className="text-brand">세 가지 방법</span>
            </>
          }
          description="목적과 일정에 맞춰 상품을 고르거나 함께 구성할 수 있어요."
        />

        <ul className="mt-12 grid gap-4 lg:grid-cols-3">
          {PRODUCTS.map(({ icon: Icon, name, description, points, price }) => (
            <li
              key={name}
              className="flex flex-col rounded-3xl border bg-muted/30 p-6 sm:p-8"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                {Icon === "instagram" ? (
                  <InstagramIcon className="size-6 bg-current" />
                ) : (
                  <Icon className="size-6" aria-hidden="true" />
                )}
              </span>
              <h3 className="mt-6 nanum-bold text-xl">{name}</h3>
              <p className="mt-3 break-keep nanum-regular text-[15px] leading-7 text-muted-foreground lg:min-h-14">
                {description}
              </p>

              <ul className="mt-6 space-y-3 border-t pt-6 nanum-regular text-[15px]">
                {points.map((point) => (
                  <li key={point} className="flex items-center gap-3">
                    <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <p className="flex items-baseline justify-between">
                  <span className="nanum-regular text-sm text-muted-foreground">비용</span>
                  <span className="nanum-bold text-lg">{price}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
