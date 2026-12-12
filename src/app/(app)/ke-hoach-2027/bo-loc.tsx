"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { KENH, TRANG_THAI, XU_HUONG, type Nv } from "@/lib/ke-hoach-2027";

const SELECT =
  "cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

// Thanh loc dung chung cho cac tab. Moi bo loc la 1 query param, doi bo loc thi ve trang 1.
export default function BoLoc({ nv, laAsm, chiTiet, coSo }: { nv: Nv[]; laAsm: boolean; chiTiet: boolean; coSo: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const ss = sp.get("ss") ?? "";
  const dsSs = [...new Map(nv.map((n) => [n.ma_ss, n.ten_ss])).entries()];
  const dsNv = ss ? nv.filter((n) => n.ma_ss === ss) : nv;

  function doi(thay: Record<string, string>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(thay)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    p.delete("trang");
    router.push(`${pathname}?${p.toString()}`);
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
  const dangLoc = ["ss", "nv", "nhom", "kenh", "loai", "tt", "tay", "q", "khach", "sp"].some((k) => sp.get(k));

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          doi({ q: q.trim() });
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm mã hoặc tên khách, sản phẩm"
          aria-label="Tìm khách hàng hoặc sản phẩm"
          className="w-64 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </form>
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
      {chon("nhom", "Nhóm sản phẩm", [["A", "Nhóm A"], ["B", "Nhóm B"], ["C", "Nhóm C"]])}
      {chon("kenh", "Tất cả kênh", KENH.map((k) => [k, k]))}
      {chon("loai", "Xu hướng", XU_HUONG.map((k) => [k, k]))}
      {coSo && chon("tt", "Trạng thái quý", TRANG_THAI.map((k) => [k, k]))}
      {chiTiet && chon("tay", "Mọi cách đặt", [["1", "Đã nhập tay"]])}
      {chiTiet &&
        chon("sap", "Xếp: theo khách, doanh thu lớn trước", [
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
          onClick={() => {
            setQ("");
            doi({ ss: "", nv: "", nhom: "", kenh: "", loai: "", tt: "", tay: "", q: "", khach: "", sp: "" });
          }}
          className="cursor-pointer rounded-xl px-2.5 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
        >
          Bỏ lọc
        </button>
      )}
    </div>
  );
}
