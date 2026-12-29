"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Card } from "@/components/ui";
import { ngay, so, tang, toneLoai, toneTrangThai, trieu, type DongKh, type Nv } from "@/lib/ke-hoach-2027";
import { boDong, khoiPhucDong, suaDong } from "./actions";

const O = "rounded-lg border border-slate-200 bg-amber-50/60 px-2 py-1 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60";

function Dong({ goc, nv, duocSua, coSo, dauNhom }: { goc: DongKh; nv: Nv[]; duocSua: boolean; coSo: boolean; dauNhom: boolean }) {
  const router = useRouter();
  const [r, setR] = useState(goc);
  const [sl, setSl] = useState(goc.sl_tay == null ? "" : String(goc.sl_tay));
  const [loi, setLoi] = useState<string | null>(null);
  const [hoiBo, setHoiBo] = useState(false);
  const [daBo, setDaBo] = useState(false);
  const [dang, chay] = useTransition();

  function luu(cot: "sl_tay" | "quy_mo" | "ma_nv", v: string) {
    setLoi(null);
    chay(async () => {
      const kq = await suaDong(r.id, cot, v);
      if (kq.error) {
        setLoi(kq.error);
        if (cot === "sl_tay") setSl(r.sl_tay == null ? "" : String(r.sl_tay));
        return;
      }
      if (kq.dong) {
        setR(kq.dong);
        setSl(kq.dong.sl_tay == null ? "" : String(kq.dong.sl_tay));
      }
    });
  }
  function luuSl() {
    // Nguoi dung hay go 1.200 -> bo dau cham phan cach hang nghin, dau phay la so le.
    let v = sl.trim().replace(/\s/g, "");
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) v = v.replace(/\./g, "");
    v = v.replace(",", ".");
    if (v === (r.sl_tay == null ? "" : String(r.sl_tay))) return;
    luu("sl_tay", v);
  }

  if (daBo)
    return (
      <tr className="border-t border-slate-100 bg-red-50/40 text-sm text-slate-500">
        <td colSpan={coSo ? 15 : 14} className="px-3 py-2">
          Đã bỏ {r.ten_sp ?? r.ma_sp} của {r.ten_khach ?? r.ma_khach}.
          <button
            type="button"
            disabled={dang}
            onClick={() =>
              chay(async () => {
                const kq = await khoiPhucDong(r.id);
                if (kq.error) setLoi(kq.error);
                else setDaBo(false);
              })
            }
            className="ml-2 cursor-pointer font-medium text-blue-700 hover:underline"
          >
            Hoàn tác
          </button>
          <button type="button" onClick={() => router.refresh()} className="ml-3 cursor-pointer text-slate-400 hover:underline">
            Ẩn dòng
          </button>
          {loi && <span className="ml-3 text-red-600">{loi}</span>}
        </td>
      </tr>
    );
  const boDuoc = duocSua && !(r.sl26 && r.sl26 > 0);
  return (
    <tr className={`${dauNhom ? "border-t-2 border-slate-200" : "border-t border-slate-100"} align-top ${r.ngoai_loc ? "bg-slate-50 text-slate-500" : "text-slate-700"} ${dang ? "opacity-60" : ""}`}>
      <td className="min-w-56 px-3 py-2">
        {dauNhom ? (
          <>
            <p className="font-medium text-slate-900">{r.ten_khach ?? r.ma_khach}</p>
            <p className="text-xs text-slate-400">
              {r.ma_khach}
              {r.tinh ? `, ${r.tinh}` : ""}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cả khách: {so(r.so_dong_kh)} sản phẩm, DT 2027 {trieu(r.md_kh)} triệu ({tang(r.md_kh, r.du_kh)})
              {(r.so_nhom ?? 0) > 1 && `, ${r.so_nhom} nhóm`}
            </p>
            {r.so_sp_thau ? (
              <p className="text-xs text-sky-700">
                Thầu: {so(r.so_sp_thau)} sản phẩm, {so(r.so_hd)} hợp đồng, còn {trieu(r.gt_con)} triệu
                {r.sp_thau_chua_ban ? `, ${r.sp_thau_chua_ban} sản phẩm chưa bán` : ""}
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-xs text-slate-300">{r.ma_khach}</p>
        )}
      </td>
      <td className="min-w-52 px-3 py-2">
        <p>{r.ten_sp ?? r.ma_sp}</p>
        <p className="text-xs text-slate-400">
          {r.ma_sp}, nhóm {r.nhom ?? "?"}, {r.kenh ?? "chưa rõ kênh"}
        </p>
      </td>
      <td className="px-3 py-2">
        {duocSua ? (
          <select aria-label="Nhân viên phụ trách" value={r.ma_nv ?? ""} disabled={dang} onChange={(e) => luu("ma_nv", e.target.value)} className={`${O} max-w-44 cursor-pointer`}>
            {!nv.some((n) => n.ma === r.ma_nv) && <option value={r.ma_nv ?? ""}>{r.ten_nv ?? "Chưa có"}</option>}
            {nv.map((n) => (
              <option key={n.ma} value={n.ma}>
                {n.ten}
              </option>
            ))}
          </select>
        ) : (
          (r.ten_nv ?? "Chưa có")
        )}
        {r.ngoai_loc && <p className="mt-1 text-xs text-slate-400">Nhóm {r.ten_ss ?? "chưa rõ"}</p>}
      </td>
      <td className="px-3 py-2">
        <Badge tone={toneLoai(r.loai)}>{r.loai}</Badge>
        {r.ngay_cuoi && <p className="mt-1 whitespace-nowrap text-xs text-slate-400">Mua cuối {ngay(r.ngay_cuoi)}</p>}
      </td>
      <td className="px-3 py-2 text-right tabular-nums">
        {so(r.sl26)}
        <p className="text-xs text-slate-400">ước {so(r.uoc)}</p>
      </td>
      <td className="px-3 py-2 text-right tabular-nums">
        {duocSua ? (
          <input
            aria-label="Sản lượng 2027"
            inputMode="decimal"
            value={sl}
            disabled={dang}
            placeholder={so(r.mt)}
            onChange={(e) => setSl(e.target.value)}
            onBlur={luuSl}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") setSl(r.sl_tay == null ? "" : String(r.sl_tay));
            }}
            className={`${O} w-24 text-right tabular-nums`}
          />
        ) : (
          <span className="font-semibold text-slate-900">{so(r.mt)}</span>
        )}
        <p className="mt-0.5 text-xs text-slate-400">{r.sl_tay == null ? "tính sẵn" : "nhập tay"}</p>
      </td>
      <td className="px-3 py-2">
        {duocSua && r.loai !== "Thầu mới" ? (
          <select aria-label="Bắt đầu từ quý" value={r.quy_mo ?? ""} disabled={dang} onChange={(e) => luu("quy_mo", e.target.value)} className={`${O} cursor-pointer`}>
            <option value="">Cả năm</option>
            <option value="1">Từ Q1</option>
            <option value="2">Từ Q2</option>
            <option value="3">Từ Q3</option>
            <option value="4">Từ Q4</option>
          </select>
        ) : r.loai === "Thầu mới" ? (
          <span className="text-xs text-slate-400">Theo hợp đồng</span>
        ) : r.quy_mo ? (
          `Từ Q${r.quy_mo}`
        ) : (
          "Cả năm"
        )}
      </td>
      <td className="px-3 py-2 text-right tabular-nums">
        <p className="font-semibold text-slate-900">{trieu(r.md)}</p>
        {r.gia > 0 ? <p className="text-xs text-slate-400">{tang(r.md, r.du26)}</p> : <p className="whitespace-nowrap text-xs text-amber-700">Chưa có giá</p>}
      </td>
      {[r.q1, r.q2, r.q3, r.q4].map((q, i) => (
        <td key={i} className="px-2 py-2 text-right text-slate-500 tabular-nums">
          {so(q)}
        </td>
      ))}
      <td className="min-w-36 px-3 py-2 text-xs">
        {r.hc != null ? (
          <>
            Còn {so(r.hc)}, đến {ngay(r.h2)}
            <p className="text-slate-400">{r.can_cu}</p>
          </>
        ) : (
          <span className="text-slate-400">{r.can_cu ?? "–"}</span>
        )}
      </td>
      {coSo && (
        <td className="px-3 py-2 text-right">
          <span className="tabular-nums">{so(r.tq)}</span>
          <p className="mt-0.5">
            <Badge tone={toneTrangThai(r.trang_thai)}>{r.trang_thai}</Badge>
          </p>
        </td>
      )}
      <td className="px-3 py-2 text-right">
        {loi && <p className="mb-1 min-w-40 text-left text-xs text-red-600">{loi}</p>}
        {boDuoc &&
          (hoiBo ? (
            <span className="flex justify-end gap-1 whitespace-nowrap">
              <button
                type="button"
                disabled={dang}
                onClick={() =>
                  chay(async () => {
                    const kq = await boDong(r.id);
                    if (kq.error) setLoi(kq.error);
                    else setDaBo(true);
                    setHoiBo(false);
                  })
                }
                className="cursor-pointer rounded-lg bg-red-600 px-2 py-1 text-xs font-medium text-white"
              >
                Bỏ dòng
              </button>
              <button type="button" onClick={() => setHoiBo(false)} className="cursor-pointer rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100">
                Giữ
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setHoiBo(true)} className="cursor-pointer rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-100 hover:text-red-600">
              Bỏ
            </button>
          ))}
      </td>
    </tr>
  );
}

export default function BangChiTiet({ ds, nv, duocSua, coSo, laAsm }: { ds: DongKh[]; nv: Nv[]; duocSua: boolean; coSo: boolean; laAsm: boolean }) {
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="max-h-[72vh] overflow-auto">
        <table className="co-dinh w-full text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-500">
            <tr className="[&>th]:whitespace-nowrap [&>th]:px-3 [&>th]:py-2.5 [&>th]:font-medium">
              <th className="text-left">Khách hàng</th>
              <th className="text-left">Sản phẩm</th>
              <th className="text-left">Nhân viên</th>
              <th className="text-left">Xu hướng</th>
              <th className="text-right">SL 2026</th>
              <th className="text-right">SL 2027</th>
              <th className="text-left">Bắt đầu</th>
              <th className="text-right">DT 2027 (triệu)</th>
              <th className="text-right">Q1</th>
              <th className="text-right">Q2</th>
              <th className="text-right">Q3</th>
              <th className="text-right">Q4</th>
              <th className="text-left">Hợp đồng thầu</th>
              {coSo && <th className="text-right">Đã bán quý này</th>}
              <th />
            </tr>
          </thead>
          <tbody>
            {ds.map((r, i) => (
              <Dong
                key={`${r.id}|${r.sl_tay}|${r.quy_mo}|${r.ma_nv}|${r.mt}|${r.tq}`}
                goc={r}
                nv={nv}
                duocSua={duocSua && (laAsm || !r.ngoai_loc)}
                coSo={coSo}
                dauNhom={i === 0 || ds[i - 1].ma_khach !== r.ma_khach}
              />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
