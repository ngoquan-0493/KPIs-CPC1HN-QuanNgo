"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Card } from "@/components/ui";
import { so, type KetQuaTim } from "@/lib/ke-hoach-2027";
import { cacNgay, coViTri, congNgay, homNay, khuVuc, kmNgay, loaiGhe, MAU, ngayThang, tongTrieu, TRANG_THAI, vuotQuyTac, type LanGhe, type NvTuyen } from "@/lib/cung-tuyen";
import { trieuDong } from "@/lib/ke-hoach-thang";
import { OTim } from "../ke-hoach-2027/them-dong";
import { boKhach, doiNgay, duyetTuyen, guiTuyen, themKhach, traTuyen, xepThang } from "./actions";
import BanDo from "./ban-do";
import ChuThich from "./chu-thich";

const NUT = "cursor-pointer rounded-xl px-3.5 py-2 text-sm font-medium disabled:cursor-default disabled:opacity-50";
const O = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export default function TuyenNhanVien({ tuan, nv, quanLy, ngayDau }: { tuan: string; nv: NvTuyen; quanLy: boolean; ngayDau: string | null }) {
  const router = useRouter();
  const ngay = cacNgay(tuan);
  const nay = homNay();
  const [chon, setChon] = useState(() => ngay.find((d) => d.ngay === ngayDau)?.ngay ?? ngay.find((d) => d.ngay === nay)?.ngay ?? ngay[0].ngay);
  const [keo, setKeo] = useState<number | null>(null);
  const [them, setThem] = useState(false);
  const [khach, setKhach] = useState<KetQuaTim | null>(null);
  const [ghiChu, setGhiChu] = useState("");
  const [hoi, setHoi] = useState<"xep" | "tra" | null>(null);
  const [lyDo, setLyDo] = useState("");
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [dang, chay] = useTransition();

  const daQua = congNgay(tuan, 5) < nay;
  const duocSua = !daQua && (quanLy || nv.trang_thai === "nhap");
  const ds = nv.ghe.filter((g) => g.ngay === chon);
  const chua = nv.ghe.filter((g) => !g.ngay);
  const khac = nv.ghe.filter((g) => g.ngay && g.ngay !== chon);
  const d = ngay.find((x) => x.ngay === chon)!;
  const loi = vuotQuyTac(ds);
  const tt = TRANG_THAI[nv.trang_thai];

  function lam(viec: () => Promise<{ error?: string; luot?: number }>, xong?: string | ((r: { luot?: number }) => string), sau?: () => void) {
    setBao(null);
    chay(async () => {
      const r = await viec();
      setHoi(null);
      if (r.error) return setBao({ loi: true, t: r.error });
      if (xong) setBao({ loi: false, t: typeof xong === "string" ? xong : xong(r) });
      sau?.();
      router.refresh();
    });
  }
  const chuyen = (id: number, sang: string | null) => lam(() => doiNgay(id, sang));

  function dongKhach(g: LanGhe, stt: number | null) {
    const m = MAU[loaiGhe(g)];
    return (
      <li key={g.id} draggable={duocSua} onDragStart={() => setKeo(g.id)} onDragEnd={() => setKeo(null)} className={`grid grid-cols-[32px_minmax(0,1fr)] gap-x-3 border-t border-slate-100 py-3 first:border-t-0 ${duocSua ? "md:cursor-grab" : ""} ${keo === g.id ? "opacity-40" : ""}`}>
        <span className="grid h-8 w-8 place-items-center rounded-full text-sm font-bold" style={{ background: m.nen, color: m.chu }}>
          {stt ?? "–"}
        </span>
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-slate-900">{g.ten}</p>
            {g.v > 0 && <p className="whitespace-nowrap text-sm font-semibold tabular-nums text-slate-900">{trieuDong(g.v)} triệu</p>}
          </div>
          <p className="text-sm text-slate-500">
            {m.ten}
            {g.so_lan && g.so_lan > 1 ? `, ghé lần ${g.lan}/${g.so_lan} trong tháng` : ""}
            {!coViTri(g) && g.khach ? ", chưa có vị trí trên Sổ tay" : ""}
          </p>
          {g.dia_chi && <p className="text-sm text-slate-500">{g.dia_chi}</p>}
          {g.sp.length > 0 && (
            <ul className="mt-1 text-sm text-slate-700">
              {g.sp.map(([ten, sl], i) => (
                <li key={i}>
                  {ten}: tối thiểu <span className="font-medium tabular-nums">{so(sl)}</span>
                </li>
              ))}
            </ul>
          )}
          {g.loai === "ke_hoach" && !g.co_viec && <p className="text-sm text-amber-700">Khách này không còn chỉ tiêu của {nv.ten} trong tháng. Nên xếp lại tuyến.</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {coViTri(g) && (
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${g.la},${g.lo}`} target="_blank" rel="noreferrer" className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800 hover:bg-blue-100">
                Chỉ đường
              </a>
            )}
            {duocSua && (
              <select aria-label={`Ngày ghé ${g.ten}`} value={g.ngay ?? ""} disabled={dang} onChange={(e) => chuyen(g.id, e.target.value || null)} className={`${O} cursor-pointer py-1.5`}>
                <option value="">Chưa xếp ngày</option>
                {ngay.map((x) => (
                  <option key={x.ngay} value={x.ngay}>
                    {x.thu}, {ngayThang(x.ngay)}
                  </option>
                ))}
              </select>
            )}
            {duocSua && (
              <button type="button" disabled={dang} onClick={() => lam(() => boKhach(g.id))} className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-slate-500 hover:bg-slate-100 hover:text-red-600">
                Bỏ khỏi tuần
              </button>
            )}
          </div>
        </div>
      </li>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900">{nv.ten}</h2>
            <Badge tone={tt.tone}>{tt.ten}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {nv.ghe.length - chua.length}/{nv.ghe.length} lượt ghé tuần này đã có ngày.
            {duocSua && " Đổi ngày ở từng khách"}
            {duocSua && <span className="hidden md:inline">, hoặc kéo khách thả vào ô ngày</span>}
            {duocSua && "."}
          </p>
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
            {!quanLy && nv.trang_thai === "nhap" && nv.ghe.length > chua.length && (
              <button type="button" disabled={dang} onClick={() => lam(() => guiTuyen(tuan, nv.ma), "Đã gửi tuyến cho SS duyệt.")} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
                Gửi SS duyệt
              </button>
            )}
            {quanLy && nv.trang_thai !== "da_duyet" && nv.ghe.length > chua.length && (
              <button type="button" disabled={dang} onClick={() => lam(() => duyetTuyen(tuan, [nv.ma]), `Đã duyệt tuyến tuần này của ${nv.ten}.`)} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
                Duyệt tuyến này
              </button>
            )}
          </div>
        )}
      </div>
      {hoi === "xep" && (
        <div className="mb-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
          <p>Xếp lại các tuần còn nháp trong tháng theo chỉ tiêu mới nhất. Các lần đổi ngày sẽ mất, khách mở mới đã thêm thì giữ nguyên.</p>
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

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-6" role="group" aria-label="Ngày trong tuần">
        {ngay.map((x) => {
          const o = nv.ghe.filter((g) => g.ngay === x.ngay);
          const bat = x.ngay === chon;
          return (
            <button
              key={x.ngay}
              type="button"
              aria-pressed={bat}
              onClick={() => setChon(x.ngay)}
              onDragOver={(e) => keo != null && e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (keo != null && nv.ghe.find((g) => g.id === keo)?.ngay !== x.ngay) chuyen(keo, x.ngay);
                setKeo(null);
              }}
              className={`flex min-h-[88px] min-w-36 shrink-0 cursor-pointer flex-col justify-between rounded-xl border p-3 text-left text-sm ${bat ? "border-blue-700 bg-blue-700 text-white" : o.length ? "border-slate-200 bg-white text-slate-700 hover:border-blue-400" : "border-dashed border-amber-500 bg-amber-50 text-amber-800"} ${keo != null && !bat ? "ring-2 ring-blue-300" : ""}`}
            >
              <span className="font-semibold">
                {x.thu}, {ngayThang(x.ngay)}
              </span>
              <span className="line-clamp-1">{o.length ? khuVuc(o).slice(0, 2).join(", ") || "Khách mới" : "Trống"}</span>
              <span className="tabular-nums">{o.length ? `${o.length} khách, ${trieuDong(tongTrieu(o))} triệu` : "Thêm mở mới"}</span>
            </button>
          );
        })}
      </div>

      <div className={`grid items-start gap-4 lg:grid-cols-2 ${dang ? "opacity-70" : ""}`}>
        <Card>
          <h3 className="text-base font-semibold text-slate-900">
            {d.thu}, {ngayThang(d.ngay)}: {ds.length ? `${ds.length} khách${ds.length > 1 ? `, khoảng ${Math.round(kmNgay(ds))} km` : ""}` : "chưa có khách"}
          </h3>
          {loi.length > 0 && <p className="mt-1 text-sm text-red-700">Vượt quy tắc: {loi.join(", ")}.</p>}
          {ds.length > 0 && <ol className="mt-2">{ds.map((g, i) => dongKhach(g, i + 1))}</ol>}
          {duocSua &&
            (them ? (
              <div className="mt-3 space-y-3 rounded-xl bg-slate-50 p-3">
                {quanLy && <OTim loai="khach" nhan="Khách đã có mã" chon={khach} onChon={setKhach} />}
                {!khach && (
                  <div>
                    <label htmlFor="noi-moi" className="mb-1 block text-xs font-medium text-slate-500">
                      {quanLy ? "Hoặc ghi nơi cần đến" : "Nơi cần đến để mở mới"}
                    </label>
                    <input id="noi-moi" value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} placeholder="Ví dụ: các phòng khám sản đường Tô Hiệu" className={`${O} w-full`} />
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={dang || (!khach && !ghiChu.trim())}
                    onClick={() =>
                      lam(() => themKhach(tuan, nv.ma, chon, khach?.ma ?? null, khach ? null : ghiChu), undefined, () => {
                        setKhach(null);
                        setGhiChu("");
                        setThem(false);
                      })
                    }
                    className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}
                  >
                    {dang ? "Đang lưu" : `Thêm vào ${d.thu.toLowerCase()}`}
                  </button>
                  <button type="button" onClick={() => setThem(false)} className={`${NUT} text-slate-500`}>
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setThem(true)} className={`${NUT} mt-3 border border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50`}>
                Thêm khách mở mới
              </button>
            ))}
        </Card>
        <div className="space-y-4">
          <Card padding="p-3">
            <BanDo ngay={ds} khac={khac} />
            <div className="px-1 pt-3">
              <ChuThich />
              <p className="mt-1.5 text-xs text-slate-500">Chấm xám là khách của các ngày khác trong tuần. Quãng đường ước tính giữa các khách, chưa tính đoạn từ nhà đi và về.</p>
            </div>
          </Card>
          {chua.length > 0 && (
            <Card>
              <h3 className="text-base font-semibold text-slate-900">Chưa có ngày: {chua.length} khách</h3>
              <ul className="mt-2">{chua.map((g) => dongKhach(g, null))}</ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
