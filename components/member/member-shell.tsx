"use client";

import { createContext, use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  CircleAlert,
  LockKeyhole,
  LogOut,
  type LucideIcon,
  ShieldAlert,
} from "lucide-react";

import { LoginDialog } from "@/components/dialog/dialog-login";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { hasLoginCookie } from "@/lib/auth/login-cookie";
import { logout } from "@/lib/auth/logout";
import { cn } from "@/lib/utils";

// 마이페이지와 관리자 페이지가 같이 쓰는 틀: 로그인 확인 → 정보 불러오기 → 왼쪽 목록 + 오른쪽 내용
// 로그아웃하면(다른 탭 포함) 개인정보를 바로 화면에서 지워요.

/** 왼쪽 위 프로필에 필요한 정보 (dataUrl이 돌려주는 값에 꼭 있어야 해요) */
export type MemberBase = {
  fullName: string;
  avatarUrl: string | null;
  email: string | null;
  provider: string;
};

export type MemberMenuItem<T> = {
  href: string;
  label: string;
  icon: LucideIcon;
  getBadge?: (data: T) => string;
};

// 목록 한 줄의 모양 (링크와 로그아웃 버튼이 같이 써요)
const MENU_ITEM =
  "flex h-12 w-full items-center gap-2 rounded-lg border px-3 text-sm transition-colors lg:gap-3 lg:border-transparent lg:px-4";
const MENU_ITEM_IDLE =
  "nanum-regular text-muted-foreground hover:bg-muted hover:text-foreground";

type State<T> =
  | { status: "loading" | "guest" | "forbidden" | "error" }
  | { status: "ready"; data: T };

type ContextValue = {
  state: State<unknown>;
  reload: () => Promise<void>;
  retry: () => void;
};

const MemberContext = createContext<ContextValue | null>(null);

function useMemberContext() {
  const value = use(MemberContext);
  if (!value) throw new Error("MemberShell 안에서만 쓸 수 있어요.");
  return value;
}

/** 오른쪽 내용에서 불러온 정보를 꺼내 써요. (MemberGate 안에서는 항상 값이 있어요) */
export function useMemberData<T>() {
  const { state, reload } = useMemberContext();
  if (state.status !== "ready") throw new Error("MemberGate 안에서만 쓸 수 있어요.");
  return { data: state.data as T, reload };
}

export function MemberShell<T extends MemberBase>({
  dataUrl,
  menuLabel,
  menu,
  children,
}: {
  dataUrl: string; // 정보를 돌려주는 주소 (401: 로그인 필요, 403: 권한 없음)
  menuLabel: string; // 화면 낭독기용 메뉴 이름
  menu: readonly MemberMenuItem<T>[];
  children: React.ReactNode;
}) {
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const update = (next: State<T>) => {
      if (active) setState(next);
    };

    void (async () => {
      if (!hasLoginCookie()) return update({ status: "guest" });

      const { createClient } = await import("@/lib/supabase/client");
      if (!active) return;
      let userId: string | null | undefined;

      // 만료된 로그인은 브라우저에서 먼저 갱신된 뒤에 이 콜백이 불려요.
      const { data } = createClient().auth.onAuthStateChange((_event, session) => {
        const nextId = session?.user.id ?? null;
        if (nextId === userId) return; // 토큰 갱신은 무시
        userId = nextId;
        if (!nextId) return update({ status: "guest" });

        update({ status: "loading" });
        void loadData<T>(dataUrl).then((next) => {
          if (userId === nextId) update(next);
        });
      });
      unsubscribe = () => data.subscription.unsubscribe();
    })().catch(() => update({ status: "error" }));

    return () => {
      active = false;
      unsubscribe?.();
      // 다른 페이지로 가면 화면이 숨겨진 채 남아 있을 수 있어서 개인정보를 비워요.
      setState({ status: "loading" });
    };
  }, [attempt, dataUrl]);

  // 화면을 유지한 채 최신 정보로 바꿔요. 그사이 로그아웃했거나 실패하면 그대로 둬요.
  const reload = useCallback(async () => {
    const next = await loadData<T>(dataUrl);
    if (next.status === "error") return;
    setState((current) => (current.status === "ready" ? next : current));
  }, [dataUrl]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  const data = state.status === "ready" ? state.data : null;
  const showMenu = state.status === "ready" || state.status === "loading";

  // children(페이지)은 항상 그려요. 조건에 따라 빼면 Next.js가 빠른 이동을 검사하지 못해요.
  return (
    <div
      className={cn(
        "grid gap-6",
        showMenu && "lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-10",
      )}
    >
      {showMenu && (
        <aside className="min-w-0 lg:sticky lg:top-28">
          <Profile data={data} />
          <Menu data={data} label={menuLabel} menu={menu} />
        </aside>
      )}
      <MemberContext value={{ state, reload, retry }}>{children}</MemberContext>
    </div>
  );
}

/** 각 페이지에서 내용을 감싸요. 정보가 준비됐을 때만 내용을 보여줘요. */
export function MemberGate({
  guestDescription,
  children,
}: {
  guestDescription: string;
  children: React.ReactNode;
}) {
  const { state, retry } = useMemberContext();

  if (state.status === "ready") return children;

  if (state.status === "guest") {
    return (
      <Notice
        icon={LockKeyhole}
        title="로그인이 필요해요"
        description={guestDescription}
      >
        <LoginDialog
          trigger={
            <Button
              type="button"
              size="lg"
              className="rounded-full bg-brand px-6 nanum-regular text-brand-foreground hover:bg-brand/90"
            />
          }
        />
      </Notice>
    );
  }

  if (state.status === "forbidden") {
    return (
      <Notice
        icon={ShieldAlert}
        title="관리자만 볼 수 있어요"
        description="관리자 계정으로 로그인했는지 확인해 주세요."
      >
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          className="rounded-full px-6 nanum-bold"
          render={<Link href="/" />}
        >
          홈으로
        </Button>
      </Notice>
    );
  }

  if (state.status === "error") {
    return (
      <Notice
        icon={CircleAlert}
        title="정보를 불러오지 못했어요"
        description="잠시 후 다시 시도해 주세요."
      >
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="rounded-full px-6 nanum-bold"
          onClick={retry}
        >
          다시 시도
        </Button>
      </Notice>
    );
  }

  return (
    <div role="status" className="space-y-6 rounded-2xl border bg-background p-5 sm:p-8">
      <span className="sr-only">정보를 불러오는 중입니다.</span>
      <Skeleton className="h-9 w-40" />
      <Skeleton className="h-72" />
    </div>
  );
}

async function loadData<T>(url: string): Promise<State<T>> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (response.status === 401) return { status: "guest" };
    if (response.status === 403) return { status: "forbidden" };
    if (!response.ok) return { status: "error" };
    return { status: "ready", data: await response.json() };
  } catch {
    return { status: "error" };
  }
}

function Profile({ data }: { data: MemberBase | null }) {
  return (
    <div className="flex items-center gap-3">
      {data ? (
        <>
          <Avatar className="size-14 shrink-0">
            {data.avatarUrl && (
              <AvatarImage src={data.avatarUrl} alt="" referrerPolicy="no-referrer" />
            )}
            <AvatarFallback className="bg-brand/10 paperlogy-semibold text-xl text-brand">
              {data.fullName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate paperlogy-semibold text-lg">{data.fullName}님</p>
            <p className="truncate nanum-regular text-sm text-muted-foreground">
              {data.email ?? `${data.provider} 로그인`}
            </p>
          </div>
        </>
      ) : (
        <>
          <Skeleton className="size-14 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-36" />
          </div>
        </>
      )}
    </div>
  );
}

// 모바일에서는 2칸씩, 넓은 화면에서는 세로 목록으로 보여줘요.
function Menu<T>({
  data,
  label: menuLabel,
  menu,
}: {
  data: T | null;
  label: string;
  menu: readonly MemberMenuItem<T>[];
}) {
  const pathname = usePathname();

  return (
    <nav aria-label={menuLabel} className="mt-5 lg:mt-6 lg:border-t lg:pt-6">
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-1">
        {menu.map(({ href, label, icon: Icon, getBadge }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  MENU_ITEM,
                  active
                    ? "border-brand/20 bg-brand/10 nanum-bold text-brand"
                    : MENU_ITEM_IDLE,
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
                {data && getBadge && (
                  <span className="ml-auto shrink-0 text-xs">{getBadge(data)}</span>
                )}
                <ChevronRight
                  className={cn("hidden size-4 shrink-0 lg:block", !getBadge && "ml-auto")}
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
        <li className={cn(menu.length % 2 === 0 && "col-span-2 lg:col-span-1")}>
          <button
            type="button"
            disabled={!data}
            onClick={logout}
            className={cn(MENU_ITEM, MENU_ITEM_IDLE, "cursor-pointer justify-center lg:justify-start")}
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            로그아웃
            <ChevronRight className="ml-auto hidden size-4 shrink-0 lg:block" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}

function Notice({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border bg-background px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-brand/5 text-brand">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 paperlogy-semibold text-xl">{title}</h2>
      <p className="mt-2 mb-6 break-keep nanum-regular text-sm text-muted-foreground">
        {description}
      </p>
      {children}
    </div>
  );
}
