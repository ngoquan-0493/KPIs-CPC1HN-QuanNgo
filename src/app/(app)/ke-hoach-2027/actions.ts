"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { DongKh, GoiY, KetQuaTim } from "@/lib/ke-hoach-2027";

// Moi ham TRA VE { error } thay vi throw (Next.js production che noi dung loi bi throw).
// Quyen that su duoc kiem tra trong cac ham Postgres kh27_*: ASM sua tat ca, SS sua nhom minh, NVKD chi xem.

type KetQua = { error?: string };

async function goi<T extends KetQua>(ham: string, thamSo: Record<string, unknown>, lamMoi = true): Promise<T> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(ham, thamSo);
    if (error) return { error: error.message } as T;
    const kq = (data ?? {}) as T;
    if (!kq.error && lamMoi) {
      try {
        revalidatePath("/ke-hoach-2027");
      } catch (e) {
        console.error("revalidatePath /ke-hoach-2027 failed", e);
      }
    }
    return kq;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Có lỗi không xác định, vui lòng thử lại." } as T;
  }
}

export async function suaDong(id: number, cot: "sl_tay" | "quy_mo" | "ma_nv" | "kenh", giaTri: string) {
  return goi<KetQua & { dong?: DongKh }>("kh27_sua", { p_id: id, p_cot: cot, p_gt: giaTri }, false);
}

export async function themDong(i: { khach: string; sp: string; kenh: string; nv: string; sl: number; quy: number | null }) {
  return goi<KetQua & { id?: number }>("kh27_them", { p_khach: i.khach, p_sp: i.sp, p_kenh: i.kenh, p_nv: i.nv, p_sl: i.sl, p_quy: i.quy });
}

export async function boDong(id: number) {
  return goi<KetQua>("kh27_bo_dong", { p_id: id });
}

export async function themKhach(i: { ma: string; ten: string; tinh: string; kenh: string }) {
  return goi<KetQua & { ma?: string }>("kh27_luu_khach", { p_ma: i.ma, p_ten: i.ten, p_tinh: i.tinh, p_kenh: i.kenh });
}

export async function luuSanPham(i: { ma: string; ten: string; nhom: string; gia: number | null }) {
  return goi<KetQua>("kh27_luu_sp", { p_ma: i.ma, p_ten: i.ten, p_nhom: i.nhom, p_gia: i.gia });
}

export async function suaThietLap(khoa: string, giaTri: string) {
  return goi<KetQua>("kh27_sua_tl", { p_khoa: khoa, p_gt: giaTri });
}

export async function khoiPhucDong(id: number) {
  return goi<KetQua>("kh27_khoi_phuc", { p_id: id });
}

export async function hoanTac(nhatKy: number) {
  return goi<KetQua>("kh27_hoan_tac", { p_nk: nhatKy });
}

export async function dongYXoa() {
  return goi<KetQua>("kh27_dong_y_xoa", {});
}

/** Goi y khach hang + san pham cho o tim kiem o thanh loc. null = loi, thanh loc bo qua goi y. */
export async function goiY(q: string): Promise<GoiY | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.rpc("kh27_goi_y", { p_q: q });
    return (data ?? null) as GoiY | null;
  } catch {
    return null;
  }
}

export async function tim(loai: "khach" | "sp", q: string): Promise<KetQuaTim[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.rpc("kh27_tim", { p_loai: loai, p_q: q });
    return (data ?? []) as KetQuaTim[];
  } catch {
    return [];
  }
}
