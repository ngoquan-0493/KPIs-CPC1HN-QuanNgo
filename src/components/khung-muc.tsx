"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { timMuc } from "@/lib/muc";

/** Dau trang: icon va ten muc ben trai, bo loc ben phai. Khong nen mau, de so lieu la phan noi nhat. */
export function PageHeader({ title, description, actions }: { title?: string; description?: ReactNode; actions?: ReactNode }) {
  const muc = timMuc(usePathname());
  const Icon = muc.icon;
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="flex min-w-0 items-start gap-3">
        <Icon className="mt-0.5 h-8 w-8 shrink-0 text-[var(--muc)]" />
        <div className="min-w-0">
          <h1 className="tieu-de text-[1.75rem] leading-tight font-bold text-slate-900">{title ?? muc.label}</h1>
          {description && <div className="mt-1 max-w-[75ch] text-sm text-slate-600">{description}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
