import { ContactPage, getContactMetadata } from "@/components/contact/contact-page";

// 불편신고
export const metadata = getContactMetadata("complaint");

export default function ContactComplaintPage() {
  return <ContactPage type="complaint" />;
}
