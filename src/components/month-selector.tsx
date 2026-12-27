"use client";

import { useDieuHuong } from "@/components/dieu-huong";

function formatMonth(iso: string) {
  const [year, month] = iso.split("-");
  return `Tháng ${Number(month)}/${year}`;
}

export default function MonthSelector({
  months,
  selected,
}: {
  months: string[];
  selected: string;
}) {
  const { giaTri, doi } = useDieuHuong();

  function update(value: string) {
    doi((p) => p.set("thang", value));
  }

  return (
    <select
      value={giaTri("thang", selected)}
      onChange={(e) => update(e.target.value)}
      className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
    >
      {months.map((m) => (
        <option key={m} value={m}>
          {formatMonth(m)}
        </option>
      ))}
    </select>
  );
}
