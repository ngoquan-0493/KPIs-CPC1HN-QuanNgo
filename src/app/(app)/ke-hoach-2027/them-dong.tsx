"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";
import { KENH, type KetQuaTim, type Nv } from "@/lib/ke-hoach-2027";
import { themDong, themKhach, tim } from "./actions";

const O = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
const NHAN = "mb-1 block text-xs font-medium text-slate-500";

export function OTim({ loai, nhan, chon, onChon }: { loai: "khach" | "sp"; nhan: string; chon: KetQuaTim | null; onChon: (k: KetQuaTim | null) => void }) {
  const [q, setQ] = useState("");
  const [ds, setDs] = useState<KetQuaTim[] | null>(null);
  const lan = useRef(0);
  useEffect(() => {
    if (q.trim().length < 2) return;
    const so = ++lan.current;
    const h = setTimeout(async () => {
      const kq = await tim(loai, q);
      if (so === lan.current) setDs(kq);
    }, 300);
    return () => clearTimeout(h);
  }, [q, loai]);
  const mo = !chon && q.trim().length >= 2 && ds;
  return (
    <div className="relative">
      <label className={NHAN}>{nhan}</label>
      {chon ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-900">
          <span className="min-w-0 truncate">
            {chon.ma}, {chon.ten}
          </span>
          <button
            type="button"
            onClick={() => {
              onChon(null);
              setQ("");
              setDs(null);
            }}
            className="shrink-0 cursor-pointer text-xs font-medium text-blue-700"
          >
            Đổi
          </button>
        </div>
      ) : (
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Gõ mã hoặc tên" aria-label={nhan} className={O} />
      )}
      {mo && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {ds.length === 0 && <li className="px-3 py-2 text-sm text-slate-400">Không tìm thấy</li>}
          {ds.map((k) => (
            <li key={k.ma}>
              <button type="button" onClick={() => onChon(k)} className="w-full cursor-pointer px-3 py-2 text-left text-sm hover:bg-slate-50">
                {k.ten}
                <span className="block text-xs text-slate-400">
                  {k.ma}
                  {k.phu ? `, ${loai === "sp" ? "nhóm " : ""}${k.phu}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ThemDong({ nv }: { nv: Nv[] }) {
  const router = useRouter();
  const [mo, setMo] = useState(false);
  const [moi, setMoi] = useState(false);
  const [khach, setKhach] = useState<KetQuaTim | null>(null);
  const [sp, setSp] = useState<KetQuaTim | null>(null);
  const [k, setK] = useState({ ma: "", ten: "", tinh: "", kenh: "Kê đơn" });
  const [kenh, setKenh] = useState("");
  const [ma, setMa] = useState("");
  const [sl, setSl] = useState("");
  const [quy, setQuy] = useState("");
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [dang, chay] = useTransition();

  function luuKhach() {
    setBao(null);
    chay(async () => {
      const r = await themKhach(k);
      if (r.error || !r.ma) return setBao({ loi: true, t: r.error ?? "Chưa lưu được khách" });
      setKhach({ ma: r.ma, ten: k.ten, phu: k.tinh });
      setKenh(k.kenh);
      setMoi(false);
    });
  }
  function luu() {
    const n = Number(/^\d{1,3}(\.\d{3})+$/.test(sl.trim()) ? sl.trim().replace(/\./g, "") : sl.trim().replace(",", "."));
    if (!khach || !sp) return setBao({ loi: true, t: "Chọn khách hàng và sản phẩm" });
    if (!sl.trim() || !Number.isFinite(n) || n < 0) return setBao({ loi: true, t: "Nhập số lượng mục tiêu cả năm 2027" });
    setBao(null);
    chay(async () => {
      const r = await themDong({ khach: khach.ma, sp: sp.ma, kenh, nv: ma, sl: n, quy: quy ? Number(quy) : null });
      if (r.error) return setBao({ loi: true, t: r.error });
      setBao({ loi: false, t: `Đã thêm ${sp.ten} cho ${khach.ten}. Dòng này sẽ có trên Google Sheet trong khoảng 1 đến 2 phút.` });
      setSp(null);
      setSl("");
      setQuy("");
      router.refresh();
    });
  }

  if (!mo)
    return (
      <button type="button" onClick={() => setMo(true)} className="cursor-pointer rounded-xl bg-blue-700 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-blue-800">
        Thêm sản phẩm cho khách
      </button>
    );
  return (
    <Card className="mb-4 w-full">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="tieu-de text-base font-bold text-slate-900">Thêm sản phẩm cho khách</h2>
        <button type="button" onClick={() => setMo(false)} className="cursor-pointer text-sm text-slate-500 hover:text-slate-900">
          Đóng
        </button>
      </div>
      {moi ? (
        <div className="mb-4 grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-5">
          <div>
            <label className={NHAN}>Mã khách hàng</label>
            <input className={O} value={k.ma} onChange={(e) => setK({ ...k, ma: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={NHAN}>Tên khách hàng</label>
            <input className={O} value={k.ten} onChange={(e) => setK({ ...k, ten: e.target.value })} />
          </div>
          <div>
            <label className={NHAN}>Tỉnh</label>
            <input className={O} value={k.tinh} onChange={(e) => setK({ ...k, tinh: e.target.value })} />
          </div>
          <div>
            <label className={NHAN}>Kênh</label>
            <select className={O} value={k.kenh} onChange={(e) => setK({ ...k, kenh: e.target.value })}>
              {KENH.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 sm:col-span-5">
            <button type="button" disabled={dang} onClick={luuKhach} className="cursor-pointer rounded-xl bg-slate-800 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50">
              Lưu khách mới
            </button>
            <button type="button" onClick={() => setMoi(false)} className="cursor-pointer rounded-xl px-3 py-1.5 text-sm text-slate-500">
              Quay lại
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-6">
          <div className="md:col-span-3">
            <OTim loai="khach" nhan="Khách hàng" chon={khach} onChon={setKhach} />
            {!khach && (
              <button type="button" onClick={() => setMoi(true)} className="mt-1 cursor-pointer text-xs font-medium text-blue-700 hover:underline">
                Khách chưa có trong danh sách
              </button>
            )}
          </div>
          <div className="md:col-span-3">
            <OTim loai="sp" nhan="Sản phẩm" chon={sp} onChon={setSp} />
          </div>
          <div>
            <label className={NHAN}>SL cả năm 2027</label>
            <input className={O} inputMode="decimal" value={sl} onChange={(e) => setSl(e.target.value)} aria-label="Số lượng cả năm 2027" />
          </div>
          <div>
            <label className={NHAN}>Bắt đầu bán</label>
            <select className={O} value={quy} onChange={(e) => setQuy(e.target.value)} aria-label="Bắt đầu bán từ quý">
              <option value="">Từ Q1</option>
              <option value="2">Từ Q2</option>
              <option value="3">Từ Q3</option>
              <option value="4">Từ Q4</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className={NHAN}>Nhân viên</label>
            <select className={O} value={ma} onChange={(e) => setMa(e.target.value)} aria-label="Nhân viên phụ trách">
              <option value="">Người đang phụ trách khách</option>
              {nv.map((n) => (
                <option key={n.ma} value={n.ma}>
                  {n.ten}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={NHAN}>Kênh</label>
            <select className={O} value={kenh} onChange={(e) => setKenh(e.target.value)} aria-label="Kênh bán">
              <option value="">Theo khách</option>
              {KENH.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button type="button" disabled={dang} onClick={luu} className="w-full cursor-pointer rounded-xl bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50">
              {dang ? "Đang lưu" : "Thêm dòng"}
            </button>
          </div>
        </div>
      )}
      {bao && <p className={`mt-3 text-sm ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>{bao.t}</p>}
    </Card>
  );
}
