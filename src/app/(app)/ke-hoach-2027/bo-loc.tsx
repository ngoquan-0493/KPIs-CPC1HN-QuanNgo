"use client";

import { useDieuHuong } from "@/components/dieu-huong";
import { KENH, TRANG_THAI, XU_HUONG, type Nv } from "@/lib/ke-hoach-2027";
import OTimKiem from "./o-tim-kiem";

const SELECT =
  "cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

function TheLoc({ nhan, ten, onBo }: { nhan: string; ten: string; onBo: () => void }) {
  return (
    <span className="flex max-w-80 items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 py-1.5 pl-3 pr-1.5 text-sm text-blue-900">
      <span className="truncate" title={ten}>
        {nhan}: {ten}
      </span>
      <button type="button" onClick={onBo} aria-label={`Bỏ lọc ${nhan.toLowerCase()} ${ten}`} className="shrink-0 cursor-pointer rounded-md px-1.5 text-blue-700 hover:bg-blue-100">
        ×
      </button>
    </span>
  );
}

// Thanh loc dung chung cho cac tab. Moi bo loc la 1 query param, doi bo loc thi ve trang 1.
export default function BoLoc({ nv, laAsm, chiTiet, coSo, dsTinh, tenSp, tenKhach }: { nv: Nv[]; laAsm: boolean; chiTiet: boolean; coSo: boolean; dsTinh: string[]; tenSp: string | null; tenKhach: string | null }) {
  const { thamSo: sp, doi: doiThamSo } = useDieuHuong();
  const ss = sp.get("ss") ?? "";
  const dsSs = [...new Map(nv.map((n) => [n.ma_ss, n.ten_ss])).entries()];
  const dsNv = ss ? nv.filter((n) => n.ma_ss === ss) : nv;

  function doi(thay: Record<string, string>) {
    doiThamSo((p) => {
      for (const [k, v] of Object.entries(thay)) {
        if (v) p.set(k, v);
        else p.delete(k);
      }
      p.delete("trang");
    });
  }

  const chon = (khoa: string, nhan: string, ds: [string, string][]) => (
    <select aria-label={nhan} value={sp.get(khoa) ?? ""} onChange={(e) => doi({ [khoa]: e.target.value })} className={SELECT}>
      <option value="">{nhan}</option>
      {ds.map(([v, t]) => (
        <option key={v} value={v}>
          {t}
        </option>
      ))}
    </select>
  );
  const dangLoc = ["ss", "nv", "nhom", "kenh", "loai", "tt", "tay", "q", "khach", "sp", "tinh"].some((k) => sp.get(k));

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <OTimKiem bd={sp.get("q") ?? ""} onTim={(q) => doi({ q, khach: "", sp: "", tu: "" })} onChon={(loai, ma) => doi({ q: "", khach: "", sp: "", tu: "", [loai]: ma, ...(loai === "sp" && !chiTiet ? { tab: "tong-quan" } : {}) })} />
      {sp.get("sp") && <TheLoc nhan="Sản phẩm" ten={tenSp ?? sp.get("sp")!} onBo={() => doi({ sp: "", tu: "" })} />}
      {sp.get("khach") && <TheLoc nhan="Khách" ten={tenKhach ?? sp.get("khach")!} onBo={() => doi({ khach: "", tu: "" })} />}
      {laAsm && (
        <select aria-label="Nhóm SS" value={ss} onChange={(e) => doi({ ss: e.target.value, nv: "" })} className={SELECT}>
          <option value="">Tất cả nhóm SS</option>
          {dsSs.map(([ma, ten]) => (
            <option key={ma} value={ma}>
              Nhóm {ten}
            </option>
          ))}
        </select>
      )}
      {nv.length > 1 && chon("nv", "Tất cả nhân viên", dsNv.map((n) => [n.ma, n.ten]))}
      {chon("tinh", "Tất cả tỉnh", [...dsTinh.map((t): [string, string] => [t, t]), ["?", "Chưa rõ tỉnh"]])}
      {chon("nhom", "Nhóm sản phẩm", [["A", "Nhóm A"], ["B", "Nhóm B"], ["C", "Nhóm C"]])}
      {chon("kenh", "Tất cả kênh", KENH.map((k) => [k, k]))}
      {chon("loai", "Xu hướng", XU_HUONG.map((k) => [k, k]))}
      {coSo && chon("tt", "Trạng thái quý", TRANG_THAI.map((k) => [k, k]))}
      {chiTiet && chon("tay", "Mọi cách đặt", [["1", "Đã nhập tay"]])}
      {chiTiet &&
        chon("sap", "Xếp: theo khách, doanh thu 2026 lớn trước", [
          ["md", "Xếp: dòng mục tiêu lớn nhất"],
          ["tang", "Xếp: tăng nhiều nhất"],
          ["giam", "Xếp: giảm nhiều nhất"],
          ["dt26", "Xếp: doanh thu 2026"],
          ["khach", "Xếp: tên khách"],
          ["moi", "Xếp: mới sửa"],
        ])}
      {dangLoc && (
        <button
          type="button"
          onClick={() => doi({ ss: "", nv: "", nhom: "", kenh: "", loai: "", tt: "", tay: "", q: "", khach: "", sp: "", tinh: "", tu: "" })}
          className="cursor-pointer rounded-xl px-2.5 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
        >
          Bỏ lọc
        </button>
      )}
    </div>
  );
}
