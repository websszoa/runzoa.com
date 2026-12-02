import type { Metadata } from "next";
import { Info } from "lucide-react";

import { PageDocument } from "@/components/page/page-document";
import { ABOUT_DOCUMENT } from "@/lib/document";

export const metadata: Metadata = {
  title: "런조아 소개",
  description: "마라톤을 찾는 순간부터 접수까지, 전국 마라톤·트레일러닝 대회 정보를 한곳에서 확인하는 런조아를 소개합니다.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <PageDocument document={ABOUT_DOCUMENT} icon={Info} href="/about" />;
}
