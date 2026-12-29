"use client";

import { useEffect, useRef, useState } from "react";
import type { GoiY, MucGoiY } from "@/lib/ke-hoach-2027";
import { goiY } from "./actions";

// Bo dau tung ky tu nen vi tri trong chuoi khong doi, dung de to dam phan khop.
const khongDau = (s: string) =>
  [...s.normalize("NFC")].map((c) => (c.normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0] ?? c).toLowerCase().replace("đ", "d")).join("");

/** To dam cac tu dang go trong ten goi y (chi dau tu). */
function ToDam({ ten, q }: { ten: string; q: string }) {
  const goc = [...ten.normalize("NFC")];
  const t = khongDau(ten);
  const dam = new Array<boolean>(goc.length).fill(false);
  for (const w of khongDau(q).split(/[^a-z0-9]+/).filter(Boolean))
    for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + 1)) if (i === 0 || !/[a-z0-9]/.test(t[i - 1])) dam.fill(true, i, i + w.length);
  const doan: { chu: string; dam: boolean }[] = [];
  goc.forEach((c, i) => {
    const cuoi = doan[doan.length - 1];
    if (cuoi && cuoi.dam === dam[i]) cuoi.chu += c;
    else doan.push({ chu: c, dam: dam[i] });
  });
  return doan.map((d, i) => (d.dam ? <strong key={i} className="font-semibold text-blue-800">{d.chu}</strong> : <span key={i}>{d.chu}</span>));
}

// O tim kiem: go tu ky tu dau tien la goi y san pham va khach hang (RPC kh27_goi_y, khong dau, khop nhat len truoc).
// Chon goi y = loc dung ma do. Enter hoac nut Tim: chi 1 goi y (hoac 1 muc dung ten, dung ma) thi mo luon, nhieu goi y thi
// giu danh sach mo de chon; khong gop nhieu san pham.
export default function OTimKiem({ bd, onTim, onChon }: { bd: string; onTim: (q: string) => void; onChon: (loai: "sp" | "khach", ma: string) => void }) {
  const [q, setQ] = useState(bd);
  const [kq, setKq] = useState<{ q: string; d: GoiY } | null>(null);
  const [mo, setMo] = useState(false);
  const [tro, setTro] = useState(-1);
  const [nhac, setNhac] = useState(false);
  const lan = useRef(0);
  const tu = q.trim();

  useEffect(() => {
    const so = ++lan.current;
    if (!mo || tu.length < 1) return;
    const h = setTimeout(async () => {
      const d = await goiY(tu);
      if (so === lan.current && d) {
        setKq({ q: tu, d });
        setTro(-1);
      }
    }, 180);
    return () => clearTimeout(h);
  }, [tu, mo]);

  const hien = mo && tu.length >= 1 && kq?.q === tu ? kq.d : null;
  const muc: { loai: "sp" | "khach"; m: MucGoiY }[] = hien ? [...hien.sp.map((m) => ({ loai: "sp" as const, m })), ...hien.khach.map((m) => ({ loai: "khach" as const, m }))] : [];

  const tong = hien ? (hien.tong_sp ?? hien.sp.length) + (hien.tong_khach ?? hien.khach.length) : 0;

  function mo1(loai: "sp" | "khach", ma: string) {
    lan.current++;
    setMo(false);
    setNhac(false);
    setQ("");
    onChon(loai, ma);
  }
  function chon(i: number) {
    mo1(muc[i].loai, muc[i].m.ma);
  }
  async function tim() {
    if (!tu) return onTim("");
    if (muc[tro]) return chon(tro);
    let d = kq?.q === tu ? kq.d : null;
    if (!d) {
      const so = ++lan.current;
      d = await goiY(tu);
      if (so !== lan.current) return;
      // Khong lay duoc goi y (mat mang...) thi tim theo tu khoa nhu cu.
      if (!d) return onTim(tu);
      setKq({ q: tu, d });
    }
    const ds = [...d.sp.map((m) => ({ loai: "sp" as const, m })), ...d.khach.map((m) => ({ loai: "khach" as const, m }))];
    const dung = ds.filter((x) => x.m.k === 0);
    const mot = ds.length === 1 ? ds[0] : dung.length === 1 ? dung[0] : null;
    if (mot) return mo1(mot.loai, mot.m.ma);
    setNhac(true);
    setMo(true);
  }

  return (
    <form
      role="search"
      className="relative flex w-full gap-1.5 sm:w-auto"
      onSubmit={(e) => {
        e.preventDefault();
        void tim();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMo(false);
      }}
    >
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setTro(-1);
          setNhac(false);
          setMo(true);
        }}
        onFocus={() => setMo(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setMo(false);
          if (!muc.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
          e.preventDefault();
          setTro((t) => (e.key === "ArrowDown" ? (t + 1) % muc.length : t <= 0 ? muc.length - 1 : t - 1));
        }}
        placeholder="Tìm sản phẩm hoặc khách, không cần dấu"
        aria-label="Tìm sản phẩm hoặc khách hàng"
        role="combobox"
        aria-expanded={!!hien}
        aria-controls="kh27-goi-y"
        aria-activedescendant={muc[tro] ? `kh27-goi-y-${tro}` : undefined}
        autoComplete="off"
        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-72 sm:flex-none"
      />
      <button type="submit" className="cursor-pointer rounded-xl bg-blue-700 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-blue-800">
        Tìm
      </button>
      {hien && (
        <ul id="kh27-goi-y" role="listbox" aria-label="Gợi ý" className="absolute left-0 top-full z-30 mt-1 max-h-96 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg sm:w-[28rem]">
          {nhac && muc.length > 1 && <li className="bg-blue-50 px-3 py-2 text-sm font-medium text-blue-900">Có {tong} kết quả khớp, chọn 1 dòng bên dưới</li>}
          {muc.length === 0 && <li className="px-3 py-2 text-sm text-slate-400">Không có sản phẩm hoặc khách nào khớp</li>}
          {muc.map(({ loai, m }, i) => (
            <li key={`${loai}|${m.ma}`} role="presentation">
              {(i === 0 || muc[i - 1].loai !== loai) && <p className="px-3 pb-1 pt-2 text-xs font-medium text-slate-400">{loai === "sp" ? "Sản phẩm" : "Khách hàng"}</p>}
              <button
                type="button"
                id={`kh27-goi-y-${i}`}
                role="option"
                aria-selected={i === tro}
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => chon(i)}
                className={`w-full cursor-pointer px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50 ${i === tro ? "bg-blue-50" : ""}`}
              >
                <ToDam ten={m.ten} q={tu} />
                <span className="block text-xs text-slate-400">
                  {m.ma}
                  {loai === "sp" ? `, nhóm ${m.phu ?? "?"}, ${m.so} khách` : `${m.phu ? `, ${m.phu}` : ""}, ${m.so} sản phẩm`}
                </span>
              </button>
            </li>
          ))}
          {tong > muc.length && <li className="mt-1 border-t border-slate-100 px-3 py-2 text-sm text-slate-500">Còn {tong - muc.length} kết quả khác, gõ thêm chữ để thu hẹp</li>}
        </ul>
      )}
    </form>
  );
}
