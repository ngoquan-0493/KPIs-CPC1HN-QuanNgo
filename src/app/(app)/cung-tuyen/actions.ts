"use server";

import { createClient } from "@/lib/supabase/server";

// Moi ham TRA VE { error } thay vi throw. Quyen that su duoc kiem tra trong cac ham Postgres ct_*.
type KetQua = { error?: string; so?: number; luot?: number };

async function goi(ham: string, thamSo: Record<string, unknown>): Promise<KetQua> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(ham, thamSo);
    if (error) return { error: error.message };
    return (data ?? { error: "Máy chủ không trả kết quả, hãy thử lại." }) as KetQua;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Có lỗi không xác định, vui lòng thử lại." };
  }
}

export async function xepThang(tuan: string, nv: string[]): Promise<KetQua> {
  let luot = 0;
  for (const m of nv) {
    const r = await goi("ct_xep", { p_thang: `${tuan.slice(0, 7)}-01`, p_nv: m });
    if (r.error && nv.length === 1) return r;
    luot += r.luot ?? 0;
  }
  return luot ? { luot } : { error: "Chưa xếp được tuyến nào. Kiểm tra vị trí khách của nhóm." };
}
export async function doiNgay(id: number, ngay: string | null) {
  return goi("ct_doi", { p_id: id, p_ngay: ngay });
}
export async function themKhach(tuan: string, nv: string, ngay: string | null, khach: string | null, ghiChu: string | null) {
  return goi("ct_them", { p_tuan: tuan, p_nv: nv, p_ngay: ngay, p_khach: khach, p_ghi_chu: ghiChu });
}
export async function boKhach(id: number) {
  return goi("ct_bo", { p_id: id });
}
export async function guiTuyen(tuan: string, nv: string) {
  return goi("ct_gui", { p_tuan: tuan, p_nv: nv });
}
export async function duyetTuyen(tuan: string, nv: string[]) {
  return goi("ct_duyet", { p_tuan: tuan, p_nv: nv });
}
export async function traTuyen(tuan: string, nv: string, lyDo: string) {
  return goi("ct_mo_lai", { p_tuan: tuan, p_nv: nv, p_ly_do: lyDo });
}
export async function suaQuyTac(ds: [number, number][]) {
  return goi("ct_quy_tac_sua", { p: ds });
}
