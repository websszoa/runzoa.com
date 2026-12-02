import { ContactPage, getContactMetadata } from "@/components/contact/contact-page";

// 문의하기 첫 화면 = 등록문의 (대회 등록 요청)
export const metadata = getContactMetadata("registration");

export default function ContactRegistrationPage() {
  return <ContactPage type="registration" />;
}
