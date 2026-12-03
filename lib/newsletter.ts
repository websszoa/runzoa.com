import { z } from "zod";

// 뉴스레터 구독 입력값 (브라우저와 서버에서 같이 써요)
// ⚠️ 아래 선택지는 DB(newsletters 테이블)에 저장되는 값이라 바꾸면 구독이 안 돼요.

export const NEWSLETTER_AGES = ["10대", "20대", "30대", "40대", "50대", "60대 이상"] as const;
export const NEWSLETTER_CHANNELS = [
  "검색",
  "인스타그램·SNS",
  "러닝 크루·지인 추천",
  "커뮤니티·카페",
  "대회 또는 행사",
  "기타",
] as const;

// 어디에서 구독했는지
export const NEWSLETTER_SOURCES = ["메인 구독 배너", "뉴스레터 페이지", "대회 상세페이지"] as const;
export type NewsletterSource = (typeof NEWSLETTER_SOURCES)[number];

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "이메일을 입력해 주세요.")
    .max(254, "이메일이 너무 깁니다.")
    .regex(/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, "올바른 이메일 형식을 입력해 주세요."),
  age: z.enum(NEWSLETTER_AGES, { error: "나이대를 선택해 주세요." }),
  channel: z.enum(NEWSLETTER_CHANNELS, { error: "알게 된 경로를 선택해 주세요." }),
  preference: z.string().trim().max(500, "500자까지 입력할 수 있습니다."),
  // 개인정보 동의와 광고성 정보 수신동의는 법에 따라 따로 받아야 해요. (하나로 합치지 마세요)
  privacyConsent: z.literal(true, { error: "개인정보 수집·이용에 동의해 주세요." }),
  adsConsent: z.literal(true, { error: "광고성 정보 수신에 동의해 주세요." }),
});

export type NewsletterValues = z.infer<typeof newsletterSchema>;
