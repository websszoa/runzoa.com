import Link from "next/link";
import { ChevronRight, Medal } from "lucide-react";
import { APP_ENG_NAME, APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { SERVICE_MENU, SHEET_NAVIGATION } from "@/lib/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

// 서버 컴포넌트입니다. 메뉴 링크가 처음 HTML에 바로 들어가서 검색엔진이 읽을 수 있어요.
// (로그인·프로필·현재 페이지 표시 같은 기능은 아직 넣지 않은 UI 전용 버전)
export function PageHeader() {
  return (
    <header
      id="site-header"
      className="sticky top-0 z-40 w-full border-b border-gray-400/20 bg-background"
    >
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-6 px-4 sm:h-16 sm:px-6 lg:gap-10 lg:px-8">
        <Link
          href="/"
          aria-label={`${APP_NAME} 홈으로`}
          className="flex items-center paperlogy-black text-2xl uppercase leading-none text-brand"
        >
          {APP_ENG_NAME}
        </Link>

        {/* 모바일에서는 CSS로만 숨겨요. HTML에는 남아 있어서 검색엔진이 링크를 수집할 수 있어요. */}
        <nav
          aria-label="주요 메뉴"
          className="hidden items-center gap-1 md:flex"
        >
          {SERVICE_MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-2 nanum-bold text-sm transition-colors hover:bg-muted",
                item.textClass ?? "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Sheet>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="메뉴 열기"
                className="ml-auto size-9 overflow-hidden rounded-full border border-transparent bg-brand p-0 text-brand-foreground hover:border-brand hover:bg-white hover:text-brand sm:size-11"
              />
            }
          >
            <Medal className="size-4 sm:size-5" aria-hidden="true" />
          </SheetTrigger>

          <SheetContent className="gap-0">
            <SheetHeader className="relative z-20 border-b border-brand/10 bg-popover">
              <SheetTitle className="flex items-center gap-2 paperlogy-semibold text-xl uppercase text-brand">
                {APP_NAME}
              </SheetTitle>
              <SheetDescription className="sr-only">
                메뉴와 서비스 정보를 확인할 수 있습니다.
              </SheetDescription>
            </SheetHeader>

            <div className="border-b border-brand/5 bg-brand/5 p-4">
              <div className="py-2 text-center">
                <div className="mb-2 flex justify-center">
                  <Avatar className="size-16 border-2 border-brand/10">
                    <AvatarFallback className="bg-brand/10 pt-1 paperlogy-black text-3xl text-brand">
                      R
                    </AvatarFallback>
                  </Avatar>
                </div>
                <p className="mb-1 paperlogy-medium text-lg text-foreground">
                  환영합니다!
                </p>
                <p className="truncate nanum-regular text-sm text-muted-foreground">
                  {APP_NAME}의 다양한 대회 정보를 확인해보세요.
                </p>
              </div>
            </div>

            <ScrollArea className="min-h-0 flex-1">
              <nav aria-label="사이드 메뉴" className="space-y-1 py-2">
                {SHEET_NAVIGATION.map((group, groupIndex) => (
                  <div key={groupIndex}>
                    {groupIndex > 0 && <Separator className="my-3" />}
                    {group.map((item) => {
                      const Icon = item.icon;

                      return (
                        <SheetClose
                          key={item.href}
                          nativeButton={false}
                          render={
                            <Link
                              href={item.href}
                              className="mx-2 flex items-center justify-between gap-3 rounded-md px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-brand/10 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                          }
                        >
                          <span className="flex items-center gap-3">
                            <Icon
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="nanum-regular">{item.label}</span>
                          </span>
                          <ChevronRight className="size-4" aria-hidden="true" />
                        </SheetClose>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </ScrollArea>

            <div className="bg-muted py-3 text-center">
              <p className="mb-1 nanum-regular text-xs text-muted-foreground">
                {APP_NAME} v3.00
              </p>
              <p className="nanum-light text-xs text-muted-foreground">
                made with love and care.
              </p>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
