"use client";

import { useState, useTransition } from "react";
import { Badge, Card } from "@/components/ui";
import { so } from "@/lib/ke-hoach-2027";
import { chuanSo, dangGiao, tenViec, toneViec, trieuDong, type DongViec, type NvThang } from "@/lib/ke-hoach-thang";
import { suaViec } from "./actions";

const O = "rounded-lg border border-slate-200 bg-amber-50/60 px-2 py-1 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60";

function Dong({ r, dsNv, duocSua, onLuu }: { r: DongViec; dsNv: NvThang[]; duocSua: boolean; onLuu: () => void }) {
  const [sl, setSl] = useState(String(r.sl));
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, chay] = useTransition();
  const giao = dangGiao(r);
  const chuaCoKhach = r.ma_khach.startsWith("?");

  function luu(cot: "giao" | "sl" | "ma_nv" | "chi_tieu", v: string) {
    setLoi(null);
    chay(async () => {
      const kq = await suaViec(r.id, cot, v);
      if (kq.error) {
        setLoi(kq.error);
        setSl(String(r.sl));
      } else onLuu();
    });
  }

  return (
    <tr className={`border-t border-slate-100 align-top text-slate-700 ${dang ? "opacity-50" : ""} [&>td]:px-2.5 [&>td]:py-2`}>
      <td className="min-w-44">
        <p className={chuaCoKhach ? "text-slate-500" : "font-medium text-slate-900"}>{r.ten_khach ?? r.ma_khach}</p>
        <p className="text-xs text-slate-400">{chuaCoKhach ? `${so(r.so_khach)} khách` : `${r.ma_khach}${r.tinh ? `, ${r.tinh}` : ""}`}</p>
      </td>
      <td className="min-w-44">
        {r.ten_sp ?? "–"}
        {r.nhom_sp && <p className="text-xs text-slate-400">Nhóm {r.nhom_sp}</p>}
      </td>
      <td className="min-w-40">
        <Badge tone={toneViec(r)}>{tenViec(r)}</Badge>
        <p className="mt-1 text-xs text-slate-500">{r.can_cu}</p>
      </td>
      <td className="whitespace-nowrap text-right tabular-nums">
        {r.loai === "khach_moi" ? (
          "–"
        ) : duocSua && giao ? (
          <input
            aria-label="Số lượng tối thiểu"
            inputMode="decimal"
            value={sl}
            disabled={dang}
            onChange={(e) => setSl(e.target.value)}
            onBlur={() => chuanSo(sl) !== String(r.sl) && luu("sl", chuanSo(sl))}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") setSl(String(r.sl));
            }}
            className={`${O} w-20 text-right tabular-nums`}
          />
        ) : (
          so(r.sl)
        )}
        {r.loai === "lap_don" && r.sl_thuong != null && <p className="mt-0.5 text-xs text-slate-400">thường mua {so(r.sl_thuong)}</p>}
      </td>
      <td className="text-right font-medium tabular-nums text-slate-900">{r.dt ? trieuDong(r.dt) : r.loai === "khach_moi" ? "–" : <span className="whitespace-nowrap text-xs font-normal text-amber-700">Chưa có giá</span>}</td>
      <td>
        {duocSua && giao && (r.loai === "lap_don" || r.loai === "mua_lan_2") ? (
          <select aria-label="Tính vào chỉ tiêu" value={r.chi_tieu ?? ""} disabled={dang} onChange={(e) => luu("chi_tieu", e.target.value)} className={`${O} w-32 cursor-pointer`}>
            <option value="Duy trì SPTT">Duy trì SPTT</option>
            <option value="Duy trì">Duy trì</option>
            <option value="Doanh số kê đơn - phòng mạch">Chỉ doanh số</option>
          </select>
        ) : (
          <span className="text-xs text-slate-500">{r.chi_tieu?.startsWith("Doanh số kê đơn") ? "Chỉ doanh số" : r.chi_tieu}</span>
        )}
      </td>
      {duocSua && (
        <td>
          {giao && !chuaCoKhach ? (
            <select aria-label="Nhân viên phụ trách" value={r.ma_nv} disabled={dang} onChange={(e) => luu("ma_nv", e.target.value)} className={`${O} w-32 cursor-pointer`}>
              {dsNv.map((n) => (
                <option key={n.ma} value={n.ma}>
                  {n.ten}
                </option>
              ))}
            </select>
          ) : null}
          {r.nguoi_sua && <p className="mt-0.5 text-xs text-slate-400">{r.nguoi_sua} sửa</p>}
        </td>
      )}
      {duocSua && (
        <td className="text-right">
          <button
            type="button"
            disabled={dang}
            onClick={() => luu("giao", giao ? "0" : "1")}
            className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium ${giao ? "text-slate-500 hover:bg-slate-100 hover:text-red-600" : "bg-blue-700 text-white hover:bg-blue-800"}`}
          >
            {giao ? "Bỏ" : "Giao"}
          </button>
          {loi && <p className="mt-1 min-w-40 text-left text-xs text-red-600">{loi}</p>}
        </td>
      )}
    </tr>
  );
}

export default function BangViec({ ds, dsNv, duocSua, onLuu }: { ds: DongViec[]; dsNv: NvThang[]; duocSua: boolean; onLuu: () => void }) {
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="max-h-[72vh] overflow-auto">
        <table className="co-dinh w-full text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-500">
            <tr className="[&>th]:whitespace-nowrap [&>th]:px-2.5 [&>th]:py-2.5 [&>th]:text-left [&>th]:font-medium">
              <th>Khách hàng</th>
              <th>Sản phẩm</th>
              <th>Việc</th>
              <th className="!text-right">SL tối thiểu</th>
              <th className="!text-right">Doanh thu (triệu)</th>
              <th>Tính vào</th>
              {duocSua && <th>Người phụ trách</th>}
              {duocSua && <th />}
            </tr>
          </thead>
          <tbody>
            {ds.map((r) => (
              <Dong key={`${r.id}|${r.sl}|${r.ma_nv}|${r.chi_tieu}|${r.trang_thai}`} r={r} dsNv={dsNv} duocSua={duocSua} onLuu={onLuu} />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
