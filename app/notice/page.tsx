import type { Metadata } from "next";
import { Megaphone } from "lucide-react";

import { PageDocument } from "@/components/page/page-document";
import { NOTICE_DOCUMENT } from "@/lib/document";

export const metadata: Metadata = {
  title: "공지사항",
  description: "런조아 서비스 소식과 대회 정보 확인 방법, 대회 취소·일정 변경, 정보 수정 요청 등 이용에 필요한 안내를 전해드립니다.",
  alternates: { canonical: "/notice" },
};

export default function NoticePage() {
  return <PageDocument document={NOTICE_DOCUMENT} icon={Megaphone} href="/notice" />;
}
