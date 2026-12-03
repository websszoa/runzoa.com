import { NextResponse } from "next/server";

import { getProviderLabel, toProfile } from "@/lib/auth/profile";
import { MAX_CONTACTS, type MyPageData } from "@/lib/mypage";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// 마이페이지 데이터: 로그인한 본인 것만 돌려줘요.
// 페이지는 정적으로 두고, 개인정보는 여기서만 불러와요. (캐시에 남지 않게 no-store)

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail(401);

  const email = user.email?.toLowerCase() ?? null;
  const contactsQuery = supabase
    .from("contacts")
    .select("id, type, title, content, status, reply, replied_at, created_at", { count: "exact" });

  const [profileResult, contactsResult, newsletter] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, email, avatar_url, signup_provider, role, visit_count, is_deleted, created_at",
      )
      .eq("id", user.id)
      .maybeSingle(),
    // 관리자는 모든 문의를 읽을 수 있어서, 본인 것만 꼭 골라내요.
    (email ? contactsQuery.eq("user_email", email) : contactsQuery.eq("user_id", user.id))
      .order("created_at", { ascending: false })
      .limit(MAX_CONTACTS),
    getNewsletterStatus(email),
  ]);

  const error = profileResult.error ?? contactsResult.error;
  if (error) {
    console.error("마이페이지 조회 실패:", error.message);
    return fail(500);
  }

  const row = profileResult.data;
  if (row?.is_deleted) return fail(401);

  const profile = toProfile(user, row);
  const contacts = contactsResult.data ?? [];
  const data: MyPageData = {
    fullName: profile.fullName,
    avatarUrl: profile.avatarUrl,
    email: row?.email ?? user.email ?? null,
    provider: getProviderLabel(row?.signup_provider ?? user.app_metadata.provider),
    isAdmin: profile.isAdmin,
    visitCount: profile.visitCount || 1,
    memberSince: row?.created_at ?? user.created_at,
    newsletter,
    contactCount: contactsResult.count ?? contacts.length,
    contacts: contacts.map((contact) => ({
      id: contact.id,
      type: contact.type,
      title: contact.title,
      content: contact.content,
      status: contact.status,
      reply: contact.reply,
      repliedAt: contact.replied_at,
      createdAt: contact.created_at,
    })),
  };
  return NextResponse.json(data, { headers: NO_STORE });
}

function fail(status: 401 | 500) {
  return NextResponse.json(null, { status, headers: NO_STORE });
}

// newsletters 테이블은 관리자만 읽을 수 있어서, 로그인이 확인된 본인 이메일만 관리자 키로 조회해요.
// 부가 정보라 실패해도 마이페이지는 그대로 보여줘요.
async function getNewsletterStatus(email: string | null): Promise<MyPageData["newsletter"]> {
  if (!email) return "미구독";
  try {
    const { data, error } = await createAdminClient()
      .from("newsletters")
      .select("status")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data?.status ?? "미구독";
  } catch (error) {
    console.error("뉴스레터 구독 상태 조회 실패:", error);
    return "확인 불가";
  }
}
