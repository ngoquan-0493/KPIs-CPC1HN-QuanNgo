// Ke hoach thang (dong viec thang): kieu du lieu dung chung cho trang /ke-hoach-thang.
// Nguon: bang dong_viec_thang va cac RPC dv_* tren Supabase. Quyen xem/sua kiem tra trong Postgres:
// NVKD chi xem viec cua minh, SS sua nhom minh, ASM sua tat ca va duyet. Khi ASM duyet, dv_duyet ghi sang
// "Chi tieu KPIs" voi id bat dau bang "dv_<YYYYMM>_<ma_nv>_", duyet lai chi thay dung cac dong do.

export type NvThang = {
  ma: string;
  ten: string;
  vi_tri: string;
  ma_ss: string;
  ten_ss: string | null;
  ke_hoach: number;
  giao: number;
  khach: number;
  chua_giao: number;
  nhap: number;
  cho: number;
  duyet: number;
  dt: number;
  dk: number;
  den_han: number;
  tre: number;
  lan2: number;
  thau: number;
  mo_moi: number;
};

export type TongQuanThang = { vi_tri: string | null; thang: string[] | null; nv: NvThang[] };

export type LoaiViec = "lap_don" | "mua_lan_2" | "mo_moi" | "khach_moi" | "goi_thau";

export type DongViec = {
  id: number;
  loai: LoaiViec;
  tinh_trang: string | null;
  ma_nv: string;
  ma_khach: string;
  ten_khach: string | null;
  tinh: string | null;
  ma_sp: string;
  ten_sp: string | null;
  nhom_sp: string | null;
  chi_tieu: string | null;
  sl: number;
  sl_thuong: number | null;
  gia: number | null;
  dt: number | null;
  can_cu: string | null;
  nguon_nv: string | null;
  trang_thai: "goi_y" | "nhap" | "cho_duyet" | "da_duyet" | "bo";
  nguon_dong: "he_thong" | "quan_ly";
  nguoi_sua: string | null;
  so_khach: number;
};

export type DongKpiThang = {
  tt: number;
  chi_tieu: string;
  so_dong: number;
  gia_tri: number | null;
  gia_tri_goc: number | null;
  diem: number;
  diem_goc: number;
  nguong: number | null;
  nguong_goc: number | null;
  da_sua: boolean;
};

export const LOAI_VIEC: { ma: LoaiViec; ten: string }[] = [
  { ma: "lap_don", ten: "Lặp đơn" },
  { ma: "mua_lan_2", ten: "Mua lần 2" },
  { ma: "mo_moi", ten: "Mở mới sản phẩm" },
  { ma: "khach_moi", ten: "Mở khách mới" },
  { ma: "goi_thau", ten: "Gọi hàng thầu" },
];

export function tenViec(d: Pick<DongViec, "loai" | "tinh_trang">): string {
  if (d.loai === "lap_don" && d.tinh_trang) return d.tinh_trang;
  return LOAI_VIEC.find((l) => l.ma === d.loai)?.ten ?? d.loai;
}

export function toneViec(d: Pick<DongViec, "loai" | "tinh_trang">): "neutral" | "success" | "warning" | "danger" | "info" | "brand" {
  if (d.tinh_trang === "Trễ nhịp" || d.tinh_trang === "Sắp hết hạn") return "warning";
  if (d.loai === "lap_don") return "success";
  if (d.loai === "goi_thau") return "info";
  if (d.loai === "mua_lan_2") return "brand";
  return "neutral";
}

export function dangGiao(d: Pick<DongViec, "trang_thai">): boolean {
  return d.trang_thai !== "goi_y" && d.trang_thai !== "bo";
}

/** Trang thai ke hoach ca thang cua 1 nhan vien, suy ra tu cac dong dang giao. */
export function trangThaiKeHoach(n: Pick<NvThang, "giao" | "nhap" | "cho" | "duyet">): { ten: string; tone: "neutral" | "success" | "warning" } {
  if (n.giao === 0) return { ten: "Chưa có việc", tone: "neutral" };
  if (n.nhap > 0) return { ten: n.cho > 0 ? "Chờ duyệt, có dòng mới" : "Nháp", tone: n.cho > 0 ? "warning" : "neutral" };
  if (n.cho > 0) return { ten: "Chờ duyệt", tone: "warning" };
  return { ten: "Đã duyệt", tone: "success" };
}

/** "1.200" -> "1200", "1,5" -> "1.5". Tra ve chuoi de RPC tu kiem tra. */
export function chuanSo(v: string): string {
  let s = v.trim().replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  return s.replace(",", ".");
}

export function tenThang(iso: string): string {
  const [y, m] = iso.split("-");
  return `Tháng ${Number(m)}/${y}`;
}

const f0 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const f1 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

/** Dong -> trieu dong, duoi 100 trieu giu 1 so le. */
export function trieuDong(v: number | null | undefined): string {
  const t = (v ?? 0) / 1e6;
  return Math.abs(t) < 100 ? f1.format(t) : f0.format(t);
}
