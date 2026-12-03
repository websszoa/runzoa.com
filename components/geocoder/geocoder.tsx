"use client";

import { useState, type SubmitEvent } from "react";
import { Check, Copy, ExternalLink, LoaderCircle, Map, MapPin, Search, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { geocodeAddress, type GeocodeResult } from "@/app/geocoder/actions";
import { NaverMap } from "@/components/marathon/naver-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// 주소 좌표 변환: 주소 검색 → 변환 결과(복사) + 지도 미리보기

export function Geocoder({ naverMapKey }: { naverMapKey: string }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<GeocodeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mapError, setMapError] = useState(false);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setError("");
    try {
      const response = await geocodeAddress(query);
      setResult(response.success ? response.result : null);
      if (!response.success) setError(response.message);
    } catch {
      // 인터넷 연결이 끊긴 경우 등
      setResult(null);
      setError("주소를 검색하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  // 대회 데이터(data/marathons_연도.json)의 location에 바로 붙여 넣을 수 있는 형식
  const json = result
    ? JSON.stringify(
        { address: result.address, latitude: result.latitude, longitude: result.longitude },
        null,
        2,
      )
    : "";

  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-5 lg:px-8">
      <div className="min-w-0 space-y-4 lg:col-span-2">
        <Panel id="geocoder-search-title" title="주소 검색" icon={Search}>
          <form onSubmit={submit} className="p-5 sm:p-6">
            <Label htmlFor="geocoder-address" className="nanum-bold">
              주소
            </Label>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Input
                id="geocoder-address"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="예: 서울 송파구 올림픽로 424"
                maxLength={200}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "geocoder-error" : undefined}
                className="h-11 rounded-lg px-3 nanum-regular"
              />
              <Button
                type="submit"
                disabled={!query.trim() || loading}
                className="h-11 rounded-lg bg-brand px-5 nanum-bold text-brand-foreground hover:bg-brand/90"
              >
                {loading ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <Search aria-hidden="true" />
                )}
                {loading ? "변환 중" : "좌표 변환"}
              </Button>
            </div>
            {error && (
              <p
                id="geocoder-error"
                role="alert"
                className="mt-3 break-keep nanum-regular text-sm text-destructive"
              >
                {error}
              </p>
            )}
          </form>
        </Panel>

        <Panel id="geocoder-result-title" title="변환 결과" icon={MapPin}>
          <div aria-live="polite" className="p-5 sm:p-6">
            {result ? (
              <>
                <dl className="-mt-3">
                  <ResultRow label="주소" value={result.address} />
                  {result.jibunAddress && result.jibunAddress !== result.address && (
                    <ResultRow label="지번" value={result.jibunAddress} />
                  )}
                  <ResultRow label="위도" value={String(result.latitude)} />
                  <ResultRow label="경도" value={String(result.longitude)} />
                </dl>
                <div className="mt-4 flex items-center justify-between">
                  <span className="nanum-regular text-sm text-muted-foreground">JSON</span>
                  <CopyButton label="JSON" value={json} />
                </div>
                <pre className="mt-2 overflow-x-auto rounded-xl border bg-muted/50 p-4 font-mono text-xs leading-5">
                  {json}
                </pre>
              </>
            ) : (
              <EmptyMessage className="min-h-48">
                주소를 입력하면 변환 결과가 여기에 표시돼요.
              </EmptyMessage>
            )}
          </div>
        </Panel>
      </div>

      <Panel
        id="geocoder-map-title"
        title="지도 미리보기"
        icon={Map}
        className="flex flex-col lg:col-span-3"
        action={
          result && (
            <a
              href={`https://map.naver.com/p/search/${encodeURIComponent(result.address)}?c=${result.longitude},${result.latitude},16,0,0,0,dh`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full border px-3 nanum-regular text-xs text-muted-foreground transition-colors hover:border-[#03c75a]/40 hover:bg-[#03c75a]/5 hover:text-[#03a94f]"
            >
              네이버 지도
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )
        }
      >
        <div className="relative min-h-96 flex-1 bg-muted lg:min-h-130">
          {result && naverMapKey && !mapError ? (
            <NaverMap
              naverMapKey={naverMapKey}
              latitude={result.latitude}
              longitude={result.longitude}
              title={result.address}
              label={`${result.address} 지도`}
              zoom={16}
              onError={() => setMapError(true)}
            />
          ) : (
            <EmptyMessage className="absolute inset-0">
              {result
                ? "지도를 불러오지 못했어요. 좌표는 그대로 사용할 수 있어요."
                : "변환된 위치가 지도에 표시돼요."}
            </EmptyMessage>
          )}
        </div>
      </Panel>
    </div>
  );
}

function Panel({
  id,
  title,
  icon: Icon,
  action,
  className,
  children,
}: {
  id: string;
  title: string;
  icon: LucideIcon;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn("overflow-hidden rounded-2xl border bg-card", className)}
    >
      <div className="flex min-h-16 items-center gap-2.5 border-b px-5 sm:px-6">
        <Icon className="size-5 shrink-0 text-brand" aria-hidden="true" />
        <h2 id={id} className="paperlogy-semibold text-lg">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function EmptyMessage({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground",
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full border bg-background">
        <MapPin className="size-5 text-brand" aria-hidden="true" />
      </span>
      <p className="break-keep nanum-regular text-sm">{children}</p>
    </div>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 border-b py-3">
      <dt className="w-10 shrink-0 nanum-regular text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 break-words nanum-bold text-sm">{value}</dd>
      <dd>
        <CopyButton label={label} value={value} />
      </dd>
    </div>
  );
}

function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("복사하지 못했어요. 직접 선택해서 복사해 주세요.");
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={copy}
      aria-label={copied ? `${label} 복사됨` : `${label} 복사`}
      className="nanum-regular text-xs text-muted-foreground"
    >
      {copied ? (
        <Check className="text-brand" aria-hidden="true" />
      ) : (
        <Copy aria-hidden="true" />
      )}
      {copied ? "복사됨" : "복사"}
    </Button>
  );
}
