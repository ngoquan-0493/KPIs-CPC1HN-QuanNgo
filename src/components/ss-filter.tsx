"use client";

import { useDieuHuong } from "@/components/dieu-huong";

// Bo loc dung chung cho 3 trang (Doanh so, KPI, De xuat & Danh gia AI): giu
// nguyen moi query param khac (thang, nam, ss...) khi doi bo loc SS, tranh
// tinh trang doi 1 bo loc lam mat bo loc con lai (bug da co o MonthSelector/
// PeriodPicker cu, sua luon o day).
export default function SsFilter({ ssList }: { ssList: string[] }) {
  const { thamSo, doi } = useDieuHuong();

  function update(value: string) {
    doi((p) => {
      if (value) p.set("ss", value);
      else p.delete("ss");
    });
  }

  return (
    <select
      value={thamSo.get("ss") ?? ""}
      onChange={(e) => update(e.target.value)}
      className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
    >
      <option value="">Tất cả nhóm SS</option>
      {ssList.map((ss) => (
        <option key={ss} value={ss}>
          Nhóm {ss}
        </option>
      ))}
    </select>
  );
}
