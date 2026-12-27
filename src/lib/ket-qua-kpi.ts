// Ket qua KPIs theo thang: cach tinh diem hien thi o /ke-hoach-thang, phan Ket qua (chuyen nguyen tu trang /kpi cu 27/12/2026).
// Nguon: bang "Chi tieu KPIs", so thuc hien va diem tung dong do luong n8n 09a/09b ghi hang ngay.

export const COT_KPI =
  '"Mã Nhân viên":ma_nhan_vien,"Tên Nhân viên":ten_nhan_vien,"Chỉ tiêu":chi_tieu,"Chi tiết Kế hoạch/sản phẩm":chi_tiet_ke_hoach_san_pham,"Mã khách":ma_khach,"Số lượng khách hàng kế hoạch":so_luong_khach_hang_ke_hoach,"Sản lượng kế hoạch tối thiểu":san_luong_ke_hoach_toi_thieu,"Số lượng thực hiện":so_luong_thuc_hien,"Tỉ trọng thực hiện/kế hoạch":ti_trong_thuc_hien_ke_hoach,"Điểm KPIs":diem_kpis,"Điểm KPIs kế hoạch":diem_kpis_ke_hoach,"Số lượng tối thiểu cần đạt":so_luong_toi_thieu_can_dat,"Kết quả":ket_qua,"Tháng đánh giá":thang_danh_gia,"Trạng thái duyệt":trang_thai_duyet';

export type KpiRow = {
  "Mã Nhân viên": string;
  "Tên Nhân viên": string | null;
  "Chỉ tiêu": string | null;
  "Chi tiết Kế hoạch/sản phẩm": string | null;
  "Mã khách": string | null;
  "Số lượng khách hàng kế hoạch": number | null;
  "Sản lượng kế hoạch tối thiểu": number | null;
  "Số lượng thực hiện": number | null;
  "Tỉ trọng thực hiện/kế hoạch": number | null;
  "Điểm KPIs": number | null;
  "Điểm KPIs kế hoạch": number | null;
  "Số lượng tối thiểu cần đạt": number | null;
  "Kết quả": string | null;
  "Tháng đánh giá": string;
  "Trạng thái duyệt": string | null;
};

export const CHI_TIEU_ORDER: Record<string, number> = {
  "Code mới": 0,
  "Mở mới SPTT": 1,
  "Mở mới": 2,
  "Duy trì SPTT": 3,
  "Duy trì": 4,
  "Doanh số kê đơn - phòng mạch": 5,
  "Doanh số thầu": 6,
};

export function resultColor(ketQua: string | null) {
  if (!ketQua) return "bg-slate-100 text-slate-700";
  const k = ketQua.toLowerCase();
  if (k.includes("đạt") && !k.includes("không")) return "bg-emerald-100 text-emerald-700";
  if (k.includes("không đạt")) return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-700";
}

// Employee codes are entered inconsistently across tables (zero-padded vs not),
// so normalize to digits-only before matching KPI rows to employees.
export function normCode(code: string | null | undefined) {
  return (code ?? "").replace(/\D/g, "").replace(/^0+/, "") || code || "";
}

const DOANH_SO_CHI_TIEU = ["Doanh số kê đơn - phòng mạch", "Doanh số thầu"];

export function isDoanhSoChiTieu(chiTieu: string | null) {
  return DOANH_SO_CHI_TIEU.includes(chiTieu ?? "");
}

// "Kế hoạch" hiển thị khác nhau tuỳ chỉ tiêu: Code mới/Mở mới SPTT tính theo
// số khách hàng kế hoạch, Duy trì SPTT tính theo sản lượng kế hoạch tối thiểu,
// Doanh số kê đơn - phòng mạch/Doanh số thầu đọc số tiền kế hoạch từ cột
// "Chi tiết Kế hoạch/sản phẩm" (nhập trực tiếp dạng số, vd "210000000").
export function planValue(k: KpiRow) {
  if (isDoanhSoChiTieu(k["Chỉ tiêu"])) {
    const n = Number(k["Chi tiết Kế hoạch/sản phẩm"]);
    return Number.isFinite(n) ? n : null;
  }
  if (k["Chỉ tiêu"] === "Duy trì SPTT" || k["Chỉ tiêu"] === "Duy trì") {
    return k["Sản lượng kế hoạch tối thiểu"];
  }
  return k["Số lượng khách hàng kế hoạch"];
}

function isDat(ketQua: string | null) {
  const k = (ketQua ?? "").toLowerCase();
  return k.includes("đạt") && !k.includes("không");
}

// Gioi han diem thuc hien toi da theo % so voi diem ke hoach - dong bo voi
// cong thuc trong workflow n8n "09b Tong Hop Diem KPI" (xem per_group_adj).
// KHONG duoc doi 1 ben ma khong doi ben con lai, hai noi phai luon khop nhau.
const TRAN_DIEM: Record<string, number> = {
  "Code mới": 1.5,
  "Mở mới SPTT": 1.5,
  "Mở mới": 1.5,
  "Duy trì SPTT": 1.5,
  "Duy trì": 1.5,
  "Doanh số thầu": 1.2,
  // "Doanh số kê đơn - phòng mạch": khong gioi han (khong co trong bang nay).
};

// Tổng kết cho "Code mới" — cộng dồn điểm kế hoạch/thực tế từng dòng, GIỚI
// HẠN điểm thực tế tối đa theo TRAN_DIEM (150%). Khác với "Mở mới"/"Mở mới
// SPTT"/"Duy trì"/"Duy trì SPTT" (xem nguongNhomSummary bên dưới): "Code mới"
// không có ngưỡng hoàn thành nhóm, "Điểm KPIs kế hoạch" là điểm RIÊNG từng
// dòng (từng khách hàng mới) nên cộng dồn là đúng.
function chiTieuSummary(kpis: KpiRow[], chiTieu: string) {
  const rows = kpis.filter((k) => k["Chỉ tiêu"] === chiTieu);
  if (rows.length === 0) return null;

  const tongSoChiTieu = rows.length;
  const soDat = rows.filter((r) => isDat(r["Kết quả"])).length;
  const tongDiemKeHoach = rows.reduce((s, r) => s + (r["Điểm KPIs kế hoạch"] ?? 0), 0);
  const tongDiemThucTeRaw = rows.reduce((s, r) => s + (r["Điểm KPIs"] ?? 0), 0);
  const tran = TRAN_DIEM[chiTieu];
  const tongDiemThucTe = tran != null ? Math.min(tongDiemThucTeRaw, tongDiemKeHoach * tran) : tongDiemThucTeRaw;

  return { tongSoChiTieu, soDat, tongDiemKeHoach, tongDiemThucTe };
}

// Tổng kết cho 2 chỉ tiêu doanh số (Doanh số kê đơn - phòng mạch / Doanh số
// thầu) — kế hoạch đọc từ "Chi tiết Kế hoạch/sản phẩm" (nhập số tiền trực
// tiếp), thực hiện/điểm lấy từ "Số lượng thực hiện"/"Điểm KPIs" đã tính.
// Doanh số thầu giới hạn điểm thực tế tối đa 120% (TRAN_DIEM), Doanh số kê
// đơn - phòng mạch không giới hạn.
function doanhSoSummary(kpis: KpiRow[], chiTieu: string) {
  const row = kpis.find((k) => k["Chỉ tiêu"] === chiTieu);
  if (!row) return null;

  const keHoach = Number(row["Chi tiết Kế hoạch/sản phẩm"]) || 0;
  const thucHien = row["Số lượng thực hiện"] ?? 0;
  const diemKeHoach = row["Điểm KPIs kế hoạch"] ?? 0;
  const tran = TRAN_DIEM[chiTieu];
  const diemThucTe = tran != null ? Math.min(row["Điểm KPIs"] ?? 0, diemKeHoach * tran) : (row["Điểm KPIs"] ?? 0);

  return { keHoach, thucHien, diemKeHoach, diemThucTe, dat: isDat(row["Kết quả"]) };
}

// "Mở mới SPTT" / "Mở mới" / "Duy trì SPTT" / "Duy trì": Điểm KPIs kế hoạch
// là 1 con số TỔNG cho cả nhóm (giống nhau trên mọi dòng sản phẩm, không
// cộng dồn/sum như "Code mới" - đã xác nhận qua dữ liệu thực tế ngày
// 15/8/2026: "Mở mới"/"Mở mới SPTT" cũng lặp lại "Số lượng tối thiểu cần
// đạt"/"Điểm KPIs kế hoạch" y hệt trên mọi dòng, cùng cấu trúc với "Duy
// trì"/"Duy trì SPTT"). Điểm thực hiện = (điểm kế hoạch nhóm / ngưỡng hoàn
// thành nhóm) * số chỉ tiêu đạt được, giới hạn tối đa 150% điểm kế hoạch
// nhóm (TRAN_DIEM) - đồng bộ với công thức trong workflow n8n "09b Tong Hop
// Diem KPI" (per_group_adj). Nếu CHƯA đặt ngưỡng hoàn thành nhóm: tạm
// fallback về cộng dồn điểm thô từng dòng, không giới hạn (UI trang xây
// dựng/duyệt đã cảnh báo "Chưa đặt ngưỡng" để nhắc bổ sung).
function nguongNhomSummary(
  kpis: KpiRow[],
  chiTieu: "Mở mới SPTT" | "Mở mới" | "Duy trì SPTT" | "Duy trì",
) {
  const rows = kpis.filter((k) => k["Chỉ tiêu"] === chiTieu);
  if (rows.length === 0) return null;

  const tongSoChiTieu = rows.length;
  const soDat = rows.filter((r) => isDat(r["Kết quả"])).length;
  const nguong = rows.find((r) => r["Số lượng tối thiểu cần đạt"] != null)?.[
    "Số lượng tối thiểu cần đạt"
  ] ?? null;
  // Diem ke hoach NHOM la 1 gia tri duy nhat (giong nhau moi dong) - lay gia
  // tri lon nhat tim thay thay vi cong don, khac voi chiTieuSummary o tren.
  const diemKeHoachNhom = rows.reduce((max, r) => Math.max(max, r["Điểm KPIs kế hoạch"] ?? 0), 0);
  const tongDiemThucTeRaw = rows.reduce((s, r) => s + (r["Điểm KPIs"] ?? 0), 0);
  const hoanThanh = nguong != null && soDat >= nguong;

  const diemTong =
    nguong != null && nguong > 0
      ? Math.min((diemKeHoachNhom / nguong) * soDat, diemKeHoachNhom * TRAN_DIEM[chiTieu])
      : tongDiemThucTeRaw;

  return {
    tongSoChiTieu,
    soDat,
    nguong,
    hoanThanh,
    diemTong,
    tongDiemKeHoach: diemKeHoachNhom,
  };
}

export type KetQuaChiTieu = {
  chiTieu: string;
  laTien: boolean;
  /** Doanh so: so tien. Con lai: so dong dat / tong so dong. */
  thucHien: number;
  keHoach: number;
  nguong: number | null;
  dat: boolean;
  diem: number;
  diemKeHoach: number;
};

/** Gom cac dong KPI cua 1 nhan vien trong 1 thang thanh ket qua tung chi tieu, theo thu tu hien thi. */
export function tomTatKpi(kpis: KpiRow[]): KetQuaChiTieu[] {
  const kq: KetQuaChiTieu[] = [];
  for (const chiTieu of DOANH_SO_CHI_TIEU) {
    const d = doanhSoSummary(kpis, chiTieu);
    if (d) kq.push({ chiTieu, laTien: true, thucHien: d.thucHien, keHoach: d.keHoach, nguong: null, dat: d.dat, diem: d.diemThucTe, diemKeHoach: d.diemKeHoach });
  }
  for (const chiTieu of ["Duy trì SPTT", "Duy trì", "Mở mới SPTT", "Mở mới"] as const) {
    const n = nguongNhomSummary(kpis, chiTieu);
    if (n) kq.push({ chiTieu, laTien: false, thucHien: n.soDat, keHoach: n.tongSoChiTieu, nguong: n.nguong, dat: n.hoanThanh, diem: n.diemTong, diemKeHoach: n.tongDiemKeHoach });
  }
  const c = chiTieuSummary(kpis, "Code mới");
  if (c) kq.push({ chiTieu: "Code mới", laTien: false, thucHien: c.soDat, keHoach: c.tongSoChiTieu, nguong: null, dat: c.soDat === c.tongSoChiTieu, diem: c.tongDiemThucTe, diemKeHoach: c.tongDiemKeHoach });
  return kq;
}

const THANG_DAU = "2026-06-01"; // Thang dau tien co du lieu trong "Chi tieu KPIs"

/** Cac thang xem duoc ket qua, moi nhat truoc: tu thang dang chay lui ve toi da 12 thang. */
export function dsThangKetQua(): string[] {
  const [nam, thang] = new Date(Date.now() + 7 * 3600e3).toISOString().split("-").map(Number);
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(nam, thang - 1 - i, 1)).toISOString().slice(0, 10)).filter((t) => t >= THANG_DAU);
}
