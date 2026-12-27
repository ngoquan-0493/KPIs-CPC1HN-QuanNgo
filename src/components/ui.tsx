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

/** Tieu de khoi. `icon` tuy chon, khong co thi hien vien nang 2 mau theo mau cua muc. */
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
      <div className="flex items-center gap-2.5">
        {icon ? (
          <span className="o-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
        ) : (
          title && <span className="vien-nang shrink-0" aria-hidden="true" />
        )}
        <h2 className="tieu-de text-base font-bold text-slate-900">{title}</h2>
        {count != null && (
          <span className="o-icon rounded-full px-2 py-0.5 text-xs font-bold tabular-nums">{count}</span>
        )}
      </div>
      {description && !actions && <p className="text-xs text-slate-500">{description}</p>}
      {actions}
    </div>
  );
}

const BADGE_TONES: Record<string, string> = {
  neutral: "bg-slate-100 text-slate-600",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15",
  warning: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/15",
  danger: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15",
  info: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/15",
  brand: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-700/15",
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
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${BADGE_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
      <span className="o-icon flex h-12 w-12 items-center justify-center rounded-2xl">
        <IconInbox className="h-7 w-7" />
      </span>
      <div>{children}</div>
    </div>
  );
}

const STAT_TONES: Record<string, { the: string; icon: string }> = {
  brand: { the: "border-blue-200 bg-blue-50", icon: "bg-blue-700" },
  success: { the: "border-emerald-200 bg-emerald-50", icon: "bg-emerald-700" },
  warning: { the: "border-amber-200 bg-amber-50", icon: "bg-amber-600" },
  info: { the: "border-sky-200 bg-sky-50", icon: "bg-sky-700" },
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
  const mau = STAT_TONES[tone] ?? STAT_TONES.brand;
  return (
    <div className={`flex min-w-0 items-start gap-4 rounded-2xl border p-5 ${mau.the}`}>
      {icon && (
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white [&>svg]:h-7 [&>svg]:w-7 ${mau.icon}`}
        >
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <p className="mt-0.5 truncate text-2xl font-bold tabular-nums text-slate-900" title={value}>
          {value}
        </p>
        {hint && <p className="mt-0.5 text-xs text-slate-600">{hint}</p>}
      </div>
    </div>
  );
}

// Moi nguoi mot mau co dinh theo ten, de nhan ra nhanh trong danh sach dai.
const MAU_AVATAR = ["#1d4ed8", "#be185d", "#0f6f69", "#7c3aed", "#a34a07", "#15753a", "#0369a1", "#a21caf", "#b0350f", "#4338ca"];

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const so = [...name.normalize("NFC").toLowerCase()].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${className}`}
      style={{ background: MAU_AVATAR[so % MAU_AVATAR.length] }}
    >
      {initials || "?"}
    </span>
  );
}
