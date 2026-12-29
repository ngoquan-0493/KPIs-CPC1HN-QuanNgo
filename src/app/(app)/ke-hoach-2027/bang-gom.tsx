import { LienKet as Link } from "@/components/dieu-huong";
import { Badge, Card } from "@/components/ui";
import { pct, so, tang, toneTrangThai, trangThaiGom, trieu, type DongGom } from "@/lib/ke-hoach-2027";
import SuaSanPham from "./sua-san-pham";

const TD = "whitespace-nowrap px-3 py-2 text-right tabular-nums";

// Bang gom theo nhan vien / san pham / khach hang. Cot ket qua chi hien khi da co doanh so 2027.
export default function BangGom({
  theo,
  ds,
  laAsm,
  d,
  url,
}: {
  theo: "nv" | "sp" | "khach";
  ds: DongGom[];
  laAsm: boolean;
  d: { tyLe: number; coSo: boolean; tl: Record<string, string> };
  url: (thay: Record<string, string>) => string;
}) {
  const sp = theo === "sp";
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="max-h-[72vh] overflow-auto">
        <table className="co-dinh w-full text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-500">
            <tr className="[&>th]:whitespace-nowrap [&>th]:px-3 [&>th]:py-2.5 [&>th]:text-right [&>th]:font-medium">
              <th className="!text-left">{theo === "nv" ? "Nhân viên" : sp ? "Sản phẩm" : "Khách hàng"}</th>
              <th>{sp ? "Số khách" : theo === "nv" ? "Số khách" : "Số sản phẩm"}</th>
              {theo === "nv" && <th>Điểm bán</th>}
              <th>Phải có đơn quý này</th>
              {sp && <th>Giá chưa VAT</th>}
              {sp && <th>SL 2026 ước</th>}
              {sp && <th>SL 2027</th>}
              <th>DT 2026 ước</th>
              <th>DT 2027</th>
              <th>So 2026</th>
              <th>DT quý này</th>
              {d.coSo && (
                <>
                  <th>Đã đạt</th>
                  <th>% DT</th>
                  <th>% phủ</th>
                  <th>Trạng thái</th>
                  <th className="!text-left">Nguyên nhân chính</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {ds.map((r) => {
              const pDt = r.dmq ? (r.dtq ?? 0) / r.dmq : null;
              const pPhu = r.p1 ? r.p2 / r.p1 : null;
              const tt = trangThaiGom(r.dtq, r.dmq, d.tyLe, d.tl, d.coSo);
              const nguyenNhan =
                (tt === "Chậm" || tt === "Nguy cơ") && pPhu != null && pDt != null
                  ? pPhu <= pDt / Math.max(pPhu, 0.0001)
                    ? theo === "khach"
                      ? "Thiếu mặt hàng"
                      : "Thiếu điểm bán"
                    : theo === "khach"
                      ? "Thiếu lượng mỗi mặt hàng"
                      : "Thiếu lượng mỗi điểm"
                  : "";
              return (
                <tr key={r.ma ?? "?"} className="border-t border-slate-100 text-slate-700 hover:bg-slate-50">
                  <td className="min-w-60 px-3 py-2">
                    <Link
                      href={url(theo === "nv" ? { nv: r.ma ?? "", tab: "chi-tiet" } : sp ? { sp: r.ma ?? "", q: "", tab: "tong-quan" } : { khach: r.ma ?? "", tab: "chi-tiet" })}
                      className="font-medium text-blue-700 hover:underline"
                    >
                      {r.ten ?? r.ma ?? "Chưa rõ"}
                    </Link>
                    <p className="text-xs text-slate-400">
                      {theo === "nv" ? `Nhóm ${r.phu ?? "chưa rõ"}` : sp ? `${r.ma}, nhóm ${r.phu}` : `${r.ma}${r.phu ? `, ${r.phu}` : ""}`}
                    </p>
                  </td>
                  <td className={TD}>{so(theo === "khach" ? r.sp : r.khach)}</td>
                  {theo === "nv" && <td className={TD}>{so(r.diem)}</td>}
                  <td className={TD}>{so(r.p1)}</td>
                  {sp && (
                    <td className={TD}>
                      {laAsm && r.ma && r.ma !== "C-GOP" ? <SuaSanPham ma={r.ma} ten={r.ten ?? r.ma} nhom={r.phu ?? "C"} gia={r.gia ?? null} /> : so(r.gia)}
                    </td>
                  )}
                  {sp && <td className={TD}>{so(r.slu)}</td>}
                  {sp && <td className={TD}>{so(r.mt)}</td>}
                  <td className={TD}>{trieu(r.du)}</td>
                  <td className={`${TD} font-semibold text-slate-900`}>{trieu(r.md)}</td>
                  <td className={TD}>{tang(r.md, r.du)}</td>
                  <td className={TD}>{trieu(r.dmq)}</td>
                  {d.coSo && (
                    <>
                      <td className={TD}>{trieu(r.dtq)}</td>
                      <td className={TD}>{pct(pDt)}</td>
                      <td className={TD}>{pct(pPhu)}</td>
                      <td className={TD}>
                        <Badge tone={toneTrangThai(tt)}>{tt}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">{nguyenNhan}</td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
