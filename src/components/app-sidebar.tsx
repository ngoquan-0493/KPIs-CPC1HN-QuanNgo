"use client";

// Sidebar desktop co the thu gon thanh dai icon (68px) de nhuong cho noi dung
// (bang ke hoach, bao cao...). Tu dong thu gon ngay sau khi bam chon 1 muc
// menu; bam nut panel (hoac logo khi dang thu gon) de mo rong lai. Trang thai
// luu vao cookie "sidebar_collapsed" de layout server doc san -> khong bi nhay
// giao dien khi tai lai trang.
import { useState } from "react";
import NavLinks from "@/components/nav-links";
import SignOutButton from "@/components/sign-out-button";
import { Avatar } from "@/components/ui";
import { IconSidebar, IconSparkles } from "@/components/icons";

export const SIDEBAR_COOKIE = "sidebar_collapsed";

export default function AppSidebar({
  employeeName,
  viTri,
  initialCollapsed,
}: {
  employeeName: string;
  viTri?: string | null;
  initialCollapsed: boolean;
}) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);

  function update(next: boolean) {
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200/80 bg-white/90 backdrop-blur-sm transition-[width] duration-200 lg:flex ${
        collapsed ? "w-[68px]" : "w-60"
      }`}
    >
      <div className={`flex items-center gap-2.5 py-5 ${collapsed ? "justify-center px-2" : "px-5"}`}>
        {collapsed ? (
          <button
            type="button"
            onClick={() => update(false)}
            title="Mở rộng menu"
            aria-label="Mở rộng menu"
            className="group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 text-white shadow-sm"
          >
            <IconSparkles className="h-5 w-5 group-hover:hidden" />
            <IconSidebar className="hidden h-5 w-5 group-hover:block" />
          </button>
        ) : (
          <>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 text-white shadow-sm">
              <IconSparkles className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">Bán hàng &amp; KPI</p>
              <p className="truncate text-[11px] text-slate-400">Sales performance hub</p>
            </div>
            <button
              type="button"
              onClick={() => update(true)}
              title="Thu gọn menu"
              aria-label="Thu gọn menu"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <IconSidebar className="h-[18px] w-[18px]" />
            </button>
          </>
        )}
      </div>

      <NavLinks viTri={viTri} collapsed={collapsed} onNavigate={() => update(true)} />

      <div className={`border-t border-slate-100 ${collapsed ? "flex flex-col items-center gap-1 px-2 py-3" : "p-3"}`}>
        {collapsed ? (
          <>
            <span title={`${employeeName}${viTri ? ` - ${viTri}` : ""}`}>
              <Avatar name={employeeName} />
            </span>
            <SignOutButton compact />
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
              <Avatar name={employeeName} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{employeeName}</p>
                <p className="truncate text-xs text-slate-400">{viTri}</p>
              </div>
            </div>
            <SignOutButton />
          </>
        )}
      </div>
    </aside>
  );
}
