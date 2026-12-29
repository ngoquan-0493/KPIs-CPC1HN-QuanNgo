"use client";

import { useMemo, useState } from "react";
import { LienKet as Link } from "@/components/dieu-huong";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { IconChevronDown } from "@/components/icons";
import { ngay, pct, so, tang, taoUrl, toneLoai, trieu, type DongSp, type ThamSo, type ThongTinSp } from "@/lib/ke-hoach-2027";
import QuayLai from "./quay-lai";

// Thong tin san pham: hien o tab Tong quan khi chon 1 san pham hoac tu khoa chi khop san pham.
// So lieu tung dong lay tu RPC kh27_thong_tin_sp (view v_kh27); o day chi cong don theo tinh / SS / kenh / nhan vien.
// Mau: 2026 xam, 2027 xanh chu dao, dung thong nhat cho moi bieu do trong trang.

const TD = "whitespace-nowrap px-3 py-2 text-right tabular-nums";
const TOI_DA = 60;

/** % so voi 2026; lech duoi 0,5% coi nhu khong doi (do lam tron san luong). */
const giam = (moi: number, cu: number) => cu > 0 && moi / cu - 1 <= -0.005;
const chenh = (moi: number, cu: number) => (cu > 0 ? (Math.abs(moi / cu - 1) < 0.005 ? "0%" : tang(moi, cu)) : moi > 0 ? "Mới" : "–");

type Tong = { k26: number; k27: number; giu: number; sl26: number; uoc: number; mt: number; dt26: number; du: number; md: number; dtn: number };

function cong(ds: DongSp[]): Tong {
  const a = new Set<string>();
  const b = new Set<string>();
  const t = { sl26: 0, uoc: 0, mt: 0, dt26: 0, du: 0, md: 0, dtn: 0 };
  for (const r of ds) {
    if (r.sl26 > 0) a.add(r.kh);
    if (r.mt > 0) b.add(r.kh);
    // Dong gop C-GOP tinh bang trieu dong, khong phai san luong.
    if (r.sp !== "C-GOP") {
      t.sl26 += r.sl26;
      t.uoc += r.uoc;
      t.mt += r.mt;
    }
    t.dt26 += r.dt26;
    t.du += r.du;
    t.md += r.md;
    t.dtn += r.dtn;
  }
  return { ...t, k26: a.size, k27: b.size, giu: [...a].filter((k) => b.has(k)).length };
}

const CACH = [
  { key: "tinh", nhan: "Tỉnh", ma: (r: DongSp) => r.tinh, ten: (r: DongSp) => (r.tinh === "?" ? "Chưa rõ tỉnh" : r.tinh) },
  { key: "ss", nhan: "Nhóm SS", ma: (r: DongSp) => r.ss ?? "", ten: (r: DongSp) => r.ten_ss ?? "Chưa rõ nhóm" },
  { key: "kenh", nhan: "Kênh", ma: (r: DongSp) => r.kenh ?? "", ten: (r: DongSp) => r.kenh ?? "Chưa rõ kênh" },
  { key: "nv", nhan: "Nhân viên", ma: (r: DongSp) => r.nv ?? "", ten: (r: DongSp) => r.ten_nv ?? "Chưa có" },
] as const;
type KhoaCach = (typeof CACH)[number]["key"];

function gom(ds: DongSp[], ma: (r: DongSp) => string, ten: (r: DongSp) => string) {
  const m = new Map<string, DongSp[]>();
  for (const r of ds) {
    const k = ma(r);
    const c = m.get(k);
    if (c) c.push(r);
    else m.set(k, [r]);
  }
  return [...m.entries()].map(([k, d]) => ({ ma: k, ten: ten(d[0]), ds: d, t: cong(d) })).sort((x, y) => y.t.md - x.t.md || y.t.du - x.t.du);
}

function Thanh({ v, max, nam }: { v: number; max: number; nam: 2026 | 2027 }) {
  return (
    <span className="block h-2 w-full" aria-hidden="true">
      <span className={`block h-2 rounded-r ${nam === 2026 ? "bg-slate-300" : "bg-blue-700"}`} style={{ width: `${max > 0 ? Math.max((v / max) * 100, v > 0 ? 1 : 0) : 0}%` }} />
    </span>
  );
}

function ChuThich() {
  return (
    <span className="flex gap-4 text-xs text-slate-600">
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />
        2026 ước cả năm
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-blue-700" />
        Kế hoạch 2027
      </span>
    </span>
  );
}

function SoSanh({ nhan, a, b, dv, dinh, ghi }: { nhan: string; a: number; b: number; dv?: string; dinh: (v: number) => string; ghi: string }) {
  const max = Math.max(a, b);
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm font-medium text-slate-600">{nhan}</p>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-2xl font-bold tabular-nums text-slate-900">{dinh(b)}</span>
        {dv && <span className="text-sm text-slate-600">{dv}</span>}
        <span className={`text-sm font-semibold tabular-nums ${giam(b, a) ? "text-red-700" : "text-blue-700"}`}>{chenh(b, a)}</span>
      </p>
      <div className="mt-3 grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-2 gap-y-1.5 text-xs text-slate-600">
        <span>2026</span>
        <Thanh v={a} max={max} nam={2026} />
        <span className="text-right tabular-nums">{dinh(a)}</span>
        <span>2027</span>
        <Thanh v={b} max={max} nam={2027} />
        <span className="text-right font-semibold tabular-nums text-slate-900">{dinh(b)}</span>
      </div>
      <p className="mt-3 text-xs text-slate-600">{ghi}</p>
    </div>
  );
}

/** Doanh thu 2027 tang giam do nhom khach nao: chenh lech 2027 - 2026 theo xu huong mua. */
function NguonThayDoi({ ds, t }: { ds: DongSp[]; t: Tong }) {
  const loai = gom(ds, (r) => r.loai, (r) => r.loai)
    .map((g) => ({ ...g, lech: g.t.md - g.t.du }))
    .filter((g) => Math.abs(g.lech) >= 0.05)
    .sort((a, b) => b.lech - a.lech);
  const max = Math.max(...loai.map((g) => Math.abs(g.lech)), 0.0001);
  const lech = t.md - t.du;
  return (
    <Card>
      <SectionHeading
        title="Doanh thu 2027 thay đổi từ đâu"
        description={Math.abs(lech) < 0.05 ? "Bằng mức 2026 ước cả năm." : `${lech > 0 ? "Tăng" : "Giảm"} ${trieu(Math.abs(lech))} triệu so với 2026, chia theo xu hướng mua của khách.`}
      />
      {loai.length === 0 && <p className="text-sm text-slate-500">Không có nhóm khách nào thay đổi.</p>}
      <ul className="space-y-2.5">
        {loai.map((g) => (
          <li key={g.ma} className="grid grid-cols-[6.5rem_1fr_5rem] items-center gap-2 text-sm sm:grid-cols-[9.5rem_1fr_5.5rem]" title={`${g.ten}: 2026 ${trieu(g.t.du)} triệu, 2027 ${trieu(g.t.md)} triệu`}>
            <span className="text-slate-700">
              {g.ten}
              <span className="block text-xs text-slate-500">{so(new Set(g.ds.map((r) => r.kh)).size)} khách</span>
            </span>
            <span className="grid grid-cols-2" aria-hidden="true">
              <span className="flex h-3 justify-end border-r border-slate-400">{g.lech < 0 && <span className="h-3 rounded-l bg-red-500" style={{ width: `${(-g.lech / max) * 100}%` }} />}</span>
              <span className="h-3">{g.lech > 0 && <span className="block h-3 rounded-r bg-blue-700" style={{ width: `${(g.lech / max) * 100}%` }} />}</span>
            </span>
            <span className="text-right font-semibold tabular-nums text-slate-900">
              {g.lech > 0 ? "+" : ""}
              {trieu(g.lech)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function TheoQuy({ ds }: { ds: DongSp[] }) {
  const q = [0, 1, 2, 3].map((i) => ({
    sl: ds.reduce((s, r) => s + (r.sp === "C-GOP" ? 0 : (r.q[i] ?? 0)), 0),
    dt: ds.reduce((s, r) => s + ((r.q[i] ?? 0) * r.gia) / 1e6, 0),
  }));
  const max = Math.max(...q.map((x) => x.dt), 0.0001);
  return (
    <Card className="flex flex-col">
      <SectionHeading title="Kế hoạch 2027 theo quý" description="Doanh thu, triệu đồng. Dưới mỗi cột là sản lượng." />
      <div className="mt-auto grid grid-cols-4 gap-3 text-center">
        {q.map((x, i) => (
          <div key={i}>
            <div className="flex h-44 flex-col items-center justify-end">
              <span className="mb-1 text-sm font-semibold tabular-nums text-slate-900">{trieu(x.dt)}</span>
              <span className="w-full max-w-14 rounded-t bg-blue-700" style={{ height: `${(x.dt / max) * 82}%` }} aria-hidden="true" />
            </div>
            <p className="border-t border-slate-300 pt-1.5 text-sm font-medium text-slate-700">Quý {i + 1}</p>
            <p className="text-xs tabular-nums text-slate-600">SL {so(x.sl)}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function DanhSach({ tieuDe, moTa, ds, trong, url, cot, tenSp }: { tieuDe: string; moTa: string; ds: DongSp[]; trong: string; url: (t: Record<string, string>) => string; cot: "md" | "giam"; tenSp: Map<string, string> | null }) {
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="px-5 pt-4">
        <SectionHeading title={tieuDe} description={moTa} />
      </div>
      {ds.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-slate-500">{trong}</p>
      ) : (
        <ul>
          {ds.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-3 border-t border-slate-100 px-5 py-2.5 text-sm">
              <span className="min-w-0">
                <Link href={url({ khach: r.kh, tab: "chi-tiet" })} className="font-medium text-blue-700 hover:underline">
                  {r.ten ?? r.kh}
                </Link>
                <span className="block text-xs text-slate-500">
                  {[tenSp?.get(r.sp), r.tinh === "?" ? null : r.tinh, r.kenh, r.ten_nv].filter(Boolean).join(", ")}
                  {cot === "giam" && r.cuoi && `, mua cuối ${ngay(r.cuoi)}`}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="font-semibold tabular-nums text-slate-900">{trieu(cot === "md" ? r.md : r.du)} triệu</span>
                <span className="mt-0.5 block">
                  {cot === "giam" && r.mt <= 0 ? <Badge tone="danger">Chưa có mục tiêu 2027</Badge> : <Badge tone={toneLoai(r.loai)}>{r.loai}</Badge>}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function DiemBan({ ds, t, sp, tenSp, coSo }: { ds: DongSp[]; t: Tong; sp: ThamSo; tenSp: Map<string, string> | null; coSo: boolean }) {
  const [cach, setCach] = useState<KhoaCach>("tinh");
  const [mo, setMo] = useState<string | null>(null);
  const c = CACH.find((x) => x.key === cach)!;
  const nhom = useMemo(() => gom(ds, c.ma, c.ten), [ds, c]);
  const max = Math.max(...nhom.flatMap((g) => [g.t.du, g.t.md]), 0.0001);
  const url = taoUrl(sp);
  const tu = url({}).split("?")[1] ?? "";
  const soCot = coSo ? 10 : 9;
  const oSo = (x: Tong, dam?: boolean) => (
    <>
      <td className={TD}>{so(x.uoc)}</td>
      <td className={`${TD} font-semibold text-slate-900`}>{so(x.mt)}</td>
      <td className={TD}>{trieu(x.du)}</td>
      <td className={`${TD} font-semibold text-slate-900`}>{trieu(x.md)}</td>
      <td className={`${TD} ${giam(x.md, x.du) ? "text-red-700" : ""}`}>{chenh(x.md, x.du)}</td>
      {coSo && <td className={TD}>{trieu(x.dtn)}</td>}
      <td className="w-56 min-w-40 px-3 py-2">
        {!dam && (
          <span className="block space-y-1">
            <Thanh v={x.du} max={max} nam={2026} />
            <Thanh v={x.md} max={max} nam={2027} />
          </span>
        )}
      </td>
    </>
  );
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="tieu-de text-base font-bold text-slate-900">Điểm bán theo</h2>
          <div className="thanh-tab" role="group" aria-label="Cách phân loại điểm bán">
            {CACH.map((x) => (
              <button
                key={x.key}
                type="button"
                aria-pressed={x.key === cach}
                onClick={() => {
                  setCach(x.key);
                  setMo(null);
                }}
                className={`tab cursor-pointer ${x.key === cach ? "dang-chon" : ""}`}
              >
                {x.nhan}
              </button>
            ))}
          </div>
        </div>
        <ChuThich />
      </div>
      <div className="overflow-x-auto">
        <table className="co-dinh w-full text-sm">
          <thead className="text-xs">
            <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-right">
              <th className="!text-left">{c.nhan}</th>
              <th>Khách 2026</th>
              <th>Khách 2027</th>
              <th>SL 2026 ước</th>
              <th>SL 2027</th>
              <th>DT 2026 ước</th>
              <th>DT 2027</th>
              <th>So 2026</th>
              {coSo && <th>Đã bán 2027</th>}
              <th className="!text-left">Doanh thu (triệu)</th>
            </tr>
          </thead>
          <tbody>
            {nhom.flatMap((g) => {
              const dangMo = mo === g.ma;
              const hang = [
                <tr key={g.ma} className={`border-t border-slate-200 text-slate-700 ${dangMo ? "!bg-blue-50" : "hover:!bg-slate-50"}`}>
                  <td className="min-w-48 px-3 py-2">
                    <button type="button" aria-expanded={dangMo} onClick={() => setMo(dangMo ? null : g.ma)} className="flex w-full cursor-pointer items-center gap-2 text-left font-medium text-blue-700 hover:underline">
                      <IconChevronDown className={`h-4 w-4 shrink-0 transition-transform ${dangMo ? "" : "-rotate-90"}`} />
                      {g.ten}
                    </button>
                    <p className="pl-6 text-xs text-slate-500">{pct(t.md ? g.t.md / t.md : null)} doanh thu 2027</p>
                  </td>
                  <td className={TD}>{so(g.t.k26)}</td>
                  <td className={`${TD} font-semibold text-slate-900`}>{so(g.t.k27)}</td>
                  {oSo(g.t)}
                </tr>,
              ];
              if (!dangMo) return hang;
              const link = url({ [cach]: g.ma, ...(cach === "ss" ? { nv: "" } : {}), tab: "chi-tiet", tu });
              for (const r of g.ds.slice(0, TOI_DA))
                hang.push(
                  <tr key={`${g.ma}|${r.id}`} className="border-t border-slate-100 text-slate-700">
                    <td className="min-w-48 max-w-96 py-2 pl-9 pr-3">
                      <Link href={url({ khach: r.kh, tab: "chi-tiet", tu })} className="text-slate-900 hover:underline">
                        {r.ten ?? r.kh}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {[tenSp?.get(r.sp), cach !== "tinh" && r.tinh !== "?" ? r.tinh : null, cach !== "kenh" ? r.kenh : null, cach !== "nv" ? r.ten_nv : null].filter(Boolean).join(", ")}
                      </p>
                    </td>
                    <td colSpan={2} className="px-3 py-2 text-right">
                      <Badge tone={toneLoai(r.loai)}>{r.loai}</Badge>
                    </td>
                    {oSo(cong([r]))}
                  </tr>,
                );
              hang.push(
                <tr key={`${g.ma}|them`} className="border-t border-slate-100">
                  <td colSpan={soCot} className="py-2.5 pl-9 pr-3 text-sm text-slate-600">
                    {g.ds.length > TOI_DA && `Đang hiện ${TOI_DA} trên ${so(g.ds.length)} dòng lớn nhất. `}
                    <Link href={link} className="font-medium text-blue-700 hover:underline">
                      Mở {g.ten} trong Kế hoạch chi tiết để sửa
                    </Link>
                  </td>
                </tr>,
              );
              return hang;
            })}
            <tr className="border-t border-slate-200 !bg-slate-50 font-semibold text-slate-900">
              <td className="px-3 py-2">Tổng</td>
              <td className={TD}>{so(t.k26)}</td>
              <td className={TD}>{so(t.k27)}</td>
              {oSo(t, true)}
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function ThongTinSanPham({ tt, sp, coSo, ngayDl }: { tt: ThongTinSp; sp: ThamSo; coSo: boolean; ngayDl: string | null }) {
  const soDong = tt.ds?.length ?? 0;
  const ds = useMemo(() => (tt.ds ?? []).filter((r) => r.sl26 > 0 || r.mt > 0), [tt.ds]);
  const t = useMemo(() => cong(ds), [ds]);
  const dsSp = tt.sp ?? [];
  const nhieu = dsSp.length > 1;
  const theoSp = useMemo(() => gom(ds, (r) => r.sp, (r) => r.sp), [ds]);
  const tenSp = useMemo(() => (nhieu ? new Map((tt.sp ?? []).map((s) => [s.ma, s.ten])) : null), [nhieu, tt.sp]);
  const url = taoUrl(sp);
  const tu = url({}).split("?")[1] ?? "";
  const an = soDong - ds.length;
  const moMoi = t.k27 - t.giu;
  const boLai = t.k26 - t.giu;
  const binhQuan = (sl: number, k: number) => (k ? sl / k : 0);
  const mot = dsSp[0];
  const urlTu = (thay: Record<string, string>) => url({ ...thay, tu });
  const maxSp = Math.max(...theoSp.flatMap((g) => [g.t.du, g.t.md]), 0.0001);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-[1_1_24rem] flex-wrap items-baseline gap-x-3 gap-y-2">
          <QuayLai sp={sp} />
          <h2 className="tieu-de text-xl font-bold text-slate-900">{nhieu ? `${so(dsSp.length)} sản phẩm khớp "${sp.q}"` : (mot?.ten ?? sp.sp)}</h2>
          {!nhieu && mot && (
            <p className="text-sm text-slate-600">
              Mã {mot.ma}, nhóm {mot.nhom}, giá chưa VAT {mot.gia ? `${so(mot.gia)} đồng` : "chưa nhập"}
            </p>
          )}
        </div>
        <Link href={urlTu({ tab: "chi-tiet" })} className="rounded-xl bg-blue-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800">
          Mở Kế hoạch chi tiết để sửa
        </Link>
      </div>

      {dsSp.some((s) => s.gop) && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {nhieu ? `Có ${so(dsSp.filter((s) => s.gop).length)} sản phẩm` : "Sản phẩm này"} thuộc phần nhóm C gộp. Phần đã gộp nằm chung ở dòng C-GOP, nên số dưới đây có thể thấp hơn thực tế.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SoSanh nhan="Số khách hàng" a={t.k26} b={t.k27} dinh={so} dv="khách" ghi={`Giữ ${so(t.giu)} khách, thêm ${so(moMoi)} khách mới${boLai ? `, ${so(boLai)} khách đã mua 2026 chưa có mục tiêu 2027` : ""}`} />
        <SoSanh nhan="Sản lượng" a={t.uoc} b={t.mt} dinh={so} ghi={`Đã bán ${so(t.sl26)} đến ${ngay(ngayDl)}`} />
        <SoSanh nhan="Doanh thu" a={t.du} b={t.md} dinh={trieu} dv="triệu" ghi={coSo ? `Đã bán 2027: ${trieu(t.dtn)} triệu, đạt ${pct(t.md ? t.dtn / t.md : null)}` : `Đã bán ${trieu(t.dt26)} triệu đến ${ngay(ngayDl)}`} />
        <SoSanh nhan="Sản lượng bình quân mỗi khách" a={binhQuan(t.uoc, t.k26)} b={binhQuan(t.mt, t.k27)} dinh={so} ghi="Cho biết kế hoạch dựa vào thêm khách hay bán thêm ở mỗi khách" />
      </div>

      {nhieu && (
        <Card padding="p-0" className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
            <h2 className="tieu-de text-base font-bold text-slate-900">So sánh các sản phẩm</h2>
            <ChuThich />
          </div>
          <div className="overflow-x-auto">
            <table className="co-dinh w-full text-sm">
              <thead className="text-xs">
                <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-right">
                  <th className="!text-left">Sản phẩm</th>
                  <th>Khách 2026</th>
                  <th>Khách 2027</th>
                  <th>SL 2026 ước</th>
                  <th>SL 2027</th>
                  <th>DT 2026 ước</th>
                  <th>DT 2027</th>
                  <th>So 2026</th>
                  <th className="!text-left">Doanh thu (triệu)</th>
                </tr>
              </thead>
              <tbody>
                {theoSp.map((g) => (
                  <tr key={g.ma} className="border-t border-slate-100 text-slate-700 hover:!bg-slate-50">
                    <td className="min-w-60 px-3 py-2">
                      <Link href={urlTu({ sp: g.ma, q: "" })} className="font-medium text-blue-700 hover:underline">
                        {tenSp?.get(g.ma) ?? g.ma}
                      </Link>
                      <p className="text-xs text-slate-500">{g.ma}</p>
                    </td>
                    <td className={TD}>{so(g.t.k26)}</td>
                    <td className={`${TD} font-semibold text-slate-900`}>{so(g.t.k27)}</td>
                    <td className={TD}>{so(g.t.uoc)}</td>
                    <td className={`${TD} font-semibold text-slate-900`}>{so(g.t.mt)}</td>
                    <td className={TD}>{trieu(g.t.du)}</td>
                    <td className={`${TD} font-semibold text-slate-900`}>{trieu(g.t.md)}</td>
                    <td className={`${TD} ${giam(g.t.md, g.t.du) ? "text-red-700" : ""}`}>{chenh(g.t.md, g.t.du)}</td>
                    <td className="w-56 min-w-40 space-y-1 px-3 py-2">
                      <Thanh v={g.t.du} max={maxSp} nam={2026} />
                      <Thanh v={g.t.md} max={maxSp} nam={2027} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <DiemBan ds={ds} t={t} sp={sp} tenSp={tenSp} coSo={coSo} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <NguonThayDoi ds={ds} t={t} />
        <TheoQuy ds={ds} />
        <DanhSach tieuDe="Điểm bán lớn nhất 2027" moTa="Xếp theo doanh thu kế hoạch 2027." ds={ds.filter((r) => r.md > 0).slice(0, 8)} trong="Chưa có điểm bán nào có mục tiêu." url={urlTu} cot="md" tenSp={tenSp} />
        <DanhSach
          tieuDe="Điểm bán cần chú ý"
          moTa="Đang giảm, ngừng mua, hoặc đã mua 2026 mà chưa có mục tiêu 2027. Xếp theo doanh thu 2026."
          ds={ds
            .filter((r) => r.loai === "Giảm" || r.loai === "Ngừng mua" || (r.sl26 > 0 && r.mt <= 0))
            .sort((a, b) => b.du - a.du)
            .slice(0, 8)}
          trong="Không có điểm bán nào cần chú ý."
          url={urlTu}
          cot="giam"
          tenSp={tenSp}
        />
      </div>

      <p className="text-xs text-slate-500">
        Doanh thu chưa VAT, đơn vị triệu đồng. Năm 2026 là số ước cả năm, tính từ dữ liệu bán đến {ngay(ngayDl)}.
        {an > 0 && ` Không tính ${so(an)} dòng chưa bán năm 2026 và chưa có mục tiêu 2027; xem các dòng này ở Kế hoạch chi tiết.`}
      </p>
    </div>
  );
}
