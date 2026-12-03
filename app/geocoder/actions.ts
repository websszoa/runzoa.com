"use server";

import { z } from "zod";

// 주소 → 위도·경도 (네이버 클라우드 Maps의 Geocoding API)
// 비밀 키를 쓰기 때문에 서버에서만 불러요.

const GEOCODING_URL = "https://maps.apigw.ntruss.com/map-geocode/v2/geocode";

const querySchema = z.string().trim().min(1).max(200);

const responseSchema = z.object({
  addresses: z
    .array(
      z.object({
        roadAddress: z.string().optional(),
        jibunAddress: z.string().optional(),
        x: z.coerce.number(), // 경도
        y: z.coerce.number(), // 위도
      }),
    )
    .default([]),
});

export type GeocodeResult = {
  address: string; // 도로명 주소 (없으면 지번 주소)
  jibunAddress: string | null;
  latitude: number;
  longitude: number;
};

export type GeocodeResponse =
  | { success: true; result: GeocodeResult }
  | { success: false; message: string };

export async function geocodeAddress(input: string): Promise<GeocodeResponse> {
  const query = querySchema.safeParse(input);
  if (!query.success) return { success: false, message: "200자 이내의 주소를 입력해 주세요." };

  const keyId = process.env.NEXT_PUBLIC_NAVER_MAP_NCP_KEY_ID;
  const secret = process.env.NAVER_MAP_CLIENT_SECRET;
  if (!keyId || !secret) {
    console.error("좌표 변환 실패: 네이버 지도 환경 변수가 없어요.");
    return { success: false, message: "지금은 좌표 변환을 이용할 수 없어요." };
  }

  try {
    const response = await fetch(`${GEOCODING_URL}?${new URLSearchParams({ query: query.data })}`, {
      headers: {
        Accept: "application/json",
        "x-ncp-apigw-api-key-id": keyId,
        "x-ncp-apigw-api-key": secret,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);

    const match = responseSchema.parse(await response.json()).addresses[0];
    if (!match) {
      return {
        success: false,
        message: "검색 결과가 없어요. 도로명 또는 지번 주소를 정확히 입력해 주세요.",
      };
    }

    return {
      success: true,
      result: {
        address: match.roadAddress || match.jibunAddress || query.data,
        jibunAddress: match.jibunAddress || null,
        latitude: match.y,
        longitude: match.x,
      },
    };
  } catch (error) {
    console.error("좌표 변환 실패:", error);
    return { success: false, message: "주소를 검색하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
