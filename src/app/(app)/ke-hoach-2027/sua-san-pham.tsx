"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { so } from "@/lib/ke-hoach-2027";
import { luuSanPham } from "./actions";

// Sua gia + nhom san pham ngay trong bang (chi ASM).
export default function SuaSanPham({ ma, ten, nhom, gia }: { ma: string; ten: string; nhom: string; gia: number | null }) {
  const router = useRouter();
  const [mo, setMo] = useState(false);
  const [g, setG] = useState(gia == null ? "" : String(gia));
  const [n, setN] = useState(nhom);
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, chay] = useTransition();
  if (!mo)
    return (
      <button type="button" onClick={() => setMo(true)} className={`cursor-pointer rounded-lg px-2 py-0.5 hover:bg-blue-50 ${gia ? "" : "font-medium text-amber-700"}`} title="Sửa giá và nhóm">
        {gia ? so(gia) : "Nhập giá"}
      </button>
    );
  const o = "rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm outline-none focus:border-blue-500";
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <span className="flex gap-1">
        <input autoFocus aria-label={`Giá chưa VAT của ${ten}`} inputMode="decimal" value={g} onChange={(e) => setG(e.target.value)} className={`${o} w-24 text-right`} />
        <select aria-label={`Nhóm của ${ten}`} value={n} onChange={(e) => setN(e.target.value)} className={o}>
          <option>A</option>
          <option>B</option>
          <option>C</option>
        </select>
        <button
          type="button"
          disabled={dang}
          onClick={() => {
            const t = g.trim();
            const v = t === "" ? null : Number(/^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t.replace(",", "."));
            if (v != null && !Number.isFinite(v)) return setLoi("Giá phải là số");
            chay(async () => {
              const r = await luuSanPham({ ma, ten, nhom: n, gia: v });
              if (r.error) return setLoi(r.error);
              setLoi(null);
              setMo(false);
              router.refresh();
            });
          }}
          className="cursor-pointer rounded-lg bg-blue-700 px-2 text-xs font-medium text-white disabled:opacity-50"
        >
          Lưu
        </button>
        <button type="button" onClick={() => setMo(false)} className="cursor-pointer px-1 text-xs text-slate-500">
          Huỷ
        </button>
      </span>
      {loi && <span className="text-xs text-red-600">{loi}</span>}
    </span>
  );
}
