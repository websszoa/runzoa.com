import { cn } from "@/lib/utils";

// 광고 안내(/advertise) 섹션 제목: 영문 소제목 + 큰 제목 + 설명
// dark: 어두운 배경 섹션에서 설명 글자를 밝게 해요.

export const ADVERTISE_CONTACT_HREF = "/contact/inquiry";

export function AdvertiseSectionTitle({
  id,
  eyebrow,
  title,
  description,
  dark = false,
  className,
}: {
  id: string; // h2 id (섹션의 aria-labelledby와 맞춰요)
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="paperlogy-semibold text-xs tracking-[0.18em] text-brand">{eyebrow}</p>
      <h2
        id={id}
        className="mt-3 break-keep paperlogy-semibold text-3xl leading-[1.2] tracking-tight sm:text-5xl"
      >
        {title}
      </h2>
      <p
        className={cn(
          "mt-5 break-keep nanum-regular text-[15px] leading-7 sm:text-base",
          dark ? "text-white/60" : "text-muted-foreground",
        )}
      >
        {description}
      </p>
    </div>
  );
}
