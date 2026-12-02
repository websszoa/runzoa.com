import { ContactPage, getContactMetadata } from "@/components/contact/contact-page";

// 문의사항
export const metadata = getContactMetadata("inquiry");

export default function ContactInquiryPage() {
  return <ContactPage type="inquiry" />;
}
