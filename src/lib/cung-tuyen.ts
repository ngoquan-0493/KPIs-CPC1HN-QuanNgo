// Cung tuyen tuan: kieu du lieu va phep tinh dung chung cho trang /cung-tuyen.
// Nguon: bang cung_tuyen_ghe, cung_tuyen_trang_thai, cung_tuyen_quy_tac va cac RPC ct_* tren Supabase (quyen kiem tra trong Postgres).

export type LoaiMau = "den" | "tre" | "lan2" | "thau" | "moi";
export type Buoi = "sang" | "chieu";
export type LanGhe = {
  id: number;
  ngay: string | null;
  buoi: Buoi | null;
  khach: string | null;
  ten: string;
  ghi_chu: string | null;
  loai: "ke_hoach" | "mo_moi";
  lan: number | null;
  so_lan: number | null;
  v: number;
  sp: [string | null, number | null, number | null, LoaiMau][];
  co_viec: boolean;
  tinh: string | null;
  kv: string | null;
  dia_chi: string | null;
  la: number | null;
  lo: number | null;
};
export type NvTuyen = {
  ma: string;
  ten: string;
  vi_tri: string;
  ma_ss: string;
  ten_ss: string | null;
  trang_thai: "nhap" | "cho_duyet" | "da_duyet";
  ly_do: string | null;
  khach_thang: number;
  chua_co_tuyen: number;
  co_vi_tri: number;
  ghe: LanGhe[];
};
export type TuyenTuan = { tuan: string; ds_tuan: string[]; quy_tac: [number, number][] | null; nv: NvTuyen[] };

export const MAU: Record<LoaiMau, { ten: string; nen: string; chu: string }> = {
  den: { ten: "Đến hạn mua lại", nen: "#07493f", chu: "#ffffff" },
  tre: { ten: "Trễ nhịp", nen: "#d1972f", chu: "#0f172a" },
  lan2: { ten: "Mua lần 2", nen: "#93c2b7", chu: "#0f172a" },
  thau: { ten: "Gọi hàng thầu", nen: "#94a3b8", chu: "#0f172a" },
  moi: { ten: "Mở mới", nen: "#3a8a7a", chu: "#ffffff" },
};
export const TRANG_THAI: Record<NvTuyen["trang_thai"], { ten: string; tone: "neutral" | "warning" | "success" }> = {
  nhap: { ten: "Nháp", tone: "neutral" },
  cho_duyet: { ten: "Chờ duyệt", tone: "warning" },
  da_duyet: { ten: "Đã duyệt", tone: "success" },
};
export const KM_TOI_DA = 100;
export const KHACH_TOI_THIEU = 3;
export const KHACH_TOI_DA = 5;

/** Loai viec cua mot lan ghe: theo san pham co chi tieu lon nhat (sp da xep giam dan). */
export const loaiGhe = (g: LanGhe): LoaiMau => (g.loai === "mo_moi" && !g.co_viec ? "moi" : (g.sp[0]?.[3] ?? "moi"));

export function congNgay(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const homNay = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
export const ngayThang = (iso: string) => `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
const THU = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Sáng thứ 7"];
export const cacNgay = (tuan: string) => THU.map((thu, i) => ({ thu, ngay: congNgay(tuan, i) }));
export const TEN_BUOI: Record<Buoi, string> = { sang: "Sáng", chieu: "Chiều" };
/** Thu 7 chi di buoi sang. */
export const cacBuoi = (i: number): Buoi[] => (i === 5 ? ["sang"] : ["sang", "chieu"]);
export const tenTuan = (tuan: string) => `${ngayThang(tuan)} đến ${ngayThang(congNgay(tuan, 5))}/${tuan.slice(0, 4)}`;

/** Tuan mac dinh: tuan dang dien ra (chu nhat thi tuan sau), khong co thi tuan gan nhat sau do. */
export function tuanMacDinh(ds: string[]): string | null {
  const nay = homNay();
  return ds.find((t) => congNgay(t, 5) >= nay) ?? ds[ds.length - 1] ?? null;
}

/** Quang duong uoc tinh: duong thang x 1,3. Khop voi ham _ct_km trong Postgres. */
export function km(a: { la: number; lo: number }, b: { la: number; lo: number }): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b.la - a.la) * r) / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin(((b.lo - a.lo) * r) / 2) ** 2;
  return 1.3 * 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export type Diem = LanGhe & { la: number; lo: number };
export const coViTri = (g: LanGhe): g is Diem => g.la != null && g.lo != null;
export function kmNgay(ds: LanGhe[]): number {
  const p = ds.filter(coViTri);
  return p.slice(1).reduce((s, x, i) => s + km(p[i], x), 0);
}
export const tongTrieu = (ds: LanGhe[]) => ds.reduce((s, g) => s + Number(g.v), 0);
export const khuVuc = (ds: LanGhe[]) => {
  const dem = new Map<string, number>();
  for (const g of ds) if (g.kv ?? g.tinh) dem.set((g.kv ?? g.tinh)!, (dem.get((g.kv ?? g.tinh)!) ?? 0) + 1);
  return [...dem.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
};

/** Cac diem vuot quy tac trong ngay: nhieu hon 5 khach, tren 100 km, tu 2 tinh. */
export function vuotQuyTac(ds: LanGhe[]): string[] {
  const loi: string[] = [];
  if (ds.length > KHACH_TOI_DA) loi.push(`${ds.length} khách, nhiều hơn ${KHACH_TOI_DA}`);
  const k = kmNgay(ds);
  if (k > KM_TOI_DA) loi.push(`${Math.round(k)} km, vượt ${KM_TOI_DA} km`);
  const tinh = new Set(ds.map((g) => g.tinh).filter(Boolean));
  if (tinh.size > 1) loi.push(`đi ${tinh.size} tỉnh`);
  return loi;
}
