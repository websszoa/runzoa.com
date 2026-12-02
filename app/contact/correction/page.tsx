import { ContactPage, getContactMetadata } from "@/components/contact/contact-page";

// 수정요청
export const metadata = getContactMetadata("correction");

export default function ContactCorrectionPage() {
  return <ContactPage type="correction" />;
}
