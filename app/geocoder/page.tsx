import type { Metadata } from "next";
import { LocateFixed } from "lucide-react";

import { Geocoder } from "@/components/geocoder/geocoder";
import { PageTitle } from "@/components/page/page-title";

export const metadata: Metadata = {
  title: "주소 좌표 변환 · 위도 경도 찾기",
  description:
    "도로명 또는 지번 주소를 위도와 경도로 변환하고 지도에서 위치를 확인하세요. 좌표는 JSON 형식으로도 복사할 수 있습니다.",
  alternates: { canonical: "/geocoder" },
};

export default function GeocoderRoute() {
  return (
    <main className="w-full flex-1">
      <PageTitle
        icon={LocateFixed}
        eyebrow="RUNZOA GEOCODER"
        title="주소 좌표 변환"
        description="도로명 또는 지번 주소를 입력하면 위도와 경도로 변환해 드려요. 장소 이름으로는 검색할 수 없으니 정확한 주소를 입력해 주세요."
      />
      <Geocoder naverMapKey={process.env.NEXT_PUBLIC_NAVER_MAP_NCP_KEY_ID ?? ""} />
    </main>
  );
}
