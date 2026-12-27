import { LienKet as Link } from "@/components/dieu-huong";
import { Badge, Card, EmptyState } from "@/components/ui";
import { so } from "@/lib/ke-hoach-2027";
import { trangThaiKeHoach, trieuDong as trieu, type NvThang } from "@/lib/ke-hoach-thang";
import BieuDoNhom from "./bieu-do-nhom";

const COT: [keyof NvThang, string][] = [
  ["den_han", "Đến hạn"],
  ["tre", "Trễ nhịp"],
  ["lan2", "Mua lần 2"],
  ["thau", "Thầu"],
  ["mo_moi", "Mở mới"],
];
const cong = (ds: NvThang[], k: keyof NvThang) => ds.reduce((s, n) => s + Number(n[k] ?? 0), 0);
const thieu = (n: NvThang) => Math.max(0, n.ke_hoach - n.dk);

export default function BangNhanVien({ nv, ss, thang, laAsm, xem }: { nv: NvThang[]; ss: string; thang: string; laAsm: boolean; xem: "bieu-do" | "bang" }) {
  const nhom = [...new Map(nv.map((n) => [n.ma_ss, n.ten_ss ?? n.ma_ss])).entries()];
  const ds = ss ? nv.filter((n) => n.ma_ss === ss) : nv;
  const cho = ds.filter((n) => n.cho > 0).length;
  const xong = ds.filter((n) => n.giao > 0 && n.duyet === n.giao).length;
  const url = (thay: Record<string, string>) => {
    const p = new URLSearchParams({ thang });
    for (const [k, v] of Object.entries({ ss, xem: xem === "bang" ? "bang" : "", ...thay })) if (v) p.set(k, v);
    return `/ke-hoach-thang?${p.toString()}`;
  };
  if (!nv.length) return <EmptyState>Chưa có nhân viên nào trong phạm vi của anh/chị.</EmptyState>;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {nhom.length > 1 && (
          <nav className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Nhóm SS">
            {[["", "Tất cả nhóm"] as [string, string], ...nhom.map(([m, t]) => [m, `Nhóm ${t}`] as [string, string])].map(([m, t]) => (
              <Link
                key={m || "tat-ca"}
                href={url({ ss: m })}
                aria-current={m === ss ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${m === ss ? "bg-blue-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}
              >
                {t}
              </Link>
            ))}
          </nav>
        )}
        <nav className="flex rounded-xl border border-slate-200 bg-white p-1" aria-label="Cách xem">
          {(
            [
              ["bieu-do", "Biểu đồ"],
              ["bang", "Bảng số"],
            ] as const
          ).map(([k, t]) => (
            <Link key={k} href={url({ xem: k === "bang" ? "bang" : "" })} aria-current={k === xem ? "page" : undefined} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${k === xem ? "bg-slate-800 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
              {t}
            </Link>
          ))}
        </nav>
      </div>
      {xem === "bieu-do" ? (
        <>
          {(xong > 0 || cho > 0) && (
            <p className="mb-3 text-sm text-slate-600">
              {xong > 0 && `${xong} người đã duyệt. `}
              {cho > 0 && (laAsm ? `${cho} người đang chờ anh/chị duyệt.` : `${cho} người đang chờ ASM duyệt.`)}
            </p>
          )}
          <BieuDoNhom nv={ds} lienKet={Object.fromEntries(ds.map((n) => [n.ma, url({ nv: n.ma })]))} />
        </>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">
            {so(cong(ds, "giao"))} dòng việc, chỉ tiêu {trieu(cong(ds, "dt"))} triệu. Theo tỷ lệ ra đơn thật thì dự kiến đạt {trieu(cong(ds, "dk"))} trên {trieu(cong(ds, "ke_hoach"))} triệu của Kế hoạch 2027.{" "}
            {xong > 0 && `${xong} người đã duyệt. `}
            {cho > 0 && (laAsm ? `${cho} người đang chờ anh/chị duyệt.` : `${cho} người đang chờ ASM duyệt.`)}
          </p>
          <Card padding="p-0" className="overflow-hidden">
            <div className="max-h-[75vh] overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-500">
                  <tr className="[&>th]:whitespace-nowrap [&>th]:px-3 [&>th]:py-2.5 [&>th]:text-right [&>th]:font-medium">
                    <th className="!text-left">Nhân viên</th>
                    <th className="!text-left">Trạng thái</th>
                    <th>Khách</th>
                    <th>Dòng việc</th>
                    <th>Chỉ tiêu (triệu)</th>
                    <th>Kế hoạch 2027</th>
                    <th title="Theo tỷ lệ ra đơn thật của tháng 10 và 11/2026. Chưa gồm việc mở mới.">Dự kiến đạt</th>
                    <th>Còn thiếu</th>
                    {COT.map(([k, t]) => (
                      <th key={k}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nhom
                    .filter(([m]) => !ss || m === ss)
                    .map(([m, t]) => {
                      const g = ds.filter((n) => n.ma_ss === m);
                      return [
                        <tr key={m} className="border-t border-slate-200 bg-slate-50/70 font-medium text-slate-700 [&>td]:px-3 [&>td]:py-2 [&>td]:text-right [&>td]:tabular-nums">
                          <td className="!text-left">Nhóm {t}</td>
                          <td />
                          <td>{so(cong(g, "khach"))}</td>
                          <td>{so(cong(g, "giao"))}</td>
                          <td>{trieu(cong(g, "dt"))}</td>
                          <td>{trieu(cong(g, "ke_hoach"))}</td>
                          <td>{trieu(cong(g, "dk"))}</td>
                          <td>{trieu(g.reduce((s, n) => s + thieu(n), 0))}</td>
                          {COT.map(([k]) => (
                            <td key={k}>{trieu(cong(g, k))}</td>
                          ))}
                        </tr>,
                        ...g.map((n) => {
                          const tt = trangThaiKeHoach(n);
                          return (
                            <tr key={n.ma} className="border-t border-slate-100 text-slate-700 hover:bg-slate-50/60 [&>td]:px-3 [&>td]:py-2 [&>td]:text-right [&>td]:tabular-nums">
                              <td className="min-w-48 !text-left">
                                <Link href={url({ nv: n.ma })} className="font-medium text-blue-700 hover:underline">
                                  {n.ten}
                                </Link>
                                {n.vi_tri === "SS" && <span className="ml-1.5 text-xs text-slate-400">SS, gồm khách chưa phân công</span>}
                              </td>
                              <td className="whitespace-nowrap !text-left">
                                <Badge tone={tt.tone}>{tt.ten}</Badge>
                              </td>
                              <td>{so(n.khach)}</td>
                              <td>{so(n.giao)}</td>
                              <td className="font-semibold text-slate-900">{trieu(n.dt)}</td>
                              <td>{trieu(n.ke_hoach)}</td>
                              <td>{trieu(n.dk)}</td>
                              <td className={thieu(n) > 0.3 * n.ke_hoach && thieu(n) > 20e6 ? "font-medium text-amber-700" : ""}>{trieu(thieu(n))}</td>
                              {COT.map(([k]) => (
                                <td key={k} className="text-slate-500">
                                  {trieu(Number(n[k]))}
                                </td>
                              ))}
                            </tr>
                          );
                        }),
                      ];
                    })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
}
