"use client";

import { useEffect, useRef, useState } from "react";
import type { GoiY, MucGoiY } from "@/lib/ke-hoach-2027";
import { goiY } from "./actions";

// O tim kiem: go tu 2 ky tu thi goi y san pham va khach hang (RPC kh27_goi_y, khong dau, khong can thu tu tu).
// Chon goi y = loc dung ma do. Enter hoac nut Tim = tim theo tu khoa.
export default function OTimKiem({ bd, onTim, onChon }: { bd: string; onTim: (q: string) => void; onChon: (loai: "sp" | "khach", ma: string) => void }) {
  const [q, setQ] = useState(bd);
  const [kq, setKq] = useState<{ q: string; d: GoiY } | null>(null);
  const [mo, setMo] = useState(false);
  const [tro, setTro] = useState(-1);
  const lan = useRef(0);
  const tu = q.trim();

  useEffect(() => {
    const so = ++lan.current;
    if (!mo || tu.length < 2) return;
    const h = setTimeout(async () => {
      const d = await goiY(tu);
      if (so === lan.current && d) {
        setKq({ q: tu, d });
        setTro(-1);
      }
    }, 250);
    return () => clearTimeout(h);
  }, [tu, mo]);

  const hien = mo && tu.length >= 2 && kq?.q === tu ? kq.d : null;
  const muc: { loai: "sp" | "khach"; m: MucGoiY }[] = hien ? [...hien.sp.map((m) => ({ loai: "sp" as const, m })), ...hien.khach.map((m) => ({ loai: "khach" as const, m }))] : [];

  function chon(i: number) {
    setMo(false);
    setQ("");
    onChon(muc[i].loai, muc[i].m.ma);
  }

  return (
    <form
      role="search"
      className="relative flex w-full gap-1.5 sm:w-auto"
      onSubmit={(e) => {
        e.preventDefault();
        if (muc[tro]) return chon(tro);
        setMo(false);
        onTim(tu);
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
                {m.ten}
                <span className="block text-xs text-slate-400">
                  {m.ma}
                  {loai === "sp" ? `, nhóm ${m.phu ?? "?"}, ${m.so} khách` : `${m.phu ? `, ${m.phu}` : ""}, ${m.so} sản phẩm`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
