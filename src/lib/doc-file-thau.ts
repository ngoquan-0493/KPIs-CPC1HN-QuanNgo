// Doc file "BC Thau PS" (.xlsx) NGAY TRONG TRINH DUYET.
//
// File nang ~12 MB vi co sheet "Fast" (65.000 dong chung tu) ma trang Thau khong dung.
// Netlify khong nhan than yeu cau lon nhu vay, nen khong gui ca file len may chu: ham nay chi
// cat dung cac phan can trong file zip (danh sach sheet, chuoi dung chung, sheet "Chi tiet...")
// bang File.slice, giai nen bang DecompressionStream co san cua trinh duyet (khong them thu vien).

export type HopDong = [soHd: string, soHdGoc: string, maKhach: string, maKhachGoc: string, ten: string, tinh: string, mien: string, tu: string, den: string];
export type ChiTiet = [
  hd: number, maHang: string, ten: string, nhomPt: string | null, nhomSp: string | null, gia: number,
  kh: number, th: number, cl: number, dk: number, vuot: number, dcTang: number, dcGiam: number, khThuc: number,
];
export type FileThau = {
  ten_file: string;
  sheet: string;
  ngay: string | null;
  so_dong_file: number;
  hd: HopDong[];
  ct: ChiTiet[];
  so_at: number;
  so_hd_at: number;
  con_at: number;
  /** Dong bi viet 2 lan duoi 2 kieu chu hoa/thuong cua cung mot so hop dong, da gop lai. */
  gop: { so_hd: string; khach: string; so_dong: number }[];
  loi: { dong: number; ly_do: string }[];
};

type MucZip = { ten: string; nen: number; dai: number; viTri: number };

const LOI_FILE = "Không đọc được file. Hãy chọn đúng file Excel .xlsx.";

async function mucLuc(f: Blob): Promise<MucZip[]> {
  const cuoi = new DataView(await f.slice(Math.max(0, f.size - 66000)).arrayBuffer());
  let p = cuoi.byteLength - 22;
  while (p >= 0 && cuoi.getUint32(p, true) !== 0x06054b50) p--;
  if (p < 0) throw new Error(LOI_FILE);
  const so = cuoi.getUint16(p + 10, true);
  const dai = cuoi.getUint32(p + 12, true);
  const dau = cuoi.getUint32(p + 16, true);
  const buf = await f.slice(dau, dau + dai).arrayBuffer();
  const v = new DataView(buf);
  const kq: MucZip[] = [];
  let o = 0;
  for (let i = 0; i < so; i++) {
    if (v.getUint32(o, true) !== 0x02014b50) throw new Error(LOI_FILE);
    const nTen = v.getUint16(o + 28, true);
    kq.push({
      ten: new TextDecoder().decode(new Uint8Array(buf, o + 46, nTen)),
      nen: v.getUint16(o + 10, true),
      dai: v.getUint32(o + 20, true),
      viTri: v.getUint32(o + 42, true),
    });
    o += 46 + nTen + v.getUint16(o + 30, true) + v.getUint16(o + 32, true);
  }
  return kq;
}

async function docMuc(f: Blob, m: MucZip | undefined): Promise<string> {
  if (!m) return "";
  const h = new DataView(await f.slice(m.viTri, m.viTri + 30).arrayBuffer());
  const dau = m.viTri + 30 + h.getUint16(26, true) + h.getUint16(28, true);
  const phan = f.slice(dau, dau + m.dai);
  if (m.nen === 0) return phan.text();
  return new Response(phan.stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
}

const KY_TU: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
function giaiMa(s: string) {
  if (!s.includes("&")) return s;
  return s.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (a, k: string) =>
    k[0] === "#" ? String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10)) : (KY_TU[k] ?? a),
  );
}
function chuTrong(xml: string) {
  // Bo phan phien am <rPh> neu co, chi lay chu hien thi
  let s = "";
  for (const m of xml.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)) s += m[1];
  return giaiMa(s);
}

export function boDau(v: unknown) {
  return String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();
}

function cotSo(ref: string) {
  let n = 0;
  for (const c of ref) n = n * 26 + c.charCodeAt(0) - 64;
  return n - 1;
}

type O = string | number | null;

function docBang(xml: string, chuoi: string[]): { so: number; o: O[] }[] {
  const kq: { so: number; o: O[] }[] = [];
  let soTruoc = 0;
  for (const r of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
    const so = Number(/\br="(\d+)"/.exec(r[1])?.[1] ?? soTruoc + 1);
    soTruoc = so;
    const o: O[] = [];
    let cotTruoc = -1;
    for (const c of r[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = /\br="([A-Z]+)\d+"/.exec(c[1])?.[1];
      const cot = ref ? cotSo(ref) : cotTruoc + 1;
      cotTruoc = cot;
      if (!c[2]) continue;
      const kieu = /\bt="(\w+)"/.exec(c[1])?.[1];
      if (kieu === "inlineStr") {
        o[cot] = chuTrong(c[2]);
        continue;
      }
      const v = /<v(?:\s[^>]*)?>([^<]*)<\/v>/.exec(c[2])?.[1];
      if (v == null) continue;
      if (kieu === "s") o[cot] = chuoi[Number(v)] ?? "";
      else if (kieu === "str" || kieu === "e") o[cot] = giaiMa(v);
      else o[cot] = Number(v);
    }
    if (o.length) kq.push({ so, o });
  }
  return kq;
}

const hai = (n: number | string) => String(n).padStart(2, "0");

function ngayIso(v: O): string | null {
  if (typeof v === "number" && v > 30000 && v < 80000) return new Date(Math.round((Math.floor(v) - 25569) * 86400000)).toISOString().slice(0, 10);
  const s = String(v ?? "").trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  return m && Number(m[2]) <= 12 ? `${m[3]}-${hai(m[2])}-${hai(m[1])}` : null;
}

/** Ngay bao cao lay tu ten sheet ("Chi tiet 14.12.26"), khong co thi lay tu ten file ("..._2026.12.14.xlsx"). */
function ngayBaoCao(sheet: string, file: string): string | null {
  const s = /(\d{1,2})[._-](\d{1,2})[._-](\d{2,4})\b/.exec(sheet);
  if (s && Number(s[2]) <= 12 && Number(s[1]) <= 31) return `${s[3].length === 2 ? "20" + s[3] : s[3]}-${hai(s[2])}-${hai(s[1])}`;
  const f = /(20\d{2})[._-](\d{1,2})[._-](\d{1,2})(?!\d)/.exec(file);
  return f && Number(f[2]) <= 12 && Number(f[3]) <= 31 ? `${f[1]}-${hai(f[2])}-${hai(f[3])}` : null;
}

const NHOM: Record<string, string> = { chung: "Chung", etc: "ETC", gp: "GP", ps: "PS", gmhs: "GMHS", san: "Sản" };
function nhom(v: O): string | null {
  const s = String(v ?? "").trim().replace(/\s+/g, " ");
  if (!s || s.startsWith("#")) return null;
  return NHOM[boDau(s)] ?? s;
}

const COT = {
  soHd: ["so hd"],
  tu: ["ngay bat dau hieu luc"],
  den: ["ngay het hieu luc"],
  khach: ["ma khach"],
  tenKhach: ["ten khach"],
  tinh: ["tinh"],
  hang: ["ma hang"],
  tenHang: ["ten mat hang"],
  gia: ["gia ban ke hoach"],
  kh: ["sl ke hoach", "so luong ke hoach"],
  th: ["sl thuc hien", "so luong thuc hien"],
  cl: ["sl con lai (sl chenh lech)", "so luong con lai", "sl con lai"],
  dk: ["dieu kien"],
  vuot: ["so luong vuot thau", "sl vuot thau"],
  tang: ["so luong dieu chuyen tang", "sl dieu chuyen tang"],
  giam: ["so luong dieu chuyen giam", "sl dieu chuyen giam"],
  khThuc: ["so luong ke hoach thuc", "sl ke hoach thuc"],
  mien: ["mien"],
  nhomPt: ["nhom phu trach"],
  nhomSp: ["nhom sp"],
} as const;
type TenCot = keyof typeof COT;
const KHONG_BAT_BUOC: TenCot[] = ["dk", "vuot", "tang", "giam", "khThuc", "mien", "nhomPt", "nhomSp"];

type Dong = { so: number; goc: string; hd: string; khach: string; tu: string; den: string; ct: ChiTiet };

export async function docFileThau(file: Blob, tenFile: string): Promise<FileThau> {
  if (typeof DecompressionStream === "undefined") throw new Error("Trình duyệt quá cũ để đọc file này. Hãy dùng Chrome hoặc Edge bản mới.");
  const ml = await mucLuc(file);
  const tim = (t: string) => ml.find((m) => m.ten === t);
  const wb = await docMuc(file, tim("xl/workbook.xml"));
  const rel = await docMuc(file, tim("xl/_rels/workbook.xml.rels"));
  if (!wb || !rel) throw new Error(LOI_FILE);

  const thuoc = (s: string, t: string) => giaiMa(new RegExp(`(?:^|\\s)${t}="([^"]*)"`).exec(s)?.[1] ?? "");
  const duongDan = new Map([...rel.matchAll(/<Relationship\b([^>]*)>/g)].map((m) => [thuoc(m[1], "Id"), thuoc(m[1], "Target")]));
  const cacSheet = [...wb.matchAll(/<sheet\b([^>]*)>/g)].map((m) => ({ ten: thuoc(m[1], "name"), id: thuoc(m[1], "r:id") }));
  const sheet = cacSheet.find((s) => boDau(s.ten).startsWith("chi tiet"));
  if (!sheet) throw new Error(`Không thấy sheet "Chi tiet…" trong file. Các sheet đang có: ${cacSheet.map((s) => s.ten).join(", ")}.`);

  const dich = duongDan.get(sheet.id) ?? "";
  const [xmlChuoi, xmlBang] = await Promise.all([
    docMuc(file, tim("xl/sharedStrings.xml")),
    docMuc(file, tim(dich.startsWith("/") ? dich.slice(1) : `xl/${dich}`)),
  ]);
  const chuoi = [...xmlChuoi.matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map((m) => chuTrong(m[1] ?? ""));
  const bang = docBang(xmlBang, chuoi);

  const iDau = bang.slice(0, 30).findIndex((r) => {
    const t = r.o.map(boDau);
    return t.includes("so hd") && t.includes("ma hang") && t.includes("ma khach");
  });
  if (iDau < 0) throw new Error(`Sheet "${sheet.ten}" không có dòng tiêu đề gồm Số HĐ, Mã khách, Mã hàng.`);
  const tieuDe = Array.from(bang[iDau].o, boDau);
  const cot = {} as Record<TenCot, number>;
  const thieu: string[] = [];
  for (const k of Object.keys(COT) as TenCot[]) {
    cot[k] = -1;
    for (const t of COT[k]) {
      cot[k] = tieuDe.indexOf(t);
      if (cot[k] >= 0) break;
    }
    if (cot[k] < 0 && !KHONG_BAT_BUOC.includes(k)) thieu.push(COT[k][0]);
  }
  if (thieu.length) throw new Error(`Sheet "${sheet.ten}" thiếu cột: ${thieu.join(", ")}. File có thể không đúng mẫu.`);

  const loi: FileThau["loi"] = [];
  const nhomDong = new Map<string, Dong[]>();
  const thongTin = new Map<string, HopDong>();
  const hdAt = new Set<string>();
  let soDong = 0, soAt = 0, conAt = 0;

  for (const r of bang.slice(iDau + 1)) {
    const lay = (k: TenCot): O => (cot[k] < 0 ? null : (r.o[cot[k]] ?? null));
    const chu = (k: TenCot) => String(lay(k) ?? "").trim();
    const goc = chu("soHd"), khachGoc = chu("khach").toUpperCase(), hang = chu("hang").toUpperCase();
    if (!goc && !khachGoc && !hang) continue;
    soDong++;
    const so = (k: TenCot): number => {
      const v = lay(k);
      if (v == null || v === "") return 0;
      const n = typeof v === "number" ? v : Number(String(v).trim());
      return n;
    };
    const hd = goc.toUpperCase();
    const khach = khachGoc.replace(/^K(?=[A-Z])/, "");
    if (/^AT/.test(hd)) {
      soAt++;
      hdAt.add(`${hd}|${khach}`);
      conAt += (so("gia") || 0) * (so("cl") || 0);
      continue;
    }
    const tu = ngayIso(lay("tu")), den = ngayIso(lay("den"));
    const ct: ChiTiet = [0, hang, chu("tenHang"), nhom(lay("nhomPt")), nhom(lay("nhomSp")), so("gia"), so("kh"), so("th"), so("cl"), so("dk"), so("vuot"), so("tang"), so("giam"), so("khThuc")];
    const xau = !goc || !khachGoc || !hang ? "thiếu Số HĐ, Mã khách hoặc Mã hàng" : !tu || !den ? "ngày hiệu lực không đọc được" : ct.slice(5).some((n) => !Number.isFinite(n as number)) ? "ô số lượng hoặc giá bị lỗi" : null;
    if (xau) {
      loi.push({ dong: r.so, ly_do: xau });
      continue;
    }
    const kHd = `${hd}|${khach}`;
    const cu = thongTin.get(kHd);
    if (!cu) thongTin.set(kHd, [hd, goc, khach, khachGoc, chu("tenKhach"), chu("tinh"), chu("mien"), tu!, den!]);
    else {
      if (tu! < cu[7]) cu[7] = tu!;
      if (den! > cu[8]) cu[8] = den!;
    }
    const k = `${kHd}|${hang}`;
    const ds = nhomDong.get(k);
    const d: Dong = { so: r.so, goc, hd, khach, tu: tu!, den: den!, ct };
    if (ds) ds.push(d);
    else nhomDong.set(k, [d]);
  }

  // Cung hop dong + khach + ma hang xuat hien nhieu dong: neu ke hoach dong sau = con lai dong truoc
  // thi la phan con lai duoc chep tiep (vd th-quanba-26 / TH-QUANBA-26), khong duoc cong ke hoach.
  const hd = [...thongTin.values()];
  const chiSo = new Map(hd.map((h, i) => [`${h[0]}|${h[2]}`, i]));
  const gop = new Map<string, { so_hd: string; khach: string; so_dong: number }>();
  const ct: ChiTiet[] = [];
  for (const ds of nhomDong.values()) {
    const kHd = `${ds[0].hd}|${ds[0].khach}`;
    let x = ds[0].ct;
    for (const { ct: y } of ds.slice(1)) {
      const noiTiep = y[6] === x[8] ? [x, y] : x[6] === y[8] ? [y, x] : null;
      const cong = (i: number) => (x[i] as number) + (y[i] as number);
      const g = (noiTiep?.[0] ?? x).slice() as ChiTiet;
      g[5] = Math.max(x[5], y[5]);
      g[7] = cong(7);
      if (noiTiep) {
        g[8] = noiTiep[1][8];
        g[9] = g[6] - g[7] - g[8];
      } else {
        for (const i of [6, 8, 9, 13]) (g as unknown as number[])[i] = cong(i);
      }
      for (const i of [10, 11, 12]) (g as unknown as number[])[i] = cong(i);
      x = g;
    }
    if (ds.length > 1) {
      const g = gop.get(kHd) ?? { so_hd: ds[0].hd, khach: thongTin.get(kHd)![4], so_dong: 0 };
      g.so_dong++;
      gop.set(kHd, g);
    }
    const moi = x.slice() as ChiTiet;
    moi[0] = chiSo.get(kHd)!;
    ct.push(moi);
  }

  return { ten_file: tenFile, sheet: sheet.ten, ngay: ngayBaoCao(sheet.ten, tenFile), so_dong_file: soDong, hd, ct, so_at: soAt, so_hd_at: hdAt.size, con_at: conAt, gop: [...gop.values()], loi };
}
