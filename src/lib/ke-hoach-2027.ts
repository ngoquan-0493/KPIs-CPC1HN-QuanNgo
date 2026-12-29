// Ke hoach 2027: kieu du lieu + ham dinh dang dung chung cho trang /ke-hoach-2027.
// Nguon: cac RPC kh27_* tren Supabase (migration kh27_01..). Supabase la nguon goc, n8n workflow 20 dong bo
// hai chieu voi Google Sheet. Cong thuc muc tieu nam trong view v_kh27, KHONG tinh lai o web.

export type DongKh = {
  id: number;
  ma_khach: string;
  ten_khach: string | null;
  tinh: string | null;
  ma_sp: string;
  ten_sp: string | null;
  nhom: string | null;
  kenh: string | null;
  la_thau: boolean;
  ma_nv: string | null;
  ten_nv: string | null;
  ten_ss: string | null;
  sl26: number | null;
  dt26: number | null;
  ngay_cuoi: string | null;
  loai: string;
  uoc: number;
  du26: number;
  sl_tay: number | null;
  quy_mo: number | null;
  mt: number;
  gia: number;
  md: number;
  hc: number | null;
  h2: string | null;
  can_cu: string | null;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  tq: number;
  mq: number;
  dtn: number;
  trang_thai: string;
  ky_hieu: string;
  /** Dong cua khach co thau, nam ngoai bo loc nhom/nhan vien/kenh dang chon (hien de xem du ca khach). */
  ngoai_loc?: boolean;
  md_kh?: number;
  du_kh?: number;
  so_dong_kh?: number;
  so_nhom?: number;
  so_sp_thau?: number | null;
  sp_thau_chua_ban?: number;
  gt_con?: number | null;
  so_hd?: number | null;
  het?: string | null;
};

export type DongTong = {
  ma_ss: string | null;
  ten_ss: string | null;
  nhom: string | null;
  kenh: string | null;
  loai: string | null;
  diem: number;
  khach: number;
  p1: number;
  p2: number;
  slu: number | null;
  mt: number | null;
  dt26: number | null;
  du: number | null;
  md: number | null;
  q1: number | null;
  q2: number | null;
  q3: number | null;
  q4: number | null;
  dmq: number | null;
  dtq: number | null;
  dtn: number | null;
  bd: number | null;
  tay: number;
};

export type Nv = { ma: string; ten: string; ma_ss: string; ten_ss: string };

export type TongQuan = {
  loi?: string;
  vi_tri: string;
  tong: DongTong | null;
  ss: DongTong[];
  nhom: DongTong[];
  kenh: DongTong[];
  loai: DongTong[];
  tt: Record<string, number>;
  tl: Record<string, string>;
  nv: Nv[] | null;
  ngoai_kh: number | null;
  tinh?: string[] | null;
};

export type DongGom = {
  ma: string | null;
  ten: string | null;
  phu: string | null;
  diem: number;
  khach: number;
  sp: number;
  p1: number;
  p2: number;
  mt: number | null;
  slu: number | null;
  mq: number | null;
  tq: number | null;
  dt26: number | null;
  du: number | null;
  md: number | null;
  dmq: number | null;
  dtq: number | null;
  dtn: number | null;
  gia?: number | null;
  gop?: boolean;
};

export type MaTran = {
  tong: number;
  sp: { ma: string; ten: string; nhom: string; co: number; phu: number }[] | null;
  ds: { ma: string; ten: string | null; md: number; nv: string | null; o: Record<string, string> }[];
};

/** 1 dong khach x san pham cua man Thong tin san pham (RPC kh27_thong_tin_sp). tinh "?" = chua ro tinh. */
export type DongSp = {
  id: number;
  kh: string;
  ten: string | null;
  tinh: string;
  sp: string;
  kenh: string | null;
  nv: string | null;
  ten_nv: string | null;
  ss: string | null;
  ten_ss: string | null;
  loai: string;
  cuoi: string | null;
  sl26: number;
  dt26: number;
  uoc: number;
  du: number;
  mt: number;
  md: number;
  q: (number | null)[];
  gia: number;
  tn: number;
  dtn: number;
};
/** la_sp = false: tu khoa khop ca khach hang, hoac khong co dong nao. */
export type ThongTinSp = { la_sp: boolean; sp?: { ma: string; ten: string; nhom: string; gia: number | null; gop: boolean | null }[]; ds?: DongSp[] };

export type DongBo = { xong_luc: string | null; cho: boolean; loi: string | null; sheet: string } | null;
export type ThietLap = { khoa: string; nhan: string; gia_tri: string; kieu: string };
export type LichSu = { id: number; luc: string; nguon: string; boi: string | null; bang: string; khoa: string; cot: string; cu: string | null; moi: string | null; mo_ta: string | null; hoan_tac_duoc?: boolean; dong_da_bo?: boolean | null };
/** Ket qua RPC kh27_goi_y: goi y khi go tim kiem, kem ten cua khach/san pham dang loc theo ma. */
export type MucGoiY = { ma: string; ten: string; phu: string | null; so: number; /** Do khop: 0 dung ten hoac ma, so cang lon khop cang long. */ k?: number };
export type GoiY = { sp: MucGoiY[]; khach: MucGoiY[]; tong_sp?: number; tong_khach?: number; ten_sp: string | null; ten_khach: string | null };
export type KetQuaTim = { ma: string; ten: string; phu: string | null; gia?: number | null };

export const XU_HUONG = ["Tăng", "Mới", "Ổn định", "Ít đơn", "Giảm", "Ngừng mua", "Thầu", "Thầu mới", "Mở mới", "ASM khác bán"];
export const KENH = ["Kê đơn", "Phòng mạch", "Online", "Thầu"];
export const TRANG_THAI = ["Đạt", "Đúng tiến độ", "Chậm", "Nguy cơ", "Chưa mua lại", "Đã mua"];
export const TABS = [
  { key: "tong-quan", label: "Tổng quan" },
  { key: "chi-tiet", label: "Kế hoạch chi tiết" },
  { key: "nhan-vien", label: "Nhân viên" },
  { key: "san-pham", label: "Sản phẩm" },
  { key: "khach-hang", label: "Khách hàng" },
  { key: "ma-tran", label: "Ma trận phủ" },
  { key: "lich-su", label: "Lịch sử sửa" },
  { key: "thiet-lap", label: "Thiết lập" },
] as const;

export type ThamSo = Partial<Record<"tab" | "ss" | "nv" | "nhom" | "kenh" | "loai" | "tt" | "tay" | "q" | "sap" | "trang" | "khach" | "sp" | "tinh" | "tu", string>>;

/** Tao link trong trang, giu cac bo loc dang chon. Bo so trang va man hinh truoc (`tu`) tru khi truyen lai. */
export function taoUrl(sp: ThamSo) {
  return (thay: Record<string, string>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...sp, trang: "", tu: "", ...thay })) if (v) p.set(k, v);
    return `/ke-hoach-2027?${p.toString()}`;
  };
}

const f0 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const f1 = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export function so(v: number | null | undefined) {
  return v == null ? "–" : f0.format(v);
}
/** Trieu dong: duoi 100 giu 1 so le. */
export function trieu(v: number | null | undefined) {
  if (v == null) return "–";
  return Math.abs(v) < 100 ? f1.format(v) : f0.format(v);
}
export function pct(v: number | null | undefined) {
  return v == null || !Number.isFinite(v) ? "–" : `${f1.format(v * 100)}%`;
}
export function tang(v: number | null | undefined, goc: number | null | undefined) {
  if (v == null || !goc) return "–";
  const t = v / goc - 1;
  return `${t > 0 ? "+" : ""}${f1.format(t * 100)}%`;
}
export function ngay(v: string | null | undefined) {
  if (!v) return "–";
  const [y, m, d] = v.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function toneTrangThai(t: string): "success" | "info" | "warning" | "danger" | "neutral" {
  if (t === "Đạt" || t === "Đã mua") return "success";
  if (t === "Đúng tiến độ") return "info";
  if (t === "Chậm") return "warning";
  if (t === "Nguy cơ") return "danger";
  return "neutral";
}
export function toneLoai(t: string): "success" | "info" | "warning" | "danger" | "neutral" | "brand" {
  if (t === "Tăng" || t === "Mới") return "success";
  if (t === "Mở mới" || t === "Thầu mới") return "brand";
  if (t === "Giảm") return "warning";
  if (t === "Ngừng mua") return "danger";
  if (t === "Thầu") return "info";
  return "neutral";
}

/** % thoi gian quy da qua tinh den ngay chot so. */
export function thoiGianQuy(ngayChot: string) {
  const [y, m, d] = ngayChot.split("-").map(Number);
  const quy = Math.ceil(m / 3);
  const dau = Date.UTC(y, quy * 3 - 3, 1);
  const cuoi = Date.UTC(y, quy * 3, 1);
  return { quy, tyLe: (Date.UTC(y, m - 1, d) - dau + 86400000) / (cuoi - dau) };
}

export function trangThaiGom(th: number | null, mt: number | null, tyLe: number, tl: Record<string, string>, coSo: boolean) {
  if (!coSo) return "Chưa có số";
  if (!mt) return "Không đặt";
  const p = (th ?? 0) / mt;
  if (p >= 1) return "Đạt";
  if (tyLe - p >= Number(tl.nguong_nguy_co ?? 0.25)) return "Nguy cơ";
  if (tyLe - p >= Number(tl.nguong_cham ?? 0.1)) return "Chậm";
  return "Đúng tiến độ";
}
