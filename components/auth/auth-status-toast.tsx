"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AUTH_RESULT_PARAMS } from "@/lib/auth/redirect";

// 로그인하고 돌아왔을 때 결과를 알려주고, 주소에서 ?login= · ?authError= 를 지워요.

const ERROR_MESSAGES: Record<string, string> = {
  cancelled: "로그인을 취소했습니다.",
  deleted: "이미 탈퇴한 계정이라 로그인할 수 없습니다.",
  invalid_oauth_state: "로그인 요청이 만료되었습니다. 다시 시도해 주세요.",
  missing_code: "로그인 정보를 받지 못했습니다. 다시 시도해 주세요.",
  exchange_failed: "로그인 처리에 실패했습니다. 다시 시도해 주세요.",
  profile_failed: "프로필 정보를 가져오지 못했습니다. 다시 시도해 주세요.",
  naver_not_configured: "네이버 로그인 설정에 문제가 있습니다. 잠시 후 다시 시도해 주세요.",
  naver_profile_incomplete: "네이버 계정에서 이메일 정보를 가져오지 못했습니다.",
  naver_login_failed: "네이버 로그인에 실패했습니다. 다시 시도해 주세요.",
};

export function AuthStatusToast() {
  const router = useRouter();

  // 로그인 후에는 항상 페이지를 새로 열기 때문에 처음 한 번만 확인하면 돼요.
  useEffect(() => {
    const url = new URL(window.location.href);
    const login = url.searchParams.get("login");
    const authError = url.searchParams.get("authError");
    if (!login && !authError) return;

    // id가 같으면 토스트가 두 번 뜨지 않아요. (개발 모드는 effect를 두 번 실행해요)
    const options = { id: "auth-status" };
    if (authError) {
      toast.error(
        ERROR_MESSAGES[authError] ?? "로그인에 실패했습니다. 다시 시도해 주세요.",
        options,
      );
    } else if (login === "welcome") {
      toast.success("런조아 가입을 환영합니다!", options);
    } else if (login === "success") {
      toast.success("로그인되었습니다.", options);
    }

    AUTH_RESULT_PARAMS.forEach((key) => url.searchParams.delete(key));
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false });
  }, [router]);

  return null;
}
