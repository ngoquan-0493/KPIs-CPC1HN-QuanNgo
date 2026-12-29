// Hien thi cap Ten (Ma) nhat quan cho NV/SS/khach hang tren moi trang, de
// ASM/SS de doi chieu voi cac he thong khac (Google Sheet, CRM, Zalo...) ma
// khong phai tu tra ten sang ma hoac nguoc lai.
//
// Quy uoc: "Ten (Ma)" neu co ca 2; chi hien 1 gia tri neu thieu ben con lai;
// "—" neu ca 2 deu trong.
export function ghepTenMa(ten: string | null | undefined, ma: string | null | undefined): string {
  const t = (ten ?? "").trim();
  const m = (ma ?? "").trim();
  if (!m) return t || "—";
  if (!t || t === m) return m;
  return `${t} (${m})`;
}

// Danh rieng cho hien thi KHACH HANG (khac NV/SS): khach vua duoc mo ma moi
// trong thang co the CHUA co ten trong he thong (nguon Google Sheet chua
// dien ten khi tao ma) - vd cac dong "Khach moi" trong chi tiet KPI Code
// moi/Mo moi/Mo moi SPTT. ghepTenMa() se chi hien tro troi ma trong truong
// hop nay, de lan voi loi hien thi that su - ham nay hien ro ly do de ASM/SS
// khong hieu nham la web bi loi.
export function hienThiKhach(ten: string | null | undefined, ma: string | null | undefined): string {
  const t = (ten ?? "").trim();
  const m = (ma ?? "").trim();
  if (!m) return t || "—";
  if (!t || t === m) return `${m} (chưa có tên khách hàng)`;
  return `${t} (${m})`;
}

/** Diem KPI chi de hien thi: toi da 2 chu so le (109,09). Khong dung de tinh toan. */
export function formatDiem(n: number): string {
  return n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
}

/** "2026-12-21" -> "21/12/2026"; chuoi khac dang thi giu nguyen, trong thi "–". */
export function formatNgay(v: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v ?? "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : v || "–";
}
