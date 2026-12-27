"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NHOM_MUC } from "@/lib/muc";

export default function NavLinks({
  viTri,
  variant = "sidebar",
  collapsed = false,
  onNavigate,
}: {
  viTri?: string | null;
  variant?: "sidebar" | "bottom";
  // Chi dung cho variant "sidebar": thu gon thanh dai icon + callback khi bam
  // chon muc (de sidebar tu thu gon sau khi dieu huong).
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  // Dien thoai: thanh menu dai hon man hinh, keo muc dang mo vao tam nhin.
  const dangMo = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = dangMo.current;
    if (el?.parentElement) el.parentElement.scrollLeft = el.offsetLeft - (el.parentElement.clientWidth - el.offsetWidth) / 2;
  }, [pathname]);
  // NVKD chi xem du lieu ca nhan (RLS da gioi han) - trang "Doi nhom" hien
  // ca cay to chuc nen khong phu hop, an di cho gon.
  // "Ke hoach 2027" chi danh cho ASM va SS (trang cung tu chan khi mo bang duong link).
  const laQuanLy = viTri === "ASM" || viTri === "SS";
  const nhom = NHOM_MUC.map((n) => ({
    ...n,
    muc: n.muc.filter((item) => (item.href !== "/team" || viTri !== "NVKD") && (item.href !== "/ke-hoach-2027" || laQuanLy)),
  }));
  const items = nhom.flatMap((n) => n.muc);

  // Thanh dieu huong duoi cung cho dien thoai (thay the sidebar bi an o
  // (app)/layout.tsx khi man hinh nho hon lg). Dung grid chia deu theo so
  // muc (5 hoac 6 tuy vi tri) thay vi flex de tranh muc bi lech do do dai chu.
  if (variant === "bottom") {
    return (
      <nav
        aria-label="Các mục"
        className="fixed inset-x-0 bottom-0 z-40 grid overflow-x-auto bg-[var(--nen-menu)] pb-[env(safe-area-inset-bottom)] lg:hidden"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(70px, 1fr))` }}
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
              className={`flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium ${
                active ? "text-white" : "text-white/75"
              }`}
            >
              <span
                className="flex h-8 w-12 items-center justify-center rounded-full"
                style={active ? { background: item.sang, color: "var(--nen-menu)" } : { color: item.sang }}
              >
                <Icon className="h-[22px] w-[22px] shrink-0" />
              </span>
              <span className="max-w-full truncate leading-none">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Các mục" className="thanh-cuon-toi flex-1 overflow-y-auto px-3 pb-2">
      {nhom.map((n, i) => (
        <div key={n.ten} className={i === 0 ? "" : collapsed ? "mt-1.5 border-t border-white/10 pt-1.5" : "mt-2"}>
          {!collapsed && <p className="mb-0.5 px-1 text-xs font-medium text-white/60">{n.ten}</p>}
          <div className="space-y-0.5">
            {n.muc.map((item) => {
              const active = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center rounded-xl text-sm font-medium transition-colors ${
                    collapsed ? "justify-center p-1" : "gap-3 p-1 pr-3"
                  } ${active ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-transform duration-150 group-hover:scale-110 motion-reduce:transform-none"
                    style={
                      active
                        ? { background: item.sang, color: "var(--nen-menu)" }
                        : { background: `color-mix(in srgb, ${item.sang} 18%, transparent)`, color: item.sang }
                    }
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  {!collapsed && item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
