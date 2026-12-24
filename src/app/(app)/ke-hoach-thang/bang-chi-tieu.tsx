"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui";
import { so } from "@/lib/ke-hoach-2027";
import { chuanSo, trieuDong, type DongKpiThang } from "@/lib/ke-hoach-thang";
import { suaChiTieu } from "./actions";

const O = "rounded-lg border border-slate-200 bg-amber-50/60 px-2 py-1 text-right text-sm tabular-nums outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60";
type Cot = "gia_tri" | "diem" | "nguong";

/** O so: luu khi roi o hoac Enter, xoa trang thi quay ve so tinh san. */
function OSo({ nhan, bd, rong, dang, onLuu }: { nhan: string; bd: string; rong: string; dang: boolean; onLuu: (v: string) => void }) {
  const hien = bd === "" ? "" : so(Number(bd));
  const [v, setV] = useState(hien);
  return (
    <input
      aria-label={nhan}
      inputMode="decimal"
      value={v}
      disabled={dang}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== hien && chuanSo(v) !== bd && onLuu(chuanSo(v))}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setV(hien);
      }}
      className={`${O} ${rong}`}
    />
  );
}

const coGhi = (k: DongKpiThang) => (k.tt <= 2 ? (k.gia_tri ?? 0) > 0 : k.so_dong > 0);

export default function BangChiTieu({ thang, maNv, kpi, duocSua, onLuu }: { thang: string; maNv: string; kpi: DongKpiThang[]; duocSua: boolean; onLuu: () => void }) {
  const [loi, setLoi] = useState<string | null>(null);
  const [lan, setLan] = useState(0);
  const [dang, chay] = useTransition();
  const tong = kpi.filter(coGhi).reduce((s, k) => s + Number(k.diem), 0);

  function luu(k: DongKpiThang, cot: Cot, v: string) {
    setLoi(null);
    chay(async () => {
      const r = await suaChiTieu(thang, maNv, k.chi_tieu, cot, v);
      if (r.error) {
        setLoi(r.error);
        setLan((n) => n + 1); // dung lai o nhap ve so dang luu
      } else onLuu();
    });
  }

  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4">
        <h3 className="text-sm font-semibold text-slate-900">Chỉ tiêu KPIs sẽ ghi khi duyệt</h3>
        <p className="text-sm text-slate-600">
          Tổng điểm kế hoạch: <span className="font-semibold tabular-nums text-slate-900">{so(tong)}</span>
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="mt-2 w-full text-sm">
          <thead className="text-xs text-slate-500">
            <tr className="[&>th]:whitespace-nowrap [&>th]:px-4 [&>th]:py-2 [&>th]:text-right [&>th]:font-medium">
              <th className="!text-left">Chỉ tiêu</th>
              <th>Mục tiêu tháng</th>
              <th title="Đạt đủ số dòng này thì được 100% điểm của chỉ tiêu">Đạt đủ điểm khi xong</th>
              <th>Điểm</th>
            </tr>
          </thead>
          <tbody>
            {kpi.map((k) => {
              const co = coGhi(k);
              const kho = `${k.chi_tieu}|${k.gia_tri}|${k.nguong}|${k.diem}|${lan}`;
              const donVi = k.tt === 5 || k.tt === 6 ? "sản phẩm" : "dòng";
              return (
                <tr key={kho} className={`border-t border-slate-100 [&>td]:px-4 [&>td]:py-2 [&>td]:text-right [&>td]:tabular-nums ${co ? "text-slate-700" : "text-slate-400"} ${dang ? "opacity-60" : ""}`}>
                  <td className="min-w-52 !text-left">
                    {k.chi_tieu}
                    {!co && <p className="text-xs">{k.tt === 1 ? "Chưa có mục tiêu trong Kế hoạch 2027, nhập số để ghi" : "Chưa có việc nào, không ghi vào KPIs"}</p>}
                  </td>
                  <td className="whitespace-nowrap">
                    {k.tt <= 2 ? (
                      duocSua ? (
                        <>
                          <OSo nhan={`Mục tiêu ${k.chi_tieu}, đồng`} bd={k.gia_tri == null ? "" : String(k.gia_tri)} rong="w-36" dang={dang} onLuu={(v) => luu(k, "gia_tri", v)} />
                          <p className="mt-0.5 text-xs text-slate-400">{trieuDong(k.gia_tri)} triệu đồng{k.gia_tri_goc !== k.gia_tri ? `, tính sẵn ${trieuDong(k.gia_tri_goc)}` : ""}</p>
                        </>
                      ) : (
                        `${trieuDong(k.gia_tri)} triệu đồng`
                      )
                    ) : k.tt === 7 ? (
                      `${so(k.gia_tri ?? 0)} khách mới`
                    ) : (
                      `${so(k.so_dong)} ${donVi}`
                    )}
                  </td>
                  <td className="whitespace-nowrap">
                    {k.nguong == null ? (
                      "–"
                    ) : duocSua ? (
                      <>
                        <OSo nhan={`Ngưỡng ${k.chi_tieu}`} bd={String(k.nguong)} rong="w-16" dang={dang} onLuu={(v) => luu(k, "nguong", v)} /> / {so(k.so_dong)}
                      </>
                    ) : (
                      `${so(k.nguong)} / ${so(k.so_dong)}`
                    )}
                  </td>
                  <td>{duocSua ? <OSo nhan={`Điểm ${k.chi_tieu}`} bd={String(k.diem)} rong="w-20" dang={dang} onLuu={(v) => luu(k, "diem", v)} /> : so(k.diem)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="px-4 pb-4 pt-2 text-xs text-slate-500">
        {loi && <span className="mb-1 block text-sm text-red-600">{loi}</span>}
        Điểm lấy theo tháng gần nhất của từng người. Ngưỡng tính sẵn bằng một nửa số dòng.
        {duocSua && " Xoá trống một ô thì về số tính sẵn."}
      </p>
    </Card>
  );
}
