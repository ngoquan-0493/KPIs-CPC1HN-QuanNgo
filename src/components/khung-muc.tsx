"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import TranhMuc from "@/components/tranh-muc";
import { timMuc } from "@/lib/muc";

/** Bao noi dung trang, dat mau cua muc dang mo vao bien CSS --muc de dau trang, tab va tieu de khoi dung chung. */
export function KhungMuc({ children }: { children: ReactNode }) {
  const muc = timMuc(usePathname());
  return (
    <div className="khung-muc" style={{ "--muc": muc.mau } as CSSProperties}>
      {children}
    </div>
  );
}

/** Dau trang: nen mau cua muc, icon, tranh minh hoa; bo loc nam o dai trang ben duoi. */
export function PageHeader({ title, description, actions }: { title?: string; description?: ReactNode; actions?: ReactNode }) {
  const muc = timMuc(usePathname());
  const Icon = muc.icon;
  return (
    <header className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative flex min-h-24 items-center gap-4 overflow-hidden bg-[var(--muc)] px-5 py-4 text-white sm:px-6">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[var(--muc)]">
          <Icon className="h-8 w-8" />
        </span>
        <div className="min-w-0 flex-1 md:pr-72">
          <h1 className="tieu-de text-2xl leading-tight font-bold sm:text-[1.75rem]">{title ?? muc.label}</h1>
          {description && <div className="mt-1 max-w-[75ch] text-sm text-white/90">{description}</div>}
        </div>
        <TranhMuc href={muc.href} className="pointer-events-none absolute right-4 bottom-0 hidden h-[5.75rem] md:block" />
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 px-4 py-3 empty:hidden sm:px-6">{actions}</div>}
    </header>
  );
}
