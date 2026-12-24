"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Card, EmptyState } from "@/components/ui";
import { so } from "@/lib/ke-hoach-2027";
import { dangGiao, LOAI_VIEC, trangThaiKeHoach, trieuDong, type DongKpiThang, type DongViec, type NvThang } from "@/lib/ke-hoach-thang";
import { duyet, guiDuyet, traLai } from "./actions";
import BangChiTieu from "./bang-chi-tieu";
import BangViec from "./bang-viec";
import ThemViec from "./them-viec";

const NUT = "cursor-pointer rounded-xl px-3.5 py-2 text-sm font-medium disabled:cursor-default disabled:opacity-50";
const khongDau = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

export default function KeHoachNhanVien({ thang, nv, dsNv, ds, kpi, viTri }: { thang: string; nv: NvThang; dsNv: NvThang[]; ds: DongViec[]; kpi: DongKpiThang[]; viTri: string }) {
  const router = useRouter();
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const [hoi, setHoi] = useState<"duyet" | "tra" | null>(null);
  const [lyDo, setLyDo] = useState("");
  const [phan, setPhan] = useState<"giao" | "chua">("giao");
  const [loai, setLoai] = useState("");
  const [q, setQ] = useState("");
  const [dang, chay] = useTransition();

  const laAsm = viTri === "ASM";
  const quanLy = laAsm || viTri === "SS";
  // SS khong sua duoc ke hoach da duyet; ASM sua thi ke hoach quay ve nhap, duyet lai moi ghi KPIs.
  const daDuyet = nv.duyet > 0 && nv.nhap === 0 && nv.cho === 0;
  const duocSua = quanLy && (laAsm || nv.duyet === 0);
  const tt = trangThaiKeHoach(nv);
  const lamMoi = () => router.refresh();

  const loc = useMemo(() => {
    const tu = khongDau(q.trim()).split(/\s+/).filter(Boolean);
    return ds.filter((d) => {
      if (dangGiao(d) !== (phan === "giao")) return false;
      if (loai && d.loai !== loai) return false;
      if (!tu.length) return true;
      const t = khongDau(`${d.ma_khach} ${d.ten_khach ?? ""} ${d.ma_sp} ${d.ten_sp ?? ""} ${d.tinh ?? ""}`);
      return tu.every((w) => t.includes(w));
    });
  }, [ds, phan, loai, q]);

  function lam(viec: () => Promise<{ error?: string; so?: number; chi_tieu?: number }>, xong: (r: { so?: number; chi_tieu?: number }) => string) {
    setBao(null);
    chay(async () => {
      const r = await viec();
      setHoi(null);
      if (r.error) return setBao({ loi: true, t: r.error });
      setBao({ loi: false, t: xong(r) });
      setLyDo("");
      router.refresh();
    });
  }

  return (
    <>
      <Card className="mb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">{nv.ten}</h2>
              <Badge tone={tt.tone}>{tt.ten}</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {so(nv.giao)} dòng việc với {so(nv.khach)} khách, chỉ tiêu {trieuDong(nv.dt)} triệu. Dự kiến đạt {trieuDong(nv.dk)} trên {trieuDong(nv.ke_hoach)} triệu của Kế hoạch 2027
              {nv.ke_hoach > nv.dk ? `, còn thiếu ${trieuDong(nv.ke_hoach - nv.dk)} triệu cần bù bằng mở mới.` : "."}
            </p>
            {nv.nhap > 0 && nv.duyet > 0 && <p className="mt-1 text-sm text-amber-700">Có thay đổi sau lần duyệt trước. Chỉ tiêu KPIs giữ số cũ cho đến khi duyệt lại.</p>}
            {quanLy && !laAsm && nv.duyet > 0 && <p className="mt-1 text-sm text-slate-500">Kế hoạch đã duyệt. Cần sửa thì báo ASM.</p>}
          </div>
          {quanLy && nv.giao > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {!laAsm && nv.nhap > 0 && nv.duyet === 0 && (
                <button type="button" disabled={dang} onClick={() => lam(() => guiDuyet(thang, nv.ma), (r) => `Đã gửi ${r.so} dòng cho ASM duyệt.`)} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
                  {dang ? "Đang gửi" : "Gửi ASM duyệt"}
                </button>
              )}
              {laAsm && !daDuyet && hoi === null && (
                <>
                  {nv.cho > 0 && (
                    <button type="button" disabled={dang} onClick={() => setHoi("tra")} className={`${NUT} border border-slate-200 bg-white text-slate-700 hover:border-slate-300`}>
                      Trả lại
                    </button>
                  )}
                  <button type="button" disabled={dang} onClick={() => setHoi("duyet")} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
                    {nv.duyet > 0 ? "Duyệt lại" : "Duyệt"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        {hoi === "duyet" && (
          <div className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
            <p>Duyệt {so(nv.giao)} dòng việc và ghi thành chỉ tiêu KPIs của {nv.ten}. Nhân viên sẽ thấy ở mục KPI.</p>
            <div className="mt-2 flex gap-2">
              <button type="button" disabled={dang} onClick={() => lam(() => duyet(thang, nv.ma), (r) => `Đã duyệt ${r.so} dòng việc và ghi ${r.chi_tieu} chỉ tiêu KPIs.`)} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
                {dang ? "Đang ghi" : "Duyệt và ghi KPIs"}
              </button>
              <button type="button" disabled={dang} onClick={() => setHoi(null)} className={`${NUT} text-blue-900 hover:bg-blue-100`}>
                Để sau
              </button>
            </div>
          </div>
        )}
        {hoi === "tra" && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
            <input value={lyDo} onChange={(e) => setLyDo(e.target.value)} placeholder="Cần SS sửa gì" aria-label="Lý do trả lại" className="min-w-64 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
            <button type="button" disabled={dang || !lyDo.trim()} onClick={() => lam(() => traLai(thang, nv.ma, lyDo), (r) => `Đã trả lại ${r.so} dòng cho SS sửa.`)} className={`${NUT} bg-slate-800 text-white`}>
              Trả lại cho SS
            </button>
            <button type="button" disabled={dang} onClick={() => setHoi(null)} className={`${NUT} text-slate-500`}>
              Để sau
            </button>
          </div>
        )}
        {bao && (
          <p role="status" className={`mt-3 text-sm ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>
            {bao.t}
          </p>
        )}
      </Card>

      <BangChiTieu thang={thang} maNv={nv.ma} kpi={kpi} duocSua={duocSua} onLuu={lamMoi} />

      <div className="mb-3 mt-6 flex flex-wrap items-center gap-2">
        <div className="flex gap-1.5" role="group" aria-label="Phần đang xem">
          {(
            [
              ["giao", `Đang giao (${so(nv.giao)})`],
              ["chua", `Chưa giao (${so(nv.chua_giao)})`],
            ] as const
          ).map(([k, t]) => (
            <button key={k} type="button" aria-pressed={phan === k} onClick={() => setPhan(k)} className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium ${phan === k ? "bg-blue-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>
              {t}
            </button>
          ))}
        </div>
        <select aria-label="Loại việc" value={loai} onChange={(e) => setLoai(e.target.value)} className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm outline-none focus:border-blue-500">
          <option value="">Mọi loại việc</option>
          {LOAI_VIEC.map((l) => (
            <option key={l.ma} value={l.ma}>
              {l.ten}
            </option>
          ))}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm khách hoặc sản phẩm" aria-label="Tìm khách hoặc sản phẩm" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-64" />
      </div>
      {duocSua && <ThemViec key={nv.ma} thang={thang} nv={nv} onLuu={lamMoi} />}
      {phan === "chua" && <p className="mb-3 text-sm text-slate-500">Khách mới mua một lần sản phẩm nhóm C và các dòng đã bỏ. Muốn đẩy sản phẩm nào thì bấm Giao.</p>}
      {loc.length ? (
        <BangViec ds={loc} dsNv={dsNv} duocSua={duocSua} onLuu={lamMoi} />
      ) : (
        <EmptyState>{ds.length === 0 ? "Chưa có khách nào được phân công cho người này. Thêm việc ở trên, hoặc chuyển khách từ SS sang." : "Không có dòng nào khớp."}</EmptyState>
      )}
    </>
  );
}
