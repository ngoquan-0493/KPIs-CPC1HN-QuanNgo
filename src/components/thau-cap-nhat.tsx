"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { docFileThau, type FileThau } from "@/lib/doc-file-thau";
import { Badge, Card } from "@/components/ui";

// Cap nhat bao cao thau hang thang (chi ASM). File duoc doc ngay trong trinh duyet (xem
// lib/doc-file-thau.ts), roi goi thang RPC thau_nap_bao_cao tu trinh duyet - KHONG qua server
// action vi Next.js gioi han than yeu cau 1 MB. Quyen ASM duoc kiem tra trong ham Postgres.
// Lan goi dau p_thu=true: Postgres chay that roi tu hoan tac, nen so xem truoc = so se nap.

type Tong = { so_dong: number; so_hd: number; so_khach: number; trung: number; thuc_hien: number; con_lai: number; ngay: string | null };
type KetQua = {
  error?: string;
  cu: Tong;
  moi: Tong & { het_han_hd: number; het_han_con: number; nhom_hd: number; nhom_khach: number; nhom_con: number };
  ma_la: { ma: string; ten: string; n: number }[];
  kh27: null | {
    cu: { so_dong: number; con_lai: number; muc_tieu: number };
    moi: { so_dong: number; con_lai: number; muc_tieu: number };
    chua_co_dong: { khach: string; ma_khach: string; sp: string; con: number }[];
  };
};

const so = (n: number) => Math.round(n).toLocaleString("vi-VN");
const ty = (n: number) => (n / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " tỷ";
const ngayVn = (d: string | null) => (d ? d.split("-").reverse().join("/") : "chưa có");
const NUT = "cursor-pointer rounded-xl px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export default function ThauCapNhat() {
  const router = useRouter();
  const oFile = useRef<HTMLInputElement>(null);
  const [mo, setMo] = useState(false);
  const [file, setFile] = useState<FileThau | null>(null);
  const [ngay, setNgay] = useState("");
  const [kh27, setKh27] = useState(true);
  const [xem, setXem] = useState<KetQua | null>(null);
  const [dang, setDang] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [xong, setXong] = useState<string | null>(null);

  async function goi(f: FileThau, ng: string, kh: boolean, thu: boolean): Promise<KetQua> {
    const { data, error } = await createClient().rpc("thau_nap_bao_cao", {
      p: { ten_file: f.ten_file, ngay: ng, so_dong_file: f.so_dong_file, hd: f.hd, ct: f.ct },
      p_kh27: kh,
      p_thu: thu,
    });
    if (error) throw new Error(error.message);
    const kq = data as KetQua;
    if (kq?.error) throw new Error(kq.error);
    return kq;
  }

  async function chay(viec: string, f: () => Promise<void>) {
    setLoi(null);
    setDang(viec);
    try {
      await f();
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Có lỗi không xác định, vui lòng thử lại.");
    } finally {
      setDang(null);
    }
  }

  function xemTruoc(f: FileThau, ng: string, kh: boolean) {
    setXem(null);
    if (!ng) return;
    void chay("Đang tính thử, chưa thay dữ liệu", async () => setXem(await goi(f, ng, kh, true)));
  }

  function chon(f: File | undefined) {
    if (!f) return;
    setXong(null);
    setFile(null);
    setXem(null);
    let kq: FileThau | null = null;
    void chay("Đang đọc file", async () => {
      kq = await docFileThau(f, f.name);
    }).then(() => {
      if (!kq) return;
      const ng = kq.ngay ?? "";
      // Trong nam 2027 so con lai giam dan theo hang da giao, keo theo muc tieu cac dong "Thau moi":
      // mac dinh khong dung vao Ke hoach 2027 nua, ASM tu chon neu muon.
      const kh = ng < "2027-01-01";
      setFile(kq);
      setNgay(ng);
      setKh27(kh);
      xemTruoc(kq, ng, kh);
    });
    if (oFile.current) oFile.current.value = "";
  }

  function dong() {
    setMo(false);
    setFile(null);
    setXem(null);
    setLoi(null);
    setXong(null);
  }

  if (!mo)
    return (
      <div className="-mt-3 mb-5 flex sm:justify-end">
        <button type="button" onClick={() => setMo(true)} className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}>
          Cập nhật báo cáo thầu
        </button>
      </div>
    );

  const dongSo: [string, string, string][] = xem
    ? [
        ["Ngày báo cáo", ngayVn(xem.cu.ngay), ngayVn(xem.moi.ngay)],
        ["Hợp đồng", so(xem.cu.so_hd), so(xem.moi.so_hd)],
        ["Khách hàng", so(xem.cu.so_khach), so(xem.moi.so_khach)],
        ["Dòng sản phẩm", so(xem.cu.so_dong), so(xem.moi.so_dong)],
        ["Giá trị trúng thầu", ty(xem.cu.trung), ty(xem.moi.trung)],
        ["Đã thực hiện", ty(xem.cu.thuc_hien), ty(xem.moi.thuc_hien)],
        ["Còn lại", ty(xem.cu.con_lai), ty(xem.moi.con_lai)],
      ]
    : [];
  const cuHon = !!xem?.cu.ngay && !!ngay && ngay < xem.cu.ngay;

  return (
    <Card className="mb-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 className="tieu-de text-base font-bold text-slate-900">Cập nhật báo cáo thầu</h2>
          <p className="min-w-0 flex-[1_1_20rem] text-sm text-slate-600">
            Chọn file BC Thầu PS của tháng (.xlsx). Chỉ sheet &quot;Chi tiết…&quot; được đọc, ngay trên máy của bạn. Bản mới thay toàn bộ bản đang có.
          </p>
        </div>
        <button type="button" onClick={dong} disabled={!!dang} className={`${NUT} text-slate-500 hover:bg-slate-100`}>
          Đóng
        </button>
      </div>

      <input
        ref={oFile}
        type="file"
        accept=".xlsx"
        aria-label="File báo cáo thầu"
        disabled={!!dang}
        onChange={(e) => chon(e.target.files?.[0])}
        className="mt-3 block w-full max-w-md cursor-pointer text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
      />

      <div aria-live="polite">
        {dang && <p className="mt-3 text-sm text-slate-600">{dang}…</p>}
        {loi && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{loi}</p>}
        {xong && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{xong}</p>}
      </div>

      {file && (
        <div className="mt-4 space-y-4 text-sm text-slate-700">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-medium text-slate-900">{file.ten_file}</span>
            <span className="text-xs text-slate-500">Sheet {file.sheet}</span>
            <label className="flex items-center gap-2 text-xs">
              Ngày báo cáo
              <input
                type="date"
                value={ngay}
                disabled={!!dang}
                onChange={(e) => {
                  setNgay(e.target.value);
                  xemTruoc(file, e.target.value, kh27);
                }}
                className="rounded-lg border border-slate-200 px-2 py-1"
              />
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={kh27}
                disabled={!!dang}
                onChange={(e) => {
                  setKh27(e.target.checked);
                  xemTruoc(file, ngay, e.target.checked);
                }}
              />
              Cập nhật cả Kế hoạch 2027 và Google Sheet
            </label>
          </div>

          {xem && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full max-w-xl text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                      <th className="py-1.5 pr-3">Chỉ số</th>
                      <th className="px-3 py-1.5 text-right">Đang dùng</th>
                      <th className="py-1.5 pl-3 text-right">File mới</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dongSo.map(([a, b, c]) => (
                      <tr key={a} className="border-b border-slate-100 last:border-0">
                        <td className="py-1.5 pr-3 text-slate-500">{a}</td>
                        <td className="px-3 py-1.5 text-right tabular-nums">{b}</td>
                        <td className="py-1.5 pl-3 text-right font-semibold tabular-nums text-slate-900">{c}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
                <li>
                  Khách nhóm tôi: {so(xem.moi.nhom_hd)} hợp đồng còn hiệu lực ở {so(xem.moi.nhom_khach)} khách, còn {ty(xem.moi.nhom_con)}.
                </li>
                <li>
                  Đã bỏ {so(file.so_at)} dòng của {so(file.so_hd_at)} hợp đồng AT (còn lại {ty(file.con_at)}).
                </li>
                {xem.moi.het_han_hd > 0 && (
                  <li>
                    {so(xem.moi.het_han_hd)} hợp đồng đã hết hạn (còn {ty(xem.moi.het_han_con)}): không tính vào tổng trên trang, vẫn tra được bằng bộ lọc
                    trạng thái.
                  </li>
                )}
                {file.gop.map((g) => (
                  <li key={g.so_hd + g.khach}>
                    {g.so_hd} ({g.khach}) có {g.so_dong} mặt hàng bị ghi hai lần, đã gộp lại.
                  </li>
                ))}
                {xem.kh27 && (
                  <li>
                    Kế hoạch 2027: {so(xem.kh27.cu.so_dong)} → {so(xem.kh27.moi.so_dong)} dòng thầu; mục tiêu năm{" "}
                    {(xem.kh27.cu.muc_tieu / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} →{" "}
                    {(xem.kh27.moi.muc_tieu / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} tỷ.
                  </li>
                )}
                {!!xem.kh27?.chua_co_dong.length && (
                  <li>
                    Có thầu nhưng chưa có dòng trong Kế hoạch chi tiết:{" "}
                    {xem.kh27.chua_co_dong
                      .slice(0, 10)
                      .map((c) => `${c.sp} tại ${c.khach} (còn ${so(c.con)})`)
                      .join("; ")}
                    {xem.kh27.chua_co_dong.length > 10 && ` và ${xem.kh27.chua_co_dong.length - 10} mục khác`}.
                  </li>
                )}
              </ul>

              {xem.ma_la.length > 0 && (
                <details className="text-xs text-slate-600">
                  <summary className="cursor-pointer font-medium text-amber-700">
                    {xem.ma_la.length} mã hàng chưa có trong danh mục chuẩn hoá (vẫn được nạp)
                  </summary>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {xem.ma_la.map((m) => (
                      <Badge key={m.ma} tone="neutral">
                        {m.ma} · {m.ten}
                      </Badge>
                    ))}
                  </div>
                </details>
              )}
              {file.loi.length > 0 && (
                <details className="text-xs text-slate-600" open>
                  <summary className="cursor-pointer font-medium text-red-700">{so(file.loi.length)} dòng lỗi sẽ bị bỏ qua</summary>
                  <p className="mt-1">
                    {file.loi
                      .slice(0, 20)
                      .map((l) => `dòng ${l.dong}: ${l.ly_do}`)
                      .join("; ")}
                    {file.loi.length > 20 && "…"}
                  </p>
                </details>
              )}
              {cuHon && <p className="text-xs font-medium text-red-700">File này cũ hơn bản đang dùng ({ngayVn(xem.cu.ngay)}).</p>}

              <button
                type="button"
                disabled={!!dang}
                onClick={() =>
                  void chay("Đang thay dữ liệu", async () => {
                    const kq = await goi(file, ngay, kh27, false);
                    setXong(
                      `Đã thay bằng báo cáo ngày ${ngayVn(kq.moi.ngay)}: ${so(kq.moi.so_hd)} hợp đồng, ${so(kq.moi.so_dong)} dòng.` +
                        (kh27 ? " Google Sheet Kế hoạch 2027 sẽ cập nhật sau vài phút." : ""),
                    );
                    setFile(null);
                    setXem(null);
                    router.refresh();
                  })
                }
                className={`${NUT} bg-blue-700 text-white hover:bg-blue-800`}
              >
                Thay dữ liệu bằng file này
              </button>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
