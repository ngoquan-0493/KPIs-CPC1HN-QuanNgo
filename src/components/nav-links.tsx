"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NHOM_MUC } from "@/lib/muc";

/** Menu ngang tren may tinh (tu 1280px) va thanh menu day man hinh tren dien thoai, may tinh bang. */
export default function NavLinks({ viTri, variant = "ngang" }: { viTri?: string | null; variant?: "ngang" | "day" }) {
  const pathname = usePathname();
  // Thanh day dai hon man hinh dien thoai: keo muc dang mo vao tam nhin.
  const dangMo = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = dangMo.current;
    if (el?.parentElement) el.parentElement.scrollLeft = el.offsetLeft - (el.parentElement.clientWidth - el.offsetWidth) / 2;
  }, [pathname]);
  // NVKD chi xem du lieu ca nhan nen an "Doi nhom". "Ke hoach 2027" chi danh cho ASM va SS (trang cung tu chan).
  const laQuanLy = viTri === "ASM" || viTri === "SS";
  const nhom = NHOM_MUC.map((n) => ({
    ...n,
    muc: n.muc.filter((m) => (m.href !== "/team" || viTri !== "NVKD") && (m.href !== "/ke-hoach-2027" || laQuanLy)),
  }));

  if (variant === "day") {
    const items = nhom.flatMap((n) => n.muc);
    return (
      <nav
        aria-label="Các mục"
        className="fixed inset-x-0 bottom-0 z-40 grid overflow-x-auto border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] xl:hidden"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(104px, 1fr))` }}
      >
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              ref={active ? dangMo : undefined}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-2 text-[12px] font-medium whitespace-nowrap ${
                active ? "text-[var(--muc)]" : "text-slate-600"
              }`}
            >
              <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-blue-100" : ""}`}>
                <Icon className="h-[21px] w-[21px] shrink-0" />
              </span>
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Các mục" className="hidden h-full min-w-0 items-stretch xl:flex">
      {nhom.map((n, i) => (
        <div key={n.ten} role="group" aria-label={n.ten} className="flex items-stretch">
          {i > 0 && <span aria-hidden="true" className="mx-1.5 my-auto h-5 w-px bg-slate-200" />}
          {n.muc.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-1.5 px-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-[var(--muc)] after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t after:bg-[var(--muc)]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="hidden h-[18px] w-[18px] shrink-0 min-[1440px]:block" />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
