"use server";

import { createClient } from "@/lib/supabase/server";
import type { DongViec, LoaiViec } from "@/lib/ke-hoach-thang";

// Moi ham TRA VE { error } thay vi throw (Next.js production che noi dung loi bi throw).
// Quyen that su duoc kiem tra trong cac ham Postgres dv_*. Trang tu goi router.refresh() sau khi luu.

type KetQua = { error?: string };

async function goi<T extends KetQua>(ham: string, thamSo: Record<string, unknown>): Promise<T> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(ham, thamSo);
    if (error) return { error: error.message } as T;
    return (data ?? { error: "Máy chủ không trả kết quả, hãy thử lại." }) as T;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Có lỗi không xác định, vui lòng thử lại." } as T;
  }
}

export async function suaViec(id: number, cot: "giao" | "sl" | "ma_nv" | "chi_tieu", giaTri: string) {
  return goi<KetQua & { dong?: DongViec }>("dv_sua", { p_id: id, p_cot: cot, p_gt: giaTri });
}

export async function themViec(i: { thang: string; loai: LoaiViec; nv: string; khach: string | null; sp: string | null; sl: number | null; soKhach: number }) {
  return goi<KetQua & { id?: number }>("dv_them", { p_thang: i.thang, p_loai: i.loai, p_nv: i.nv, p_khach: i.khach, p_sp: i.sp, p_sl: i.sl, p_so_khach: i.soKhach });
}

export async function suaChiTieu(thang: string, nv: string, chiTieu: string, cot: "gia_tri" | "diem" | "nguong", giaTri: string) {
  return goi<KetQua>("dv_kpi_sua", { p_thang: thang, p_nv: nv, p_ct: chiTieu, p_cot: cot, p_gt: giaTri });
}

export async function guiDuyet(thang: string, nv: string) {
  return goi<KetQua & { so?: number }>("dv_gui", { p_thang: thang, p_nv: nv });
}

export async function traLai(thang: string, nv: string, lyDo: string) {
  return goi<KetQua & { so?: number }>("dv_tra_lai", { p_thang: thang, p_nv: nv, p_ly_do: lyDo });
}

export async function duyet(thang: string, nv: string) {
  return goi<KetQua & { so?: number; chi_tieu?: number }>("dv_duyet", { p_thang: thang, p_nv: nv });
}
