import { type NextRequest, NextResponse } from "next/server";

import { ADMIN_FILTERS, type AdminListName } from "@/lib/admin";
import { getAdminList } from "@/lib/admin-data";
import { checkAdmin } from "@/lib/auth/admin";

// 관리자 목록: /admin/data/contacts?q=검색어&filter=대기중&page=2 (관리자만 · no-store)

const NO_STORE = { "Cache-Control": "private, no-store" };
const MAX_QUERY_LENGTH = 50;

export async function GET(request: NextRequest, { params }: RouteContext<"/admin/data/[list]">) {
  const admin = await checkAdmin();
  if (admin.status !== 200) return fail(admin.status);

  const { list } = await params;
  if (!isListName(list)) return fail(404);

  const { searchParams } = request.nextUrl;
  const filters: readonly string[] = ADMIN_FILTERS[list];
  const filter = searchParams.get("filter") ?? "";
  const page = Number(searchParams.get("page"));

  try {
    const data = await getAdminList(admin.supabase, list, {
      q: (searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH),
      filter: filters.includes(filter) ? filter : filters[0],
      page: Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1,
    });
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    console.error(`관리자 목록 조회 실패 (${list}):`, error);
    return fail(500);
  }
}

function isListName(value: string): value is AdminListName {
  return Object.hasOwn(ADMIN_FILTERS, value);
}

function fail(status: number) {
  return NextResponse.json(null, { status, headers: NO_STORE });
}
