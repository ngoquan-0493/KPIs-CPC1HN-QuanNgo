"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Tra cuu tung mat hang cua 1 hop dong thau, tai khi bam.
type Dong = {
  chi_tiet_id: number;
  ma_hang: string;
  ten_mat_hang: string | null;
  gia_ban_ke_hoach: number;
  so_luong_ke_hoach: number;
  so_luong_thuc_hien: number;
  so_luong_con_lai: number;
  gia_tri_con_lai: number;
};
const so = (n: number) => Number(n ?? 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 });

export default function ThauMatHang({ hopDongId, soHd, tenKhach, nhan }: { hopDongId: number; soHd: string; tenKhach: string; nhan: string }) {
  const hop = useRef<HTMLDialogElement>(null);
  const [ds, setDs] = useState<Dong[] | null>(null);
  const [loi, setLoi] = useState<string | null>(null);

  async function mo() {
    hop.current?.showModal();
    if (ds) return;
    setLoi(null);
    const { data, error } = await createClient()
      .from("v_thau_chi_tiet")
      .select("chi_tiet_id,ma_hang,ten_mat_hang,gia_ban_ke_hoach,so_luong_ke_hoach,so_luong_thuc_hien,so_luong_con_lai,gia_tri_con_lai")
      .eq("hop_dong_id", hopDongId)
      .order("gia_tri_con_lai", { ascending: false });
    if (error) setLoi(error.message);
    else setDs((data as Dong[]) ?? []);
  }

  return (
    <>
      <button type="button" onClick={() => void mo()} className="cursor-pointer text-left font-medium text-blue-700 hover:underline">
        {nhan}
      </button>
      <dialog
        ref={hop}
        onClick={(e) => e.target === hop.current && hop.current?.close()}
        className="m-auto w-[min(920px,94vw)] rounded-2xl p-0 text-left shadow-xl backdrop:bg-slate-900/40"
      >
        <div className="p-5">
          <div className="mb-3 flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-slate-900">{tenKhach}</p>
              <p className="text-xs text-slate-500">{soHd}</p>
            </div>
            <button type="button" onClick={() => hop.current?.close()} className="cursor-pointer rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100">
              Đóng
            </button>
          </div>
          {loi ? (
            <p className="text-sm text-red-700">{loi}</p>
          ) : !ds ? (
            <p className="text-sm text-slate-500">Đang tải…</p>
          ) : (
            <div className="max-h-[65vh] overflow-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <th className="px-2 py-2">Mặt hàng</th>
                    <th className="px-2 py-2 text-right">Giá</th>
                    <th className="px-2 py-2 text-right">SL trúng</th>
                    <th className="px-2 py-2 text-right">Đã giao</th>
                    <th className="px-2 py-2 text-right">Còn lại</th>
                    <th className="px-2 py-2 text-right">Giá trị còn (đ)</th>
                  </tr>
                </thead>
                <tbody>
                  {ds.map((d) => (
                    <tr key={d.chi_tiet_id} className="border-b border-slate-100 last:border-0">
                      <td className="px-2 py-2">
                        <span className="text-slate-800">{d.ten_mat_hang}</span> <span className="text-xs text-slate-400">{d.ma_hang}</span>
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums">{so(d.gia_ban_ke_hoach)}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{so(d.so_luong_ke_hoach)}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{so(d.so_luong_thuc_hien)}</td>
                      <td className="px-2 py-2 text-right font-semibold tabular-nums text-slate-900">{so(d.so_luong_con_lai)}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{so(d.gia_tri_con_lai)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
