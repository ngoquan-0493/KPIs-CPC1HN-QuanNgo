"use client";

import { useDieuHuong } from "@/components/dieu-huong";

export default function PeriodPicker({ nam, thang }: { nam: number; thang: number }) {
  const { giaTri, doi } = useDieuHuong();
  const chonNam = giaTri("nam", String(nam));
  const chonThang = giaTri("thang", String(thang));

  function update(nextNam: string, nextThang: string) {
    doi((p) => {
      p.set("nam", nextNam);
      p.set("thang", nextThang);
    });
  }

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const selectClass =
    "cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className="flex items-center gap-2">
      <select
        value={chonThang}
        onChange={(e) => update(chonNam, e.target.value)}
        className={selectClass}
      >
        {months.map((m) => (
          <option key={m} value={m}>
            Tháng {m}
          </option>
        ))}
      </select>
      <select
        value={chonNam}
        onChange={(e) => update(e.target.value, chonThang)}
        className={selectClass}
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}
