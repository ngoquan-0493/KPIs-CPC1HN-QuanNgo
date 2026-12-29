// Bo khoi UI dung chung (Card, StatCard, Badge, PageHeader...) - dong bo
// design system "modern minimal" tren toan bo cac trang thay vi lap lai
// className rai rac o tung file.
import type { ReactNode } from "react";
import { IconInbox } from "@/components/icons";

export function Card({
  children,
  className = "",
  padding = "p-5",
}: {
  children: ReactNode;
  className?: string;
  padding?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

// Dau trang nam o khung-muc.tsx (client) vi mau va tranh lay theo muc dang mo.
export { PageHeader } from "@/components/khung-muc";

/** Tieu de khoi, giai thich nam cung dong ngay sau tieu de (thieu cho moi xuong dong). `icon` tuy chon, cung 1 mau chu dao. */
export function SectionHeading({
  title,
  description,
  actions,
  count,
  icon,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  count?: number;
  icon?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-[1_1_16rem] items-start gap-2.5">
        {icon && <span className="mt-0.5 shrink-0 text-[var(--muc)] [&>svg]:h-5 [&>svg]:w-5">{icon}</span>}
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          {title && <h2 className="tieu-de text-base font-bold text-slate-900">{title}</h2>}
          {count != null && <span className="text-sm tabular-nums text-slate-500">{count}</span>}
          {description && !actions && <p className="min-w-0 flex-[1_1_18rem] text-sm text-slate-600">{description}</p>}
        </div>
      </div>
      {actions}
    </div>
  );
}

// Nhan trang thai: nen xam chung, chi cham tron mang mau. Muc can xu ly (danger) moi co chu do.
const BADGE_TONES: Record<string, { chu: string; cham: string }> = {
  neutral: { chu: "text-slate-600", cham: "" },
  success: { chu: "text-slate-700", cham: "bg-emerald-600" },
  warning: { chu: "text-slate-700", cham: "bg-amber-500" },
  danger: { chu: "text-red-700", cham: "bg-red-600" },
  info: { chu: "text-slate-700", cham: "bg-blue-300" },
  brand: { chu: "text-slate-700", cham: "bg-blue-700" },
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: keyof typeof BADGE_TONES;
  className?: string;
}) {
  const mau = BADGE_TONES[tone] ?? BADGE_TONES.neutral;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 sm:whitespace-nowrap px-2 py-0.5 text-xs font-medium ${mau.chu} ${className}`}>
      {mau.cham && <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${mau.cham}`} />}
      {children}
    </span>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
      <IconInbox className="h-7 w-7 text-slate-400" />
      <div>{children}</div>
    </div>
  );
}

// Chi the canh bao moi doi mau icon; cac the con lai cung 1 mau de so lieu noi nhat.
const STAT_TONES: Record<string, string> = {
  brand: "text-[var(--muc)]",
  success: "text-[var(--muc)]",
  warning: "text-amber-600",
  info: "text-[var(--muc)]",
};

export function StatCard({
  label,
  value,
  icon,
  tone = "brand",
  hint,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  tone?: keyof typeof STAT_TONES;
  hint?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="min-w-0">
        <p className="flex items-start gap-2 text-sm font-medium text-slate-600">
          {icon && <span className={`shrink-0 [&>svg]:h-5 [&>svg]:w-5 ${STAT_TONES[tone] ?? STAT_TONES.brand}`}>{icon}</span>}
          {label}
        </p>
        <p className="mt-1.5 truncate text-2xl font-bold tabular-nums text-slate-900" title={value}>
          {value}
        </p>
        {hint && <p className="mt-0.5 text-xs text-slate-600">{hint}</p>}
      </div>
    </div>
  );
}

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-900 ${className}`}
    >
      {initials || "?"}
    </span>
  );
}
