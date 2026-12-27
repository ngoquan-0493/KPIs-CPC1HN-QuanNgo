import { LienKet as Link } from "@/components/dieu-huong";
import { Card } from "@/components/ui";
import { trieu, type MaTran } from "@/lib/ke-hoach-2027";

const MAU: Record<string, string> = {
  "●": "bg-emerald-100 text-emerald-800",
  "○": "bg-sky-100 text-sky-800",
  "▼": "bg-red-100 text-red-700",
  "★": "bg-amber-100 text-amber-800",
  "×": "bg-slate-200 text-slate-600",
  "☆": "bg-blue-100 text-blue-800",
};
const CHU_THICH: [string, string][] = [
  ["●", "Đã mua quý này"],
  ["○", "Đang mua, chờ đơn quý này"],
  ["▼", "Ngừng mua hơn 4 tháng"],
  ["★", "Trúng thầu, nhóm chưa bán"],
  ["☆", "Mục tiêu mở mới"],
  ["×", "ASM khác đang bán"],
];

export default function MaTranTab({ mt, url }: { mt: MaTran; url: (thay: Record<string, string>) => string }) {
  const sp = mt.sp ?? [];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
        {CHU_THICH.map(([k, t]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={`inline-flex h-5 w-5 items-center justify-center rounded ${MAU[k]}`}>{k}</span>
            {t}
          </span>
        ))}
        <span>Ô trống: chưa khai thác</span>
      </div>
      <Card padding="p-0" className="overflow-hidden">
        <div className="max-h-[72vh] overflow-auto">
          <table className="border-separate border-spacing-0 text-sm">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="sticky left-0 top-0 z-30 min-w-60 border-b border-r border-slate-200 bg-slate-50 px-3 py-2 text-left align-bottom font-medium">Khách hàng</th>
                <th className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50 px-2 py-2 text-right align-bottom font-medium">DT 2027</th>
                {sp.map((s) => (
                  <th key={s.ma} title={`${s.ten} (${s.ma})`} className={`sticky top-0 z-20 w-24 min-w-24 border-b border-slate-200 px-1.5 py-2 text-left align-bottom font-medium ${s.nhom === "A" ? "bg-blue-50 text-blue-900" : "bg-slate-50"}`}>
                    <span className="line-clamp-3">{s.ten.split(" - ")[0]}</span>
                    <span className="mt-1 block font-normal text-slate-400">
                      {s.nhom}, {s.phu} khách
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mt.ds.map((k) => (
                <tr key={k.ma} className="group">
                  <td className="sticky left-0 z-10 border-b border-r border-slate-100 bg-white px-3 py-1.5 group-hover:bg-slate-50">
                    <Link href={url({ khach: k.ma, tab: "chi-tiet" })} className="line-clamp-1 max-w-72 font-medium text-blue-700 hover:underline" title={k.ten ?? k.ma}>
                      {k.ten ?? k.ma}
                    </Link>
                    <span className="line-clamp-1 max-w-72 text-xs text-slate-400">
                      {k.ma}
                      {k.nv ? `, ${k.nv}` : ""}
                    </span>
                  </td>
                  <td className="border-b border-slate-100 px-2 py-1.5 text-right tabular-nums">{trieu(k.md)}</td>
                  {sp.map((s) => {
                    const o = k.o[s.ma];
                    return (
                      <td key={s.ma} className="border-b border-slate-100 px-1.5 py-1.5 group-hover:bg-slate-50/60">
                        {o && <span className={`inline-flex h-6 w-6 items-center justify-center rounded ${MAU[o] ?? ""}`}>{o}</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
