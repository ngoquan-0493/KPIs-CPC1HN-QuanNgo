"use client";

import { useDieuHuong } from "@/components/dieu-huong";
import { IconChartBar, IconStamp, IconTarget } from "@/components/icons";

// Cung pattern voi CustomersTabs: chuyen tab trong cung 1 trang /kpi, giu
// nguyen cac query param khac (thang, ss, nv) dang co. "duyet" chi hien voi
// SS/ASM (kiem tra o page.tsx truoc khi render component nay).
export default function KpiTabs({ hienThiDuyet }: { hienThiDuyet: boolean }) {
  const { thamSo, doi } = useDieuHuong();
  const current = thamSo.get("tab") ?? "";

  const TABS = [
    { value: "", label: "Tiến độ", icon: IconChartBar },
    { value: "xay-dung", label: "Xây dựng KPI tháng", icon: IconTarget },
    ...(hienThiDuyet ? [{ value: "duyet", label: "Phê duyệt", icon: IconStamp }] : []),
  ];

  function goTo(value: string) {
    doi((p) => {
      if (value) p.set("tab", value);
      else p.delete("tab");
    });
  }

  return (
    <div className="thanh-tab mb-5">
      {TABS.map((tab) => {
        const active = current === tab.value;
        const Icon = tab.icon;
        return (
          <button
            key={tab.value || "tien-do"}
            onClick={() => goTo(tab.value)}
            aria-current={active ? "page" : undefined}
            className={`tab cursor-pointer ${active ? "dang-chon" : ""}`}
          >
            <Icon className="h-[18px] w-[18px]" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
