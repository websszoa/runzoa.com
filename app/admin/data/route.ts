import { NextResponse } from "next/server";

import type { AdminData } from "@/lib/admin";
import { getAdminSummary } from "@/lib/admin-data";
import { checkAdmin } from "@/lib/auth/admin";
import { getProviderLabel } from "@/lib/auth/profile";

// 관리자 대시보드와 왼쪽 목록에 필요한 데이터 (관리자만 · 캐시에 남지 않게 no-store)

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const admin = await checkAdmin();
  if (admin.status !== 200) {
    return NextResponse.json(null, { status: admin.status, headers: NO_STORE });
  }

  try {
    const data: AdminData = {
      fullName: admin.profile.fullName,
      avatarUrl: admin.profile.avatarUrl,
      email: admin.user.email ?? null,
      provider: getProviderLabel(admin.user.app_metadata.provider),
      ...(await getAdminSummary(admin.supabase)),
    };
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    console.error("관리자 대시보드 조회 실패:", error);
    return NextResponse.json(null, { status: 500, headers: NO_STORE });
  }
}
