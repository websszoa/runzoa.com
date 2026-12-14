import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

import { PageDocument } from "@/components/page/page-document";
import { APP_PRIVACY_DOCUMENT } from "@/lib/document";

// 런조아 앱(iOS·Android)의 개인정보처리방침 — 스토어에 적는 개인정보처리방침 URL이에요.
export const metadata: Metadata = {
  title: "런조아 앱 개인정보처리방침",
  description: "런조아 앱은 개인정보를 수집하지 않습니다. 앱이 다루는 정보와 접근 권한을 안내합니다.",
  alternates: { canonical: "/privacy/app" },
};

export default function AppPrivacyPage() {
  return <PageDocument document={APP_PRIVACY_DOCUMENT} icon={ShieldCheck} href="/privacy" />;
}
