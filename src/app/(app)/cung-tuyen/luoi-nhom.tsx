"use client";

import { useState, useTransition } from "react";
import { LienKet as Link } from "@/components/dieu-huong";
import { useRouter } from "next/navigation";
import { Badge, Card } from "@/components/ui";
import { cacNgay, coViTri, KHACH_TOI_THIEU, khuVuc, kmNgay, loaiGhe, MAU, ngayThang, tongTrieu, TRANG_THAI, vuotQuyTac, type NvTuyen } from "@/lib/cung-tuyen";
import { trieuDong } from "@/lib/ke-hoach-thang";
import { duyetTuyen, xepThang } from "./actions";
import ChuThich from "./chu-thich";

const NUT = "cursor-pointer rounded-xl px-3.5 py-2 text-sm font-medium disabled:cursor-default disabled:opacity-50";
const nenO = (v: number) => (v >= 30e6 ? "bg-blue-100" : v >= 10e6 ? "bg-blue-50" : "bg-slate-50");

export default function LuoiNhom({ tuan, nv, lienKet }: { tuan: string; nv: NvTuyen[]; lienKet: Record<string, string> }) {
  const router = useRouter();
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [hoi, setHoi] = useState<"xep" | "duyet" | null>(null);
  const [dang, chay] = useTransition();
  const ngay = cacNgay(tuan);
  // SS dung ten khach chua chia: chi hien thanh hang khi da co tuyen, con lai nhac o phan can xem
  const hang = nv.filter((n) => n.vi_tri !== "SS" || n.ghe.length > 0);
  const ghe = hang.flatMap((n) => n.ghe);
  const daXep = ghe.filter((g) => g.ngay);
  const choDuyet = hang.filter((n) => n.trang_thai !== "da_duyet" && n.ghe.some((g) => g.ngay));
  const xepDuoc = hang.filter((n) => n.co_vi_tri > 0 && n.trang_thai === "nhap");

  const trong = hang.map((n) => ({ ten: n.ten, so: ngay.filter((d) => !n.ghe.some((g) => g.ngay === d.ngay)).length })).filter((x) => x.so > 0);
  const thieuViTri = hang.flatMap((n) => n.ghe.filter((g) => !g.ngay && g.khach && !coViTri(g)).map((g) => `${g.ten} (${n.ten})`));
  const vuot = hang.flatMap((n) => ngay.flatMap((d) => vuotQuyTac(n.ghe.filter((g) => g.ngay === d.ngay)).map((l) => `${n.ten}, ${d.thu.toLowerCase()}: ${l}`)));
  const chuaCo = nv.filter((n) => n.chua_co_tuyen > 0 && n.vi_tri !== "SS").map((n) => `${n.ten} ${n.chua_co_tuyen} khách`);
  const cuaSs = nv.filter((n) => n.vi_tri === "SS" && n.khach_thang > 0 && n.ghe.length === 0);
  const can: [string, string][] = [];
  if (trong.length) can.push([`${trong.reduce((s, x) => s + x.so, 0)} ngày còn trống`, `${trong.map((x) => `${x.ten} ${x.so}`).join(", ")}. Giao thêm khách mở mới vào các ngày này.`]);
  if (thieuViTri.length) can.push([`${thieuViTri.length} khách chưa có vị trí`, `${thieuViTri.join("; ")}. Bổ sung trên Sổ tay.`]);
  if (vuot.length) can.push(["Vượt quy tắc", vuot.join("; ")]);
  if (chuaCo.length) can.push(["Có chỉ tiêu nhưng chưa có trong tuyến tháng", `${chuaCo.join(", ")}. Xếp lại để thêm vào.`]);
  if (cuaSs.length) can.push(["Khách chưa chia cho nhân viên", `${cuaSs.map((n) => `${n.khach_thang} khách đang đứng tên SS ${n.ten}`).join(", ")}, chưa vào tuyến của ai.`]);

  function lam(viec: () => Promise<{ error?: string; so?: number; luot?: number }>, xong: (r: { so?: number; luot?: number }) => string) {
    setBao(null);
    chay(async () => {
      const r = await viec();
      setHoi(null);
      if (r.error) return setBao({ loi: true, t: r.error });
      setBao({ loi: false, t: xong(r) });
      router.refresh();
    });
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {ghe.length ? `Tuần này ${daXep.length}/${ghe.length} lượt ghé đã có ngày, chỉ tiêu tháng của các khách này ${trieuDong(tongTrieu(ghe))} triệu.` : "Tuần này chưa có tuyến."}
        </p>
        <div className="flex flex-wrap gap-2">
          {xepDuoc.length > 0 && (
            <button type="button" disabled={dang} onClick={() => setHoi("xep")} className={`${NUT} border border-slate-200 bg-white text-slate-700 hover:border-slate-300`}>
              {ghe.length ? "Xếp lại tự động" : "Xếp tuyến tháng này"}
            </button>
          )}
          {choDuyet.length > 0 && (
            <button type="button" disabled={dang} onClick={() => setHoi("duyet")} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
              Duyệt cả nhóm
            </button>
          )}
        </div>
      </div>
      {hoi && (
        <div className="mb-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
          <p>
            {hoi === "xep"
              ? `Xếp lại cả tháng cho ${xepDuoc.length} người theo chỉ tiêu mới nhất. Các lần đổi ngày trong tuần còn nháp sẽ mất, khách mở mới đã thêm thì giữ nguyên.`
              : `Duyệt tuyến tuần này của ${choDuyet.map((n) => n.ten).join(", ")}. Duyệt xong nhân viên không tự đổi được.`}
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={dang}
              onClick={() =>
                hoi === "xep"
                  ? lam(() => xepThang(tuan, xepDuoc.map((n) => n.ma)), (r) => `Đã xếp ${r.luot} lượt ghé trong tháng.`)
                  : lam(() => duyetTuyen(tuan, choDuyet.map((n) => n.ma)), (r) => `Đã duyệt tuyến của ${r.so} người.`)
              }
              className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}
            >
              {dang ? "Đang lưu" : hoi === "xep" ? "Xếp lại" : "Duyệt"}
            </button>
            <button type="button" disabled={dang} onClick={() => setHoi(null)} className={`${NUT} text-blue-900 hover:bg-blue-100`}>
              Để sau
            </button>
          </div>
        </div>
      )}
      {bao && (
        <p role="status" className={`mb-3 text-sm ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>
          {bao.t}
        </p>
      )}
      <div className="mb-3">
        <ChuThich to />
      </div>
      <Card padding="p-0" className="overflow-hidden">
        <div className="overflow-x-auto p-4">
          <div className="min-w-[1080px] space-y-2">
            <div className="grid grid-cols-[190px_repeat(6,minmax(0,1fr))] gap-2 text-sm font-semibold text-slate-700">
              <span />
              {ngay.map((d) => (
                <span key={d.ngay} className="px-2.5">
                  {d.thu}, {ngayThang(d.ngay)}
                </span>
              ))}
            </div>
            {hang.map((n) => {
              const co = n.ghe.filter((g) => g.ngay).length;
              return (
                <div key={n.ma} className="grid grid-cols-[190px_repeat(6,minmax(0,1fr))] gap-2">
                  <div className="flex flex-col justify-center gap-1 py-2 pr-2">
                    <Link href={lienKet[n.ma]} className="text-sm font-semibold text-blue-700 hover:underline">
                      {n.ten}
                    </Link>
                    <span className="text-xs text-slate-500">
                      {co}/{n.ghe.length} lượt đã có ngày
                    </span>
                    <span>
                      <Badge tone={TRANG_THAI[n.trang_thai].tone}>{TRANG_THAI[n.trang_thai].ten}</Badge>
                    </span>
                  </div>
                  {ngay.map((d) => {
                    const ds = n.ghe.filter((g) => g.ngay === d.ngay);
                    const url = `${lienKet[n.ma]}&ngay=${d.ngay}`;
                    if (!ds.length)
                      return (
                        <Link key={d.ngay} href={url} className="grid min-h-28 place-items-center rounded-xl border border-dashed border-slate-300 p-2 text-center text-sm font-medium text-slate-500 hover:border-blue-500 hover:text-blue-700">
                          <span>
                            Trống
                            <span className="block text-xs font-normal">thêm mở mới</span>
                          </span>
                        </Link>
                      );
                    const v = tongTrieu(ds);
                    const loi = vuotQuyTac(ds);
                    return (
                      <Link key={d.ngay} href={url} title={ds.map((g) => g.ten).join("\n")} className={`flex min-h-28 flex-col justify-between gap-2 rounded-xl border p-2.5 hover:border-blue-500 ${loi.length ? "border-red-400" : "border-transparent"} ${nenO(v)}`}>
                        <span className="line-clamp-2 text-sm font-medium leading-snug text-slate-900">{khuVuc(ds).slice(0, 2).join(", ") || "Khách mới"}</span>
                        <span className="flex min-h-[18px] flex-wrap items-center gap-1" aria-hidden="true">
                          {ds.map((g) => (
                            <span key={g.id} className={`rounded-full ring-1 ring-white ${g.v >= 10e6 ? "h-[18px] w-[18px]" : "h-[11px] w-[11px]"}`} style={{ background: MAU[loaiGhe(g)].nen }} />
                          ))}
                        </span>
                        <span className="text-xs tabular-nums text-slate-700">
                          <span className="font-semibold text-slate-900">{ds.length} khách</span>, {trieuDong(v)} triệu{ds.length > 1 && `, ${Math.round(kmNgay(ds))} km`}
                          {loi.length > 0 && <span className="block text-red-700">Vượt quy tắc</span>}
                          {ds.length < KHACH_TOI_THIEU && <span className="block text-amber-800">Còn {KHACH_TOI_THIEU - ds.length} chỗ</span>}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Card>
      {ghe.length > 0 && can.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2 tieu-de text-base font-bold text-slate-900">Cần xem trước khi duyệt</h2>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {can.map(([t, n]) => (
              <li key={t} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">{t}</p>
                <p className="mt-0.5 text-sm text-slate-700">{n}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
