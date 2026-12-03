import { toast } from "sonner";

/** 이 기기에서만 로그아웃해요. (헤더와 마이페이지는 로그인 상태 변화를 듣고 스스로 바뀌어요) */
export async function logout() {
  const { createClient } = await import("@/lib/supabase/client");
  const { error } = await createClient().auth.signOut({ scope: "local" });
  if (error) toast.error("로그아웃하지 못했습니다. 다시 시도해 주세요.");
  else toast.success("로그아웃되었습니다.");
}
