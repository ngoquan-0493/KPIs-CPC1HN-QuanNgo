"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, SectionHeading } from "@/components/ui";
import type { LichSu, ThietLap } from "@/lib/ke-hoach-2027";
import { luuSanPham, suaThietLap } from "./actions";
import LichSuBang from "./lich-su";

const TU_TINH = ["ngay_chot", "so_dong_th", "he_so_nam", "moc_ngung", "nam_thuc_hien"];
const PHAN_TRAM = ["nguong_cham", "nguong_nguy_co", "ty_trong_q1", "ty_trong_q2", "ty_trong_q3", "ty_trong_q4", "nguong_da", "tang_thau", "ty_le_thau_moi", "ty_le_da", "muc_tieu"];
const O = "rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const hien = (t: ThietLap) => (PHAN_TRAM.includes(t.khoa) ? String(Math.round(Number(t.gia_tri) * 1e6) / 1e4).replace(".", ",") : t.gia_tri);

function DongTl({ t }: { t: ThietLap }) {
  const router = useRouter();
  const [v, setV] = useState(hien(t));
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, chay] = useTransition();
  const pt = PHAN_TRAM.includes(t.khoa);
  const khoa = TU_TINH.includes(t.khoa);
  function luu() {
    if (v === hien(t)) return;
    let gt = v.trim().replace(",", ".");
    if (pt) {
      if (!gt || !Number.isFinite(Number(gt))) return setLoi("Phải là số");
      gt = String(Math.round(Number(gt) * 1e8) / 1e10);
    }
    chay(async () => {
      const r = await suaThietLap(t.khoa, gt);
      setLoi(r.error ?? null);
      if (r.error) setV(hien(t));
      else router.refresh();
    });
  }
  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-100 py-2 text-sm first:border-0">
      <span className="text-slate-700">
        {t.nhan}
        {loi && <span className="block text-xs text-red-600">{loi}</span>}
      </span>
      {khoa ? (
        <span className="tabular-nums text-slate-400">{t.khoa === "he_so_nam" ? Number(t.gia_tri).toFixed(4).replace(".", ",") : t.gia_tri}</span>
      ) : (
        <span className="flex items-center gap-1.5">
          <input aria-label={t.nhan} type={t.kieu === "ngay" ? "date" : "text"} inputMode="decimal" value={v} disabled={dang} onChange={(e) => setV(e.target.value)} onBlur={luu} className={`${O} w-36 text-right tabular-nums`} />
          <span className="w-4 text-slate-400">{pt ? "%" : ""}</span>
        </span>
      )}
    </div>
  );
}

function ThemSanPham() {
  const router = useRouter();
  const [s, setS] = useState({ ma: "", ten: "", nhom: "B", gia: "" });
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [dang, chay] = useTransition();
  return (
    <Card>
      <SectionHeading title="Thêm sản phẩm vào kế hoạch" />
      <div className="grid gap-2 sm:grid-cols-2">
        <input className={O} placeholder="Mã sản phẩm" aria-label="Mã sản phẩm" value={s.ma} onChange={(e) => setS({ ...s, ma: e.target.value })} />
        <input className={O} placeholder="Giá chưa VAT" aria-label="Giá chưa VAT" inputMode="decimal" value={s.gia} onChange={(e) => setS({ ...s, gia: e.target.value })} />
        <input className={`${O} sm:col-span-2`} placeholder="Tên sản phẩm" aria-label="Tên sản phẩm" value={s.ten} onChange={(e) => setS({ ...s, ten: e.target.value })} />
        <select className={O} aria-label="Nhóm sản phẩm" value={s.nhom} onChange={(e) => setS({ ...s, nhom: e.target.value })}>
          <option value="A">Nhóm A</option>
          <option value="B">Nhóm B</option>
          <option value="C">Nhóm C</option>
        </select>
        <button
          type="button"
          disabled={dang}
          onClick={() => {
            const t = s.gia.trim();
            const g = t ? Number(/^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t.replace(",", ".")) : null;
            if (g != null && !Number.isFinite(g)) return setBao({ loi: true, t: "Giá phải là số" });
            chay(async () => {
              const r = await luuSanPham({ ma: s.ma, ten: s.ten, nhom: s.nhom, gia: g });
              if (r.error) return setBao({ loi: true, t: r.error });
              setBao({ loi: false, t: `Đã lưu ${s.ten}` });
              setS({ ma: "", ten: "", nhom: "B", gia: "" });
              router.refresh();
            });
          }}
          className="cursor-pointer rounded-xl bg-blue-700 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
        >
          Lưu sản phẩm
        </button>
      </div>
      {bao && <p className={`mt-2 text-sm ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>{bao.t}</p>}
    </Card>
  );
}

export default function ThietLapTab({ tl, ls }: { tl: ThietLap[]; ls: LichSu[] }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,480px)_1fr]">
      <div className="space-y-5">
        <Card>
          <SectionHeading title="Cách tính mục tiêu" description="Sửa xong toàn bộ kế hoạch tính lại" />
          {tl.map((t) => (
            <DongTl key={`${t.khoa}|${t.gia_tri}`} t={t} />
          ))}
        </Card>
        <ThemSanPham />
      </div>
      <LichSuBang ls={ls} />
    </div>
  );
}
