"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { trieuDong } from "@/lib/ke-hoach-thang";
import { suaQuyTac } from "./actions";

const O = "w-20 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-right text-sm tabular-nums outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

/** So lan ghe moi khach trong thang theo chi tieu thang cua khach. ASM sua, ap dung tu lan xep tuyen sau. */
export default function QuyTac({ ds, laAsm }: { ds: [number, number][]; laAsm: boolean }) {
  const router = useRouter();
  const [mo, setMo] = useState(false);
  const [v, setV] = useState(() => ds.map(([t, n]) => ({ t: String(Number(t) / 1e6).replace(".", ","), n: String(n) })));
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [dang, chay] = useTransition();
  const cau = ds.map(([t, n], i) => (Number(t) > 0 ? `từ ${trieuDong(t)} triệu ghé ${n} lần` : i ? `còn lại ${n} lần` : `mọi khách ghé ${n} lần`)).join(", ");

  function luu() {
    const moi = v.map((x, i) => [i === v.length - 1 ? 0 : Math.round(Number(x.t.trim().replace(",", ".")) * 1e6), Number(x.n)] as [number, number]);
    if (moi.some(([t, n], i) => !Number.isFinite(t) || (i < v.length - 1 && t <= 0) || !Number.isInteger(n) || n < 1 || n > 5)) return setBao({ loi: true, t: "Mốc doanh thu phải lớn hơn 0, số lần ghé từ 1 đến 5." });
    setBao(null);
    chay(async () => {
      const r = await suaQuyTac(moi);
      if (r.error) return setBao({ loi: true, t: r.error });
      setBao({ loi: false, t: "Đã lưu. Bấm Xếp lại tự động để áp dụng cho các tuần còn nháp." });
      setMo(false);
      router.refresh();
    });
  }

  return (
    <div className="mb-4 text-sm text-slate-600">
      <p>
        Số lần ghé trong tháng theo chỉ tiêu của khách: {cau}.{" "}
        {laAsm && !mo && (
          <button type="button" onClick={() => setMo(true)} className="cursor-pointer font-medium text-blue-700 hover:underline">
            Sửa
          </button>
        )}
      </p>
      {mo && (
        <div className="mt-2 inline-block rounded-xl border border-slate-200 bg-white p-4">
          <ul className="space-y-2">
            {v.map((x, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2">
                {i < v.length - 1 ? (
                  <>
                    Từ <input aria-label={`Mốc ${i + 1}, triệu đồng`} inputMode="decimal" value={x.t} onChange={(e) => setV(v.map((y, j) => (j === i ? { ...y, t: e.target.value } : y)))} className={O} /> triệu:
                  </>
                ) : (
                  "Còn lại:"
                )}
                <input aria-label={`Số lần ghé ${i + 1}`} inputMode="numeric" value={x.n} onChange={(e) => setV(v.map((y, j) => (j === i ? { ...y, n: e.target.value } : y)))} className={O} /> lần một tháng
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={dang} onClick={luu} className="cursor-pointer rounded-xl bg-blue-700 px-3.5 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50">
              {dang ? "Đang lưu" : "Lưu"}
            </button>
            <button type="button" onClick={() => setMo(false)} className="cursor-pointer rounded-xl px-3.5 py-2 font-medium text-slate-500">
              Đóng
            </button>
          </div>
        </div>
      )}
      {bao && (
        <p role="status" className={`mt-1 ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>
          {bao.t}
        </p>
      )}
    </div>
  );
}
