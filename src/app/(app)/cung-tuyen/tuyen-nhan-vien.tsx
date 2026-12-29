"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui";
import { so, type KetQuaTim } from "@/lib/ke-hoach-2027";
import { cacBuoi, cacNgay, coViTri, congNgay, homNay, khuVuc, kmNgay, loaiGhe, MAU, ngayThang, TEN_BUOI, tongTrieu, TRANG_THAI, vuotQuyTac, type Buoi, type LanGhe, type NvTuyen } from "@/lib/cung-tuyen";
import { trieuDong } from "@/lib/ke-hoach-thang";
import { OTim } from "../ke-hoach-2027/them-dong";
import { boKhach, chuyenKhach, duyetTuyen, guiTuyen, themKhach, traTuyen, xepThang } from "./actions";
import BanDo from "./ban-do";
import ChuThich from "./chu-thich";
import Hop from "./hop";

// Ca tuan tren mot man hinh: 6 cot ngay, hang sang va hang chieu, keo tha giua cac o. Dien thoai xem tung ngay.

const NUT = "cursor-pointer rounded-xl px-3.5 py-2 text-sm font-medium disabled:cursor-default disabled:opacity-50";
const NUT_NHO = "cursor-pointer rounded-lg border bg-white px-2 py-1 text-xs font-medium";
const O = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
type Cho = { ngay: string | null; buoi: Buoi | null };
const CHUA: Cho = { ngay: null, buoi: null };
const khoa = (c: Cho) => `${c.ngay ?? ""}|${c.buoi ?? ""}`;
/** Ten ngan cho the nho: bo quy cach, giu dung tich de phan biet cac loai. Ten day du o title. */
const tenNgan = (t: string | null) => {
  const [ten, ...qc] = (t ?? "Sản phẩm").split(" - ");
  const ml = qc.join(" ").match(/\d+(?:[.,]\d+)?\s?ml\b/i)?.[0];
  return ml && !ten.includes(ml) ? `${ten} ${ml}` : ten;
};
const cung = (a: Cho, b: Cho) => a.ngay === b.ngay && (a.ngay === null || a.buoi === b.buoi);

export default function TuyenNhanVien({ tuan, nv, quanLy, ngayDau }: { tuan: string; nv: NvTuyen; quanLy: boolean; ngayDau: string | null }) {
  const router = useRouter();
  const ngay = cacNgay(tuan);
  const nay = homNay();
  const [chon, setChon] = useState(() => ngay.find((d) => d.ngay === ngayDau)?.ngay ?? ngay.find((d) => d.ngay === nay)?.ngay ?? ngay[0].ngay);
  const [keo, setKeo] = useState<number | null>(null);
  const [tren, setTren] = useState<string | null>(null);
  const [hop, setHop] = useState<{ loai: "ban_do" | "them"; ngay: string } | null>(null);
  const [buoiMoi, setBuoiMoi] = useState<Buoi>("sang");
  const [khach, setKhach] = useState<KetQuaTim | null>(null);
  const [ghiChu, setGhiChu] = useState("");
  const [hoi, setHoi] = useState<"xep" | "tra" | null>(null);
  const [lyDo, setLyDo] = useState("");
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [gon, setGon] = useState(false);
  const [dang, chay] = useTransition();
  // Cho vua tha hien ngay, khong doi may chu. Du lieu moi ve khop thi bo di.
  const [tam, setTam] = useState<Record<number, Cho>>({});
  const [goc, setGoc] = useState(nv.ghe);
  if (goc !== nv.ghe) {
    setGoc(nv.ghe);
    setTam(Object.fromEntries(Object.entries(tam).filter(([id, c]) => nv.ghe.some((g) => g.id === Number(id) && !cung(g, c)))));
  }
  const ghe = nv.ghe.map((g) => (tam[g.id] ? { ...g, ...tam[g.id] } : g));

  const daQua = congNgay(tuan, 5) < nay;
  const duocSua = !daQua && (quanLy || nv.trang_thai === "nhap");
  const trongO = (n: string, b: Buoi) => ghe.filter((g) => g.ngay === n && (g.buoi ?? "sang") === b);
  const trongNgay = (n: string) => [...trongO(n, "sang"), ...trongO(n, "chieu")];
  const chua = ghe.filter((g) => !g.ngay);
  const tt = TRANG_THAI[nv.trang_thai];
  const ngayHop = hop && ngay.find((x) => x.ngay === hop.ngay);

  function lam(viec: () => Promise<{ error?: string; luot?: number }>, xong?: string | ((r: { luot?: number }) => string), sau?: () => void, hong?: () => void) {
    setBao(null);
    chay(async () => {
      const r = await viec();
      setHoi(null);
      if (r.error) {
        hong?.();
        return setBao({ loi: true, t: r.error });
      }
      if (xong) setBao({ loi: false, t: typeof xong === "string" ? xong : xong(r) });
      sau?.();
      router.refresh();
    });
  }
  function chuyen(id: number, den: Cho) {
    const g = ghe.find((x) => x.id === id);
    if (!g || cung(g, den)) return;
    setTam((t) => ({ ...t, [id]: den }));
    lam(
      () => chuyenKhach(id, den.ngay, den.buoi),
      undefined,
      undefined,
      () => setTam((t) => Object.fromEntries(Object.entries(t).filter(([k]) => Number(k) !== id))),
    );
  }
  function thoiKeo() {
    setKeo(null);
    setTren(null);
  }
  /** Bien mot o thanh noi tha khach. */
  const noiTha = (den: Cho) =>
    duocSua
      ? {
          onDragOver: (e: React.DragEvent) => {
            if (keo == null) return;
            e.preventDefault();
            if (tren !== khoa(den)) setTren(khoa(den));
          },
          onDrop: (e: React.DragEvent) => {
            e.preventDefault();
            if (keo != null) chuyen(keo, den);
            thoiKeo();
          },
        }
      : {};
  const vien = (den: Cho) => (keo == null ? "" : tren === khoa(den) ? "ring-2 ring-blue-600" : "ring-1 ring-blue-300");

  function theKhach(g: LanGhe, stt: number | null) {
    const m = MAU[loaiGhe(g)];
    return (
      <li
        key={g.id}
        draggable={duocSua}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", g.ten);
          e.dataTransfer.effectAllowed = "move";
          setKeo(g.id);
        }}
        onDragEnd={thoiKeo}
        className={`rounded-xl border border-slate-200 bg-white p-2 text-xs leading-snug text-slate-600 ${duocSua ? "md:cursor-grab md:hover:border-blue-400" : ""} ${keo === g.id ? "opacity-40" : ""}`}
      >
        <div className="flex items-start gap-1.5">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold" style={{ background: m.nen, color: m.chu }}>
            {stt ?? "–"}
          </span>
          <p className={`min-w-0 flex-1 break-words text-[13px] font-semibold leading-tight text-slate-900 ${gon ? "md:line-clamp-2" : ""}`} title={g.ten}>
            {g.ten}
          </p>
          {duocSua && (
            <button type="button" title="Bỏ khỏi tuần" aria-label={`Bỏ ${g.ten} khỏi tuần`} disabled={dang} onClick={() => lam(() => boKhach(g.id))} className="-mr-1.5 -mt-1 cursor-pointer rounded-lg px-1.5 py-1 text-base leading-none text-slate-500 hover:bg-slate-100 hover:text-red-600">
              ×
            </button>
          )}
        </div>
        <p className="mt-1">
          {g.v > 0 && <span className="font-semibold tabular-nums text-slate-900">{trieuDong(g.v)} triệu, </span>}
          {g.v > 0 ? m.ten.toLowerCase() : m.ten}
          {g.so_lan && g.so_lan > 1 ? `, ghé lần ${g.lan}/${g.so_lan}` : ""}
          {!coViTri(g) && g.khach ? ", chưa có vị trí trên Sổ tay" : ""}
        </p>
        {g.sp.length > 0 && (
          <ul className={`mt-1 text-slate-700 ${gon ? "md:hidden" : ""}`}>
            {g.sp.map(([ten, sl], i) => (
              <li key={i} title={`${ten}: tối thiểu ${so(sl)}`}>
                {tenNgan(ten)}: <span className="font-semibold tabular-nums">{so(sl)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className={`mt-1 text-slate-500 ${gon ? "md:hidden" : ""}`}>
          {g.dia_chi && `${g.dia_chi.replace(/[\s.,]+$/, "")}. `}
          {coViTri(g) && (
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${g.la},${g.lo}`} target="_blank" rel="noreferrer" draggable={false} className="whitespace-nowrap font-medium text-blue-700 hover:underline max-md:inline-block max-md:py-1.5">
              Chỉ đường
            </a>
          )}
        </p>
        {g.loai === "ke_hoach" && !g.co_viec && <p className="mt-1 text-amber-700">Khách này không còn chỉ tiêu của {nv.ten} trong tháng. Nên xếp lại tuyến.</p>}
        {duocSua && (
          <select
            aria-label={`Buổi ghé ${g.ten}`}
            value={khoa(g.ngay ? { ngay: g.ngay, buoi: g.buoi ?? "sang" } : CHUA)}
            onChange={(e) => {
              const [n, b] = e.target.value.split("|");
              chuyen(g.id, n ? { ngay: n, buoi: b as Buoi } : CHUA);
            }}
            className="mt-2 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 md:sr-only md:focus:not-sr-only"
          >
            <option value="|">Chưa xếp ngày</option>
            {ngay.flatMap((x, i) =>
              cacBuoi(i).map((b) => (
                <option key={`${x.ngay}|${b}`} value={`${x.ngay}|${b}`}>
                  {i === 5 ? x.thu : `${TEN_BUOI[b]} ${x.thu.toLowerCase()}`}, {ngayThang(x.ngay)}
                </option>
              )),
            )}
          </select>
        )}
      </li>
    );
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-[1_1_24rem]">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="tieu-de text-xl font-bold text-slate-900">{nv.ten}</h2>
            <Badge tone={tt.tone}>{tt.ten}</Badge>
            <p className="min-w-0 flex-[1_1_20rem] text-sm text-slate-600">
              {ghe.length - chua.length}/{ghe.length} lượt ghé tuần này đã có ngày.
              {duocSua && <span className="max-md:hidden"> Kéo khách thả sang buổi hoặc ngày khác để đổi lịch.</span>}
              {duocSua && <span className="md:hidden"> Đổi buổi, đổi ngày bằng ô chọn ở từng khách.</span>}
            </p>
          </div>
          {nv.trang_thai === "nhap" && nv.ly_do && <p className="mt-1 text-sm text-amber-700">Quản lý trả lại: {nv.ly_do}</p>}
          {nv.chua_co_tuyen > 0 && <p className="mt-1 text-sm text-amber-700">{nv.chua_co_tuyen} khách có chỉ tiêu nhưng chưa có trong tuyến tháng. Bấm Xếp lại cả tháng để thêm vào.</p>}
        </div>
        {!daQua && (
          <div className="flex flex-wrap gap-2">
            {nv.trang_thai === "nhap" && (
              <button type="button" disabled={dang} onClick={() => setHoi("xep")} className={`${NUT} border border-slate-200 bg-white text-slate-700 hover:border-slate-300`}>
                Xếp lại cả tháng
              </button>
            )}
            {quanLy && nv.trang_thai !== "nhap" && (
              <button type="button" disabled={dang} onClick={() => setHoi("tra")} className={`${NUT} border border-slate-200 bg-white text-slate-700 hover:border-slate-300`}>
                Trả lại
              </button>
            )}
            {!quanLy && nv.trang_thai === "nhap" && ghe.length > chua.length && (
              <button type="button" disabled={dang} onClick={() => lam(() => guiTuyen(tuan, nv.ma), "Đã gửi tuyến cho SS duyệt.")} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
                Gửi SS duyệt
              </button>
            )}
            {quanLy && nv.trang_thai !== "da_duyet" && ghe.length > chua.length && (
              <button type="button" disabled={dang} onClick={() => lam(() => duyetTuyen(tuan, [nv.ma]), `Đã duyệt tuyến tuần này của ${nv.ten}.`)} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
                Duyệt tuyến này
              </button>
            )}
          </div>
        )}
      </div>
      {hoi === "xep" && (
        <div className="mb-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
          <p>Xếp lại các tuần còn nháp trong tháng theo chỉ tiêu mới nhất. Các lần đổi ngày, đổi buổi sẽ mất, khách mở mới đã thêm thì giữ nguyên.</p>
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={dang} onClick={() => lam(() => xepThang(tuan, [nv.ma]), (r) => `Đã xếp ${r.luot} lượt ghé trong tháng.`)} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
              {dang ? "Đang xếp" : "Xếp lại"}
            </button>
            <button type="button" onClick={() => setHoi(null)} className={`${NUT} text-blue-900 hover:bg-blue-100`}>
              Để sau
            </button>
          </div>
        </div>
      )}
      {hoi === "tra" && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
          <input value={lyDo} onChange={(e) => setLyDo(e.target.value)} placeholder="Cần sửa gì" aria-label="Lý do trả lại" className={`${O} min-w-56 flex-1`} />
          <button type="button" disabled={dang || !lyDo.trim()} onClick={() => lam(() => traTuyen(tuan, nv.ma, lyDo), "Đã trả lại, tuyến về nháp.", () => setLyDo(""))} className={`${NUT} bg-slate-800 text-white`}>
            Trả lại
          </button>
          <button type="button" onClick={() => setHoi(null)} className={`${NUT} text-slate-500`}>
            Để sau
          </button>
        </div>
      )}
      {bao && (
        <p role="status" className={`mb-3 text-sm ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>
          {bao.t}
        </p>
      )}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <ChuThich />
        <p className="flex items-center gap-4 text-sm text-slate-600">
          Số sau tên sản phẩm: số lượng tối thiểu
          <button type="button" aria-pressed={gon} onClick={() => setGon(!gon)} className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:border-slate-300 max-md:hidden">
            {gon ? "Xem đầy đủ" : "Xem gọn"}
          </button>
        </p>
      </div>

      {(chua.length > 0 || duocSua) && (
        <section {...noiTha(CHUA)} aria-label="Khách chưa xếp ngày" data-o="|" className={`mb-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 ${chua.length ? "" : "max-md:hidden"} ${vien(CHUA)}`}>
          <p className="text-sm text-slate-600">
            {chua.length > 0 ? <span className="font-semibold text-slate-900">Chưa có ngày: {chua.length} khách. </span> : "Mọi khách đã có ngày. "}
            {duocSua && <span className="max-md:hidden">{chua.length ? "Kéo xuống buổi cần đi." : "Thả khách vào đây để tạm gỡ khỏi lịch."}</span>}
          </p>
          {chua.length > 0 && <ul className="mt-2 grid gap-2 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-6">{chua.map((g) => theKhach(g, null))}</ul>}
        </section>
      )}

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 md:hidden" role="group" aria-label="Ngày trong tuần">
        {ngay.map((x) => (
          <button key={x.ngay} type="button" aria-pressed={x.ngay === chon} onClick={() => setChon(x.ngay)} className={`shrink-0 cursor-pointer rounded-xl border px-3 py-2 text-left text-sm ${x.ngay === chon ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-700"}`}>
            <span className="block font-semibold">
              {x.thu}, {ngayThang(x.ngay)}
            </span>
            {trongNgay(x.ngay).length ? `${trongNgay(x.ngay).length} khách` : "Trống"}
          </button>
        ))}
      </div>

      <div className="md:overflow-x-auto md:pb-2">
        <div className="grid gap-2 md:min-w-[960px] md:grid-cols-6 md:grid-rows-[auto_auto_auto]">
          {ngay.map((x, i) => {
            const ds = trongNgay(x.ngay);
            const loi = vuotQuyTac(ds);
            const an = x.ngay === chon ? "" : "max-md:hidden";
            const cot = { "--cot": i + 1 } as React.CSSProperties;
            return [
              <div key={`${x.ngay}-dau`} style={cot} className={`rounded-xl border p-2.5 md:row-start-1 md:[grid-column-start:var(--cot)] ${an} ${loi.length ? "border-red-400 bg-white" : ds.length ? "border-slate-200 bg-white" : "border-dashed border-amber-500 bg-amber-50"}`}>
                <h3 className={`text-sm font-semibold ${x.ngay === nay ? "text-blue-700" : "text-slate-900"}`}>
                  {x.thu}, {ngayThang(x.ngay)}
                </h3>
                <p className="mt-0.5 text-xs tabular-nums text-slate-600">
                  {ds.length ? `${ds.length} khách, ${trieuDong(tongTrieu(ds))} triệu${ds.length > 1 ? `, ${Math.round(kmNgay(ds))} km` : ""}` : "Trống, nên thêm mở mới"}
                </p>
                {ds.length > 0 && <p className="mt-0.5 text-xs text-slate-500">{khuVuc(ds).slice(0, 2).join(", ") || "Khách mới"}</p>}
                {loi.length > 0 && <p className="mt-0.5 text-xs text-red-700">Vượt quy tắc: {loi.join(", ")}</p>}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ds.length > 0 && (
                    <button type="button" aria-label={`Bản đồ ${x.thu.toLowerCase()}`} onClick={() => setHop({ loai: "ban_do", ngay: x.ngay })} className={`${NUT_NHO} border-blue-300 text-blue-800 hover:bg-blue-50`}>
                      Bản đồ
                    </button>
                  )}
                  {duocSua && (
                    <button
                      type="button"
                      aria-label={`Thêm khách mở mới ${x.thu.toLowerCase()}`}
                      onClick={() => {
                        setBao(null);
                        setBuoiMoi(i === 5 || trongO(x.ngay, "sang").length <= trongO(x.ngay, "chieu").length ? "sang" : "chieu");
                        setHop({ loai: "them", ngay: x.ngay });
                      }}
                      className={`${NUT_NHO} border-emerald-600 text-emerald-800 hover:bg-emerald-50`}
                    >
                      Thêm khách
                    </button>
                  )}
                </div>
              </div>,
              ...(["sang", "chieu"] as Buoi[]).map((b) => {
                const nghi = !cacBuoi(i).includes(b);
                const den: Cho = { ngay: x.ngay, buoi: b };
                const o = trongO(x.ngay, b);
                return (
                  <section
                    key={`${x.ngay}-${b}`}
                    style={cot}
                    aria-label={`${TEN_BUOI[b]} ${x.thu.toLowerCase()}`}
                    data-o={khoa(den)}
                    {...(nghi ? {} : noiTha(den))}
                    className={`min-h-24 rounded-xl p-1.5 md:[grid-column-start:var(--cot)] ${b === "sang" ? "md:row-start-2" : "md:row-start-3"} ${an} ${nghi ? "bg-slate-50 max-md:hidden" : `bg-slate-100 ${vien(den)}`}`}
                  >
                    <h4 className="px-1 pb-1 text-xs font-semibold text-slate-600">{nghi ? "Chiều nghỉ" : TEN_BUOI[b]}</h4>
                    {o.length > 0 && <ol className="space-y-1.5">{o.map((g) => theKhach(g, ds.indexOf(g) + 1))}</ol>}
                  </section>
                );
              }),
            ];
          })}
        </div>
      </div>

      {hop?.loai === "ban_do" && ngayHop && (
        <Hop ten={`Bản đồ ${ngayHop.thu.toLowerCase()}, ${ngayThang(ngayHop.ngay)}: khoảng ${Math.round(kmNgay(trongNgay(ngayHop.ngay)))} km`} rong="max-w-5xl" onDong={() => setHop(null)}>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px]">
            <BanDo ngay={trongNgay(ngayHop.ngay)} khac={ghe.filter((g) => g.ngay && g.ngay !== ngayHop.ngay)} />
            <div>
              {(["sang", "chieu"] as Buoi[])
                .filter((b) => trongO(ngayHop.ngay, b).length > 0)
                .map((b) => (
                  <div key={b} className="mb-3">
                    <h4 className="text-sm font-semibold text-slate-900">{TEN_BUOI[b]}</h4>
                    <ol className="mt-1 space-y-1.5 text-sm text-slate-700">
                      {trongO(ngayHop.ngay, b).map((g) => (
                        <li key={g.id} className="flex gap-2">
                          <span className="w-4 shrink-0 text-right font-semibold tabular-nums">{trongNgay(ngayHop.ngay).indexOf(g) + 1}</span>
                          <span>
                            {g.ten}
                            {!coViTri(g) && <span className="block text-xs text-amber-700">Chưa có vị trí nên không hiện trên bản đồ</span>}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              <p className="text-xs text-slate-500">Chấm xám là khách của các ngày khác trong tuần. Quãng đường ước tính giữa các khách, chưa tính đoạn từ nhà đi và về.</p>
            </div>
          </div>
        </Hop>
      )}
      {hop?.loai === "them" && ngayHop && (
        <Hop ten={`Thêm khách mở mới, ${ngayHop.thu.toLowerCase()} ${ngayThang(ngayHop.ngay)}`} onDong={() => setHop(null)}>
          <div className="space-y-4">
            <fieldset className="flex gap-4 text-sm text-slate-700">
              <legend className="mb-1 text-xs font-medium text-slate-500">Buổi</legend>
              {cacBuoi(ngay.indexOf(ngayHop)).map((b) => (
                <label key={b} className="flex cursor-pointer items-center gap-2">
                  <input type="radio" name="buoi-moi" checked={buoiMoi === b} onChange={() => setBuoiMoi(b)} />
                  {TEN_BUOI[b]}
                </label>
              ))}
            </fieldset>
            {quanLy && <OTim loai="khach" nhan="Khách đã có mã" chon={khach} onChon={setKhach} />}
            {!khach && (
              <div>
                <label htmlFor="noi-moi" className="mb-1 block text-xs font-medium text-slate-500">
                  {quanLy ? "Hoặc ghi nơi cần đến" : "Nơi cần đến để mở mới"}
                </label>
                <input id="noi-moi" value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} placeholder="Ví dụ: các phòng khám sản đường Tô Hiệu" className={`${O} w-full`} />
              </div>
            )}
            {bao?.loi && <p className="text-sm text-red-600">{bao.t}</p>}
            <button
              type="button"
              disabled={dang || (!khach && !ghiChu.trim())}
              onClick={() =>
                lam(() => themKhach(tuan, nv.ma, ngayHop.ngay, buoiMoi, khach?.ma ?? null, khach ? null : ghiChu), undefined, () => {
                  setKhach(null);
                  setGhiChu("");
                  setHop(null);
                })
              }
              className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}
            >
              {dang ? "Đang lưu" : "Thêm vào tuyến"}
            </button>
          </div>
        </Hop>
      )}
    </>
  );
}
