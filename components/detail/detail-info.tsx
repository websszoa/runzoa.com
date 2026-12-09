import {
  Activity,
  Building2,
  Calendar,
  CalendarCheck,
  Camera,
  CircleDollarSign,
  Clock,
  Feather,
  Gift,
  Handshake,
  ListChecks,
  Mail,
  MapPin,
  Phone,
  Tag,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  formatMarathonDate,
  formatMarathonPrices,
  getMarathonDistances,
  getRegionLabel,
} from "@/lib/marathons";
import type { MarathonDetailData } from "@/lib/pages";

// 대회 상세 — 대회 정보 (runzoa.com과 같은 디자인)

type InfoRowProps = {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
};

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5" aria-hidden="true">
        {icon}
      </span>
      <span className="w-20 shrink-0 whitespace-nowrap text-muted-foreground">{label}</span>
      <span className="min-w-0 flex-1 break-keep text-muted-foreground">{value}</span>
    </li>
  );
}

export function DetailInfo({ data }: { data: MarathonDetailData }) {
  const { marathon, dday } = data;
  const { info, event, registration, location, hosts } = marathon;

  const place = [getRegionLabel(marathon), location.venue].filter(Boolean).join(" · ");
  const distances = getMarathonDistances(registration.price);
  const prices = Object.fromEntries(
    Object.entries(registration.price ?? {}).filter(([, price]) => price !== null),
  );
  const instagramHref = hosts?.instagram
    ? hosts.instagram.startsWith("http")
      ? hosts.instagram
      : `https://www.instagram.com/${hosts.instagram.replace(/^@/, "")}`
    : null;

  const rows = [
    info.type && {
      icon: <Tag className="size-4 shrink-0 text-violet-500" />,
      label: "대회 유형",
      value: info.type,
    },
    {
      icon: <Calendar className="size-4 shrink-0 text-blue-500" />,
      label: "대회 기간",
      value: formatPeriod(event.startDate, event.endDate, null),
    },
    registration.startDate && {
      icon: <CalendarCheck className="size-4 shrink-0 text-indigo-500" />,
      label: "접수 기간",
      value: formatPeriod(registration.startDate, registration.endDate, registration.startTime),
    },
    place && {
      icon: <MapPin className="size-4 shrink-0 text-rose-500" />,
      label: "장소",
      value: place,
    },
    distances.length > 0 && {
      icon: <Activity className="size-4 shrink-0 text-orange-500" />,
      label: "종목",
      value: distances.join(", "),
    },
    Object.keys(prices).length > 0 && {
      icon: <CircleDollarSign className="size-4 shrink-0 text-emerald-500" />,
      label: "참가비",
      value: formatMarathonPrices(prices, registration.currency ?? "KRW"),
    },
    info.scale && {
      icon: <Users className="size-4 shrink-0 text-sky-500" />,
      label: "규모",
      value: `약 ${info.scale.toLocaleString("ko-KR")}명`,
    },
    hosts?.organizer && {
      icon: <Building2 className="size-4 shrink-0 text-rose-500" />,
      label: "주최",
      value: hosts.organizer,
    },
    hosts?.manager && {
      icon: <Handshake className="size-4 shrink-0 text-orange-500" />,
      label: "주관",
      value: hosts.manager,
    },
    hosts?.phone && {
      icon: <Phone className="size-4 shrink-0 text-emerald-500" />,
      label: "연락처",
      value: (
        <a
          href={`tel:${hosts.phone.replaceAll("-", "")}`}
          className="underline underline-offset-4 hover:text-brand"
        >
          {hosts.phone}
        </a>
      ),
    },
    hosts?.email && {
      icon: <Mail className="size-4 shrink-0 text-blue-500" />,
      label: "이메일",
      value: (
        <a
          href={`mailto:${hosts.email}`}
          className="wrap-anywhere underline underline-offset-4 hover:text-brand"
        >
          {hosts.email}
        </a>
      ),
    },
    instagramHref && {
      icon: <Camera className="size-4 shrink-0 text-pink-500" />,
      label: "인스타",
      value: (
        <a
          href={instagramHref}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-brand"
        >
          Instagram
        </a>
      ),
    },
    info.park && {
      icon: <Feather className="size-4 shrink-0 text-violet-500" />,
      label: "주차",
      value: info.park,
    },
    info.souvenir && {
      icon: <Gift className="size-4 shrink-0 text-pink-500" />,
      label: "기념품",
      value: info.souvenir,
    },
    info.program && {
      icon: <ListChecks className="size-4 shrink-0 text-violet-500" />,
      label: "프로그램",
      value: info.program,
    },
  ].filter(Boolean) as InfoRowProps[];

  return (
    <section
      aria-labelledby="detail-info-title"
      className="h-full overflow-hidden rounded-2xl border bg-card"
    >
      <div className="flex min-h-16 items-center gap-2.5 border-b px-5 sm:px-6">
        <Clock className="size-5 shrink-0 text-brand" aria-hidden="true" />
        <h2 id="detail-info-title" className="paperlogy-semibold text-lg">
          대회 정보
        </h2>
        <Badge className="ml-auto bg-brand nanum-bold text-brand-foreground">{dday}</Badge>
      </div>

      <div className="p-4 md:p-6">
        <ul className="space-y-3 nanum-regular text-sm" aria-label="대회 정보 목록">
          {rows.map((row) => (
            <InfoRow key={row.label} {...row} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function formatPeriod(startDate: string, endDate: string | null, startTime: string | null) {
  const start = `${formatMarathonDate(startDate)}${startTime ? ` ${startTime}` : ""}`;
  if (!endDate || endDate === startDate) return start;
  return `${start} ~ ${formatMarathonDate(endDate)}`;
}
