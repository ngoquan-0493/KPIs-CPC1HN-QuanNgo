"use client";

import { useState } from "react";
import { LienKet as Link } from "@/components/dieu-huong";
import { Badge, Card } from "@/components/ui";
import { so } from "@/lib/ke-hoach-2027";
import { trangThaiKeHoach, trieuDong, type NvThang } from "@/lib/ke-hoach-thang";

// Moi nguoi mot thanh: chi tieu chia theo loai viec, vach dung la muc Ke hoach 2027 can cho thang.
// Chon mot loai viec thi chi con loai do, ty le tinh lai de so giua cac nguoi.

type Loai = "den_han" | "tre" | "lan2" | "thau" | "mo_moi" | "khac";
const LOAI: { ma: Loai; ten: string; mau: string }[] = [
  { ma: "den_han", ten: "Đến hạn mua lại", mau: "bg-blue-800" },
  { ma: "tre", ten: "Trễ nhịp", mau: "bg-amber-500" },
  { ma: "lan2", ten: "Mua lần 2", mau: "bg-blue-300" },
  { ma: "thau", ten: "Gọi hàng thầu", mau: "bg-[#94a3b8]" },
  { ma: "mo_moi", ten: "Mở mới", mau: "bg-blue-500" },
  { ma: "khac", ten: "Lặp đơn quản lý thêm", mau: "bg-slate-300" },
];

function giaTri(n: NvThang, l: Loai): number {
  if (l !== "khac") return n[l];
  // Dong lap don quan ly tu them khong co tinh trang nen khong nam trong 5 loai tren. Bo qua lech do lam tron.
  const du = n.dt - n.den_han - n.tre - n.lan2 - n.thau - n.mo_moi;
  return du > 1000 ? du : 0;
}
const cong = (ds: NvThang[], f: (n: NvThang) => number) => ds.reduce((s, n) => s + f(n), 0);
const phanTram = (a: number, b: number) => (b > 0 ? `${so(Math.round((a / b) * 100))}%` : "–");
const mauPt = (a: number, b: number) => (b <= 0 ? "text-slate-500" : a / b < 0.6 ? "text-amber-700" : a / b >= 0.9 ? "text-emerald-700" : "text-slate-900");
const COT = "grid grid-cols-[7.5rem_minmax(0,1fr)_3.5rem] items-center gap-x-3 sm:grid-cols-[12.5rem_minmax(0,1fr)_3rem_4rem]";

function SoTong({ v, nhan, canhBao }: { v: string; nhan: string; canhBao?: boolean }) {
  return (
    <div>
      <p className={`text-xl font-semibold tabular-nums ${canhBao ? "text-amber-700" : "text-slate-900"}`}>{v}</p>
      <p className="text-xs text-slate-500">{nhan}</p>
    </div>
  );
}

export default function BieuDoNhom({ nv, lienKet }: { nv: NvThang[]; lienKet: Record<string, string> }) {
  const [chon, setChon] = useState<Loai | "">("");
  const nhom = [...new Map(nv.map((n) => [n.ma_ss, n.ten_ss ?? n.ma_ss])).entries()];
  const dk = cong(nv, (n) => n.dk);
  const kh = cong(nv, (n) => n.ke_hoach);
  const dt = cong(nv, (n) => n.dt);
  const cuaSs = cong(nv, (n) => (n.vi_tri === "SS" ? n.dt : 0));
  const loai = LOAI.map((l) => ({ ...l, tong: cong(nv, (n) => giaTri(n, l.ma)) })).filter((l) => l.tong > 0);
  const hien = chon ? loai.filter((l) => l.ma === chon) : loai;
  const dai = (n: NvThang) => hien.reduce((s, l) => s + giaTri(n, l.ma), 0);
  const max = Math.max(1, ...nv.map((n) => (chon ? dai(n) : Math.max(dai(n), n.ke_hoach)))) * 1.02;
  const rong = (v: number) => `${(v / max) * 100}%`;

  return (
    <>
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
          <div className="min-w-0 flex-1 basis-80">
            <p className="text-sm text-slate-600" title="Theo tỷ lệ ra đơn thật của tháng 10 và 11/2026. Chưa gồm việc mở mới.">
              <span className="mr-1.5 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">{trieuDong(dk)}</span>
              triệu dự kiến đạt trên {trieuDong(kh)} triệu của Kế hoạch 2027, bằng {phanTram(dk, kh)}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
              <div className="h-full bg-blue-800" style={{ width: `${kh > 0 ? Math.min(100, (dk / kh) * 100) : 0}%` }} />
            </div>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <SoTong v={trieuDong(dt)} nhan="triệu chỉ tiêu giao" />
            <SoTong v={so(cong(nv, (n) => n.khach))} nhan="lượt khách, tính theo từng người" />
            <SoTong v={so(cong(nv, (n) => n.giao))} nhan="dòng việc" />
            {cuaSs > 0 && <SoTong v={trieuDong(cuaSs)} nhan="triệu còn đứng tên SS" canhBao />}
          </div>
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Loại việc">
        {[{ ma: "" as const, ten: "Tất cả", mau: "", tong: dt }, ...loai].map((l) => (
          <button
            key={l.ma || "tat-ca"}
            type="button"
            aria-pressed={chon === l.ma}
            onClick={() => setChon(l.ma)}
            className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm transition-colors ${chon === l.ma ? "border-blue-700 bg-blue-50 font-medium text-blue-900" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}
          >
            {l.mau && <span aria-hidden="true" className={`h-3 w-3 rounded-sm ${l.mau}`} />}
            {l.ten}
            <span className="tabular-nums text-slate-500">{trieuDong(l.tong)}</span>
          </button>
        ))}
        <p className="min-w-0 flex-[1_1_20rem] pl-1 text-xs text-slate-600">
          {chon ? "Đơn vị triệu đồng. Thanh chỉ còn loại việc đang chọn." : "Đơn vị triệu đồng. Vạch đen là mức Kế hoạch 2027 cần trong tháng. Bấm một loại việc để chỉ xem loại đó."}
        </p>
      </div>

      <div className={`grid items-start gap-4 ${nhom.length > 1 ? "xl:grid-cols-2" : ""}`}>
        {nhom.map(([m, t]) => {
          const g = nv.filter((n) => n.ma_ss === m).sort((a, b) => Number(a.vi_tri === "SS") - Number(b.vi_tri === "SS") || (chon ? dai(b) - dai(a) : b.ke_hoach - a.ke_hoach));
          const gdk = cong(g, (n) => n.dk);
          const gkh = cong(g, (n) => n.ke_hoach);
          return (
            <Card key={m}>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="tieu-de text-lg font-bold text-slate-900">Nhóm {t}</h2>
                <p className="text-sm tabular-nums text-slate-600">
                  {chon ? (
                    <>Chỉ tiêu {trieuDong(cong(g, dai))} triệu</>
                  ) : (
                    <>
                      Dự kiến {trieuDong(gdk)} / {trieuDong(gkh)} triệu, <span className={`font-semibold ${mauPt(gdk, gkh)}`}>{phanTram(gdk, gkh)}</span>
                    </>
                  )}
                </p>
              </div>
              <div className={`${COT} pb-1 text-right text-xs text-slate-500`} aria-hidden="true">
                <span />
                <span />
                <span className="hidden sm:block">{chon ? "" : "Khách"}</span>
                <span>{chon ? "Triệu" : "Dự kiến"}</span>
              </div>
              <ul>
                {g.map((n) => {
                  const laSs = n.vi_tri === "SS";
                  const tt = trangThaiKeHoach(n);
                  const moTa = [...hien.filter((l) => giaTri(n, l.ma) > 0).map((l) => `${l.ten} ${trieuDong(giaTri(n, l.ma))}`), ...(chon ? [] : [`Kế hoạch 2027 ${trieuDong(n.ke_hoach)}`, `Dự kiến đạt ${trieuDong(n.dk)}`])].join(", ");
                  return (
                    <li key={n.ma} className={`${COT} min-h-10 border-t border-slate-100 py-1`}>
                      <div className="min-w-0">
                        <Link href={lienKet[n.ma]} title={n.ten} className={`block truncate text-sm font-medium hover:underline ${laSs ? "text-amber-700" : "text-blue-700"}`}>
                          {laSs ? "SS và chưa chia" : n.ten}
                        </Link>
                        {(n.cho > 0 || n.duyet > 0) && <Badge tone={tt.tone}>{tt.ten}</Badge>}
                      </div>
                      <div className="relative h-[18px]" role="img" aria-label={moTa || "Chưa có việc"} title={moTa || "Chưa có việc"}>
                        <div className="absolute inset-y-0 left-0 flex w-full gap-px">
                          {hien.map((l) => {
                            const v = giaTri(n, l.ma);
                            return v > 0 ? <div key={l.ma} className={`h-full first:rounded-l last:rounded-r ${l.mau}`} style={{ width: rong(v) }} /> : null;
                          })}
                        </div>
                        {!chon && n.ke_hoach > 0 && <div className="absolute -inset-y-1 w-0.5 bg-slate-900 ring-1 ring-white" style={{ left: rong(n.ke_hoach) }} />}
                      </div>
                      <span className="hidden text-right text-sm tabular-nums text-slate-500 sm:block">{chon ? "" : so(n.khach)}</span>
                      <span className={`text-right text-sm font-semibold tabular-nums ${chon ? "text-slate-900" : mauPt(n.dk, n.ke_hoach)}`}>{chon ? trieuDong(dai(n)) : phanTram(n.dk, n.ke_hoach)}</span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
    </>
  );
}
