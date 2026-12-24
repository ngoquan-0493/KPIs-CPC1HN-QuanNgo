"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui";
import type { KetQuaTim } from "@/lib/ke-hoach-2027";
import { chuanSo, LOAI_VIEC, type LoaiViec, type NvThang } from "@/lib/ke-hoach-thang";
import { OTim } from "../ke-hoach-2027/them-dong";
import { themViec } from "./actions";

const O = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
const NHAN = "mb-1 block text-xs font-medium text-slate-500";

// Quan ly them viec ngoai danh sach may sinh. Mo moi co the chua chon khach: khi do nhap so khach can mo.
export default function ThemViec({ thang, nv, onLuu }: { thang: string; nv: NvThang; onLuu: () => void }) {
  const [mo, setMo] = useState(false);
  const [loai, setLoai] = useState<LoaiViec>("mo_moi");
  const [khach, setKhach] = useState<KetQuaTim | null>(null);
  const [sp, setSp] = useState<KetQuaTim | null>(null);
  const [sl, setSl] = useState("");
  const [soKhach, setSoKhach] = useState("1");
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [dang, chay] = useTransition();
  const khachMoi = loai === "khach_moi";
  const theoSoKhach = khachMoi || (loai === "mo_moi" && !khach);

  function luu() {
    const n = Number(chuanSo(sl));
    const k = Number(soKhach);
    if (!khachMoi && !sp) return setBao({ loi: true, t: "Chọn sản phẩm" });
    if (!khachMoi && loai !== "mo_moi" && !khach) return setBao({ loi: true, t: "Chọn khách hàng" });
    if (!khachMoi && (!Number.isFinite(n) || n <= 0)) return setBao({ loi: true, t: "Nhập số lượng tối thiểu" });
    if (theoSoKhach && (!Number.isInteger(k) || k < 1)) return setBao({ loi: true, t: "Nhập số khách cần mở" });
    setBao(null);
    chay(async () => {
      const r = await themViec({ thang, loai, nv: nv.ma, khach: khachMoi ? null : (khach?.ma ?? null), sp: khachMoi ? null : (sp?.ma ?? null), sl: khachMoi ? null : n, soKhach: theoSoKhach ? k : 1 });
      if (r.error) return setBao({ loi: true, t: r.error });
      setBao({ loi: false, t: khachMoi ? `Đã đặt ${k} khách mới cho ${nv.ten}.` : `Đã thêm ${sp?.ten} cho ${khach ? khach.ten : `${k} khách`}.` });
      setSp(null);
      setSl("");
      onLuu();
    });
  }

  if (!mo)
    return (
      <button type="button" onClick={() => setMo(true)} className="mb-3 cursor-pointer rounded-xl bg-blue-700 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-blue-800">
        Thêm việc
      </button>
    );
  return (
    <Card className="mb-4 w-full">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">Thêm việc cho {nv.ten}</h3>
        <button type="button" onClick={() => setMo(false)} className="cursor-pointer text-sm text-slate-500 hover:text-slate-900">
          Đóng
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-6">
        <div className="md:col-span-2">
          <label className={NHAN} htmlFor="loai-viec">
            Loại việc
          </label>
          <select id="loai-viec" className={O} value={loai} onChange={(e) => setLoai(e.target.value as LoaiViec)}>
            {LOAI_VIEC.map((l) => (
              <option key={l.ma} value={l.ma}>
                {l.ten}
              </option>
            ))}
          </select>
        </div>
        {!khachMoi && (
          <>
            <div className="md:col-span-4">
              <OTim loai="sp" nhan="Sản phẩm" chon={sp} onChon={setSp} />
            </div>
            <div className="md:col-span-3">
              <OTim loai="khach" nhan={loai === "mo_moi" ? "Khách hàng (chưa rõ thì để trống)" : "Khách hàng"} chon={khach} onChon={setKhach} />
            </div>
            <div>
              <label className={NHAN} htmlFor="sl-viec">
                SL tối thiểu mỗi khách
              </label>
              <input id="sl-viec" className={O} inputMode="decimal" value={sl} onChange={(e) => setSl(e.target.value)} />
            </div>
          </>
        )}
        {theoSoKhach && (
          <div>
            <label className={NHAN} htmlFor="so-khach">
              Số khách cần mở
            </label>
            <input id="so-khach" className={O} inputMode="numeric" value={soKhach} onChange={(e) => setSoKhach(e.target.value)} />
          </div>
        )}
        <div className="flex items-end">
          <button type="button" disabled={dang} onClick={luu} className="w-full cursor-pointer rounded-xl bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50">
            {dang ? "Đang lưu" : "Thêm"}
          </button>
        </div>
      </div>
      {bao && (
        <p role="status" className={`mt-3 text-sm ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>
          {bao.t}
        </p>
      )}
    </Card>
  );
}
