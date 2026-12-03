import { z } from "zod";

// 문의 입력값 검사 (브라우저와 서버에서 같이 써요 · DB 제한과 맞춰져 있어요)

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "이름을 입력해 주세요.")
    .max(50, "이름은 50자까지 입력할 수 있습니다."),
  email: z
    .string()
    .trim()
    .min(1, "이메일을 입력해 주세요.")
    .max(254, "이메일이 너무 깁니다.")
    .regex(/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, "올바른 이메일 형식을 입력해 주세요."),
  subject: z
    .string()
    .trim()
    .min(1, "제목을 입력해 주세요.")
    .max(100, "제목은 100자까지 입력할 수 있습니다."),
  relatedUrl: z
    .string()
    .trim()
    .max(2048, "주소가 너무 깁니다.")
    .refine(
      (value) => value === "" || (/^https?:\/\//i.test(value) && URL.canParse(value)),
      "https://로 시작하는 주소를 입력해 주세요.",
    ),
  content: z
    .string()
    .trim()
    .min(10, "내용을 10자 이상 입력해 주세요.")
    .max(5000, "내용은 5,000자까지 입력할 수 있습니다."),
  privacyConsent: z.boolean().refine((value) => value, {
    message: "개인정보 수집 및 이용에 동의해 주세요.",
  }),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
