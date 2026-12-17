import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { preload } from "react-dom";
import "./globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { AuthStatusToast } from "@/components/auth/auth-status-toast";
import { PageBottomNav } from "@/components/page/page-bottom-nav";
import { PageHeader } from "@/components/page/page-header";
import { LoadingOverlay, PageLoading } from "@/components/page/page-loading";
import { PageFooter } from "@/components/page/page-footer";
import {
  APP_DESCRIPTION,
  APP_ENG_NAME,
  APP_INSTAGRAM_URL,
  APP_KEYWORDS,
  APP_NAME,
  APP_OG_IMAGE,
  APP_SITE_URL,
  APP_THREADS_URL,
  GOOGLE_ANALYTICS_ID,
} from "@/lib/constants";
import { PRELOAD_FONT } from "@/lib/font-files";

const SITE_TITLE = `전국 마라톤 대회 일정·접수 | ${APP_NAME}`; // 홈 제목 (검색 결과에 보여요)

export const metadata: Metadata = {
  metadataBase: new URL(APP_SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  keywords: APP_KEYWORDS.split(",").map((k) => k.trim()),
  applicationName: APP_NAME,
  category: "sports",
  // canonical은 여기(루트)에 두지 않습니다.
  // 루트에 두면 모든 하위 페이지가 홈을 canonical로 상속해 색인에서 빠질 수 있어요.
  // 각 page.tsx에서 alternates.canonical을 따로 지정하세요.
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: APP_NAME,
    // title · description · url은 넣지 않아요. 여기에 넣으면 모든 페이지가 홈 제목과 홈 주소로 공유돼요.
    // (비워 두면 Next.js가 각 페이지의 제목과 설명을 넣어줘요)
    images: [APP_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image", // 기본 공유 이미지가 가로(1200×630)라 큰 카드로 보여줘요
    images: [APP_OG_IMAGE],
  },
  icons: {
    icon: [
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/icons/icon192.png", sizes: "192x192" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    // 네이버 서치어드바이저 소유확인 (공개되는 값이에요 · 지우면 소유확인이 풀릴 수 있어요)
    other: { "naver-site-verification": "4b06a7ed107ed5cb890382cfaf1ae6b95d04980e" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // themeColor는 두지 않아요. 기기 설정만 따라가서, 사이트에서 고른 화면 모드와 주소창 색이 어긋나요.
};

// 구조화 데이터: 사이트 이름과 운영 주체(SNS 계정)를 검색엔진에 알려줍니다.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${APP_SITE_URL}/#website`,
      url: APP_SITE_URL,
      name: APP_NAME,
      alternateName: APP_ENG_NAME,
      description: APP_DESCRIPTION,
      inLanguage: "ko-KR",
      publisher: { "@id": `${APP_SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${APP_SITE_URL}/#organization`,
      name: APP_NAME,
      alternateName: APP_ENG_NAME,
      url: APP_SITE_URL,
      sameAs: [APP_INSTAGRAM_URL, APP_THREADS_URL],
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // 폰트는 fonts.css의 @font-face로 불러옵니다.
  // 첫 화면 본문에 쓰이는 Regular만 미리 받아서 글꼴 깜빡임(FOUT)과 레이아웃 흔들림(CLS)을 줄여요.
  preload(PRELOAD_FONT, {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html lang="ko" suppressHydrationWarning className="h-full">
      <body className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light" // 바꾸는 버튼: components/page/page-theme-toggle.tsx
          enableSystem
          disableTransitionOnChange
        >
          {/* 헤더·푸터·하단 메뉴는 여기서 한 번만. 각 page.tsx에는 넣지 마세요 */}
          <PageHeader />
          {children}
          <PageFooter />
          <PageBottomNav />
          <Toaster
            position="top-center"
            toastOptions={{
              classNames: {
                title: "nanum-bold",
                description: "nanum-bold",
              },
              style: { boxShadow: "none" },
            }}
          />
          {/* Toaster 뒤에 있어야 로그인 결과 알림이 떠요 */}
          <AuthStatusToast />
          {/* 로딩 화면 (처음 들어올 때 · 페이지 이동할 때 최소 0.5초)
              주소를 읽어서 Suspense로 감싸요. 그 사이에는 같은 화면(fallback)이 보여요 */}
          <Suspense fallback={<LoadingOverlay />}>
            <PageLoading />
          </Suspense>
        </ThemeProvider>
      </body>
      {/* 구글 애널리틱스: 배포된 사이트에서만 켜요. (개발 중 방문이 통계에 섞이지 않게)
          페이지 이동도 자동으로 기록돼요. (GA 관리 → 데이터 스트림 → 향상된 측정) */}
      {process.env.NODE_ENV === "production" && <GoogleAnalytics gaId={GOOGLE_ANALYTICS_ID} />}
    </html>
  );
}
