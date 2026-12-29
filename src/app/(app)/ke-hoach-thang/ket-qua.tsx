import { Fragment } from "react";
import { LienKet as Link } from "@/components/dieu-huong";
import CodeMoiDetail from "@/components/code-moi-detail";
import MoMoiSpttDetail from "@/components/mo-moi-sptt-detail";
import { Avatar, Badge, Card, EmptyState } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { formatDiem, hienThiKhach } from "@/lib/display";
import { tenThang, trieuDong } from "@/lib/ke-hoach-thang";
import { CHI_TIEU_ORDER, COT_KPI, isDoanhSoChiTieu, normCode, planValue, resultColor, tomTatKpi, type KetQuaChiTieu, type KpiRow } from "@/lib/ket-qua-kpi";
import { formatVnd } from "@/lib/sales-channel";

// Phan Ket qua cua Ke hoach thang (thay tab Tien do cua muc KPI cu): bang theo nhom SS, bam ten de xem tung chi tieu.
// Diem nhom = tong diem tung nhan vien (da ap tran). KPI rieng cua SS hien o dong rieng, khong cong vao nhom.

type Nv = { ma: string; ten: string; vi_tri: string; ma_ss: string | null };
type TongHop = { nv: Nv; kq: KetQuaChiTieu[]; diem: number; diemKh: number; chuaDuyet: number };

const COT = [
  ["Doanh số kê đơn - phòng mạch", "Kê đơn, phòng mạch"],
  ["Doanh số thầu", "Thầu"],
  ["Duy trì SPTT", "Duy trì SPTT"],
  ["Duy trì", "Duy trì"],
  ["Mở mới SPTT", "Mở mới SPTT"],
  ["Mở mới", "Mở mới"],
  ["Code mới", "Code mới"],
] as const;

const cong = (ds: number[]) => ds.reduce((s, n) => s + n, 0);
const phanTram = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "–");
const mauPt = (a: number, b: number) => (b <= 0 ? "text-slate-400" : a >= b ? "text-emerald-700" : a / b < 0.6 ? "text-red-700" : "text-amber-700");
const chuaDuyet = (ds: KpiRow[]) => ds.filter((k) => k["Trạng thái duyệt"] !== "da_duyet").length;

// Supabase tra toi da 1000 dong moi lan, 1 thang co the nhieu hon the.
async function docKpi(thang: string, maNv: string | null): Promise<{ ds: KpiRow[]; loi?: string }> {
  const supabase = await createClient();
  const ds: KpiRow[] = [];
  for (let tu = 0; ; tu += 1000) {
    let q = supabase.from("Chi tieu KPIs").select(COT_KPI).eq("thang_danh_gia", thang);
    if (maNv) q = q.in("ma_nhan_vien", [...new Set([maNv, normCode(maNv)])]);
    const { data, error } = await q.order("id").range(tu, tu + 999);
    if (error) return { ds, loi: error.message };
    ds.push(...((data ?? []) as unknown as KpiRow[]));
    if ((data ?? []).length < 1000) return { ds };
  }
}

function O({ ds }: { ds: KetQuaChiTieu[] }) {
  if (!ds.length) return <span className="text-slate-300">–</span>;
  const th = cong(ds.map((k) => k.thucHien));
  const kh = cong(ds.map((k) => k.keHoach));
  return ds[0].laTien ? (
    <>
      {trieuDong(th)}/{trieuDong(kh)} <span className={`ml-1 text-xs font-medium ${mauPt(th, kh)}`}>{phanTram(th, kh)}</span>
    </>
  ) : (
    <>
      {th}/{kh}
    </>
  );
}

function ODiem({ diem, kh }: { diem: number; kh: number }) {
  if (!kh) return <span className="text-slate-300">–</span>;
  return (
    <>
      {formatDiem(Math.round(diem))}/{formatDiem(Math.round(kh))} <span className={`ml-1 font-semibold ${mauPt(diem, kh)}`}>{phanTram(diem, kh)}</span>
    </>
  );
}

function BangNhom({ ds, nhom, lienKet }: { ds: TongHop[]; nhom: { ma: string; ten: string }[]; lienKet: (nv: string) => string }) {
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="max-h-[75vh] overflow-auto">
        <table className="co-dinh w-full text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-500">
            <tr className="[&>th]:whitespace-nowrap [&>th]:px-2.5 [&>th]:py-2.5 [&>th]:text-right [&>th]:font-medium">
              <th className="!text-left">Nhân viên</th>
              <th>Điểm</th>
              {COT.map(([k, t]) => (
                <th key={k} title={k}>
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {nhom.map((g) => {
              const nguoi = ds.filter((d) => d.nv.ma_ss === g.ma && d.nv.vi_tri !== "SS");
              const ss = ds.filter((d) => d.nv.ma === g.ma && d.kq.length > 0);
              return (
                <Fragment key={g.ma}>
                  <tr className="border-t border-slate-200 bg-slate-50 font-medium text-slate-800 [&>td]:whitespace-nowrap [&>td]:px-2.5 [&>td]:py-2 [&>td]:text-right [&>td]:tabular-nums">
                    <td className="!text-left">Nhóm {g.ten}</td>
                    <td>
                      <ODiem diem={cong(nguoi.map((d) => d.diem))} kh={cong(nguoi.map((d) => d.diemKh))} />
                    </td>
                    {COT.map(([k]) => (
                      <td key={k}>
                        <O ds={nguoi.flatMap((d) => d.kq.filter((x) => x.chiTieu === k))} />
                      </td>
                    ))}
                  </tr>
                  {[...ss, ...nguoi].map((d) => (
                    <tr key={d.nv.ma} className="border-t border-slate-100 text-slate-700 hover:bg-slate-50 [&>td]:whitespace-nowrap [&>td]:px-2.5 [&>td]:py-2 [&>td]:text-right [&>td]:tabular-nums">
                      <td className="!text-left">
                        <Link href={lienKet(d.nv.ma)} className="font-medium text-blue-700 hover:underline">
                          {d.nv.ten}
                        </Link>
                        {d.nv.vi_tri === "SS" && <p className="text-xs text-slate-400">SS, không cộng vào nhóm</p>}
                        {d.kq.length === 0 && <p className="text-xs text-slate-400">Chưa có chỉ tiêu</p>}
                        {d.chuaDuyet > 0 && (
                          <p className="text-xs text-amber-700">{d.chuaDuyet} dòng chưa duyệt</p>
                        )}
                      </td>
                      <td>
                        <ODiem diem={d.diem} kh={d.diemKh} />
                      </td>
                      {COT.map(([k]) => (
                        <td key={k}>
                          <O ds={d.kq.filter((x) => x.chiTieu === k)} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">Doanh số tính bằng triệu đồng, thực hiện/kế hoạch. Các chỉ tiêu còn lại là số dòng đạt trên tổng số dòng. Bấm tên để xem từng khách, từng sản phẩm.</p>
    </Card>
  );
}

function ChiTiet({ d, kpis, tenKhach }: { d: TongHop; kpis: KpiRow[]; tenKhach: Map<string, string> }) {
  return (
    <>
      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Avatar name={d.nv.ten} />
          <h2 className="tieu-de text-xl font-bold text-slate-900">{d.nv.ten}</h2>
          {d.chuaDuyet > 0 && <Badge tone="warning">{d.chuaDuyet} dòng chưa duyệt</Badge>}
          <p className="text-sm tabular-nums text-slate-600 sm:ml-auto">
            Tổng điểm <ODiem diem={d.diem} kh={d.diemKh} />
          </p>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 [&>th]:py-2 [&>th]:pr-3 [&>th]:font-medium">
                <th>Chỉ tiêu</th>
                <th>Thực hiện / Kế hoạch</th>
                <th>Điểm</th>
              </tr>
            </thead>
            <tbody>
              {d.kq.map((k) => (
                <tr key={k.chiTieu} className="border-b border-slate-100 last:border-0 [&>td]:py-2 [&>td]:pr-3">
                  <td className="text-slate-900">{k.chiTieu}</td>
                  <td className="tabular-nums text-slate-700">
                    {k.laTien ? `${formatVnd(k.thucHien)} / ${formatVnd(k.keHoach)}` : `${k.thucHien}/${k.keHoach} dòng đạt`}
                    {k.nguong != null && `, cần ${k.nguong} dòng để đủ điểm`}
                  </td>
                  <td>
                    <Badge tone={k.dat ? "success" : "neutral"}>
                      {formatDiem(k.diem)}/{formatDiem(k.diemKeHoach)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card padding="p-0" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 [&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
                <th>Chỉ tiêu</th>
                <th>Chi tiết</th>
                <th>Khách</th>
                <th className="text-right">Kế hoạch</th>
                <th className="text-right">Thực hiện</th>
                <th className="text-right">% đạt</th>
                <th className="text-right">Điểm</th>
                <th>Kết quả</th>
              </tr>
            </thead>
            <tbody>
              {kpis.map((k, i) => {
                const tien = isDoanhSoChiTieu(k["Chỉ tiêu"]);
                const kh = planValue(k);
                const th = k["Số lượng thực hiện"];
                const tl = k["Tỉ trọng thực hiện/kế hoạch"];
                const chung = { maNhanVien: k["Mã Nhân viên"], ketQua: k["Kết quả"] ?? "", thangDanhGia: k["Tháng đánh giá"] };
                const sanPham = k["Chi tiết Kế hoạch/sản phẩm"] ?? "";
                return (
                  <tr key={i} className="border-b border-slate-100 last:border-0 [&>td]:px-3 [&>td]:py-2">
                    <td className="whitespace-nowrap text-slate-900">{k["Chỉ tiêu"]}</td>
                    <td className="min-w-52 text-slate-700">{tien ? "–" : sanPham || "–"}</td>
                    <td className="text-slate-700">{k["Mã khách"] ? hienThiKhach(tenKhach.get(k["Mã khách"]), k["Mã khách"]) : "–"}</td>
                    <td className="text-right tabular-nums text-slate-700">{kh == null ? "–" : tien ? formatVnd(kh) : kh}</td>
                    <td className="text-right tabular-nums text-slate-700">{th == null ? "–" : tien ? formatVnd(th) : th}</td>
                    <td className="text-right tabular-nums text-slate-700">{tl == null ? "–" : `${(tl * 100).toFixed(0)}%`}</td>
                    <td className="text-right tabular-nums text-slate-700">{k["Điểm KPIs"] == null ? "–" : formatDiem(k["Điểm KPIs"])}</td>
                    <td>
                      {k["Chỉ tiêu"] === "Mở mới SPTT" ? (
                        <MoMoiSpttDetail {...chung} sanPham={sanPham} />
                      ) : k["Chỉ tiêu"] === "Mở mới" ? (
                        <MoMoiSpttDetail {...chung} sanPham={sanPham} table="chi_tiet_mo_moi" />
                      ) : k["Chỉ tiêu"] === "Code mới" ? (
                        <CodeMoiDetail {...chung} />
                      ) : (
                        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${resultColor(k["Kết quả"])}`}>{k["Kết quả"] || "Chưa tính"}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export default async function KetQua({ thang, ss, nv, maMinh, viTri }: { thang: string; ss: string; nv: string; maMinh: string; viTri: string }) {
  const supabase = await createClient();
  const maNv = viTri === "NVKD" ? maMinh : nv;
  const [nvRes, kpiRes] = await Promise.all([
    supabase.from("Danh sach nhan vien").select("ma:ma_nhan_vien,ten:ten_nhan_vien,vi_tri,ma_ss").neq("vi_tri", "ASM").order("ten_nhan_vien"),
    docKpi(thang, maNv || null),
  ]);
  const loi = nvRes.error?.message ?? kpiRes.loi;
  if (loi) return <Card className="text-sm text-red-700">Chưa tải được kết quả: {loi}. Tải lại trang sau ít phút.</Card>;

  const theoMa = new Map<string, KpiRow[]>();
  for (const k of kpiRes.ds) {
    const m = normCode(k["Mã Nhân viên"]);
    theoMa.set(m, [...(theoMa.get(m) ?? []), k]);
  }
  const gom = (n: Nv): TongHop => {
    const ds = theoMa.get(normCode(n.ma)) ?? [];
    const kq = tomTatKpi(ds);
    return { nv: n, kq, diem: cong(kq.map((k) => k.diem)), diemKh: cong(kq.map((k) => k.diemKeHoach)), chuaDuyet: chuaDuyet(ds) };
  };
  const dsNv = (nvRes.data ?? []) as Nv[];
  const url = (thay: Record<string, string>) => {
    const p = new URLSearchParams({ muc: "ket-qua", thang });
    for (const [k, v] of Object.entries({ ss, ...thay })) if (v) p.set(k, v);
    return `/ke-hoach-thang?${p.toString()}`;
  };

  if (maNv) {
    const n = dsNv.find((x) => normCode(x.ma) === normCode(maNv));
    if (!n) return <EmptyState>Không tìm thấy nhân viên này trong phạm vi anh/chị quản lý.</EmptyState>;
    const kpis = [...(theoMa.get(normCode(n.ma)) ?? [])].sort((a, b) => (CHI_TIEU_ORDER[a["Chỉ tiêu"] ?? ""] ?? 9) - (CHI_TIEU_ORDER[b["Chỉ tiêu"] ?? ""] ?? 9));
    const maKhach = [...new Set(kpis.map((k) => k["Mã khách"]).filter((m): m is string => !!m))];
    const { data: khach } = maKhach.length ? await supabase.from("khach_hang_master").select("ma_khach,ten_khach").in("ma_khach", maKhach) : { data: [] };
    const tenKhach = new Map((khach ?? []).filter((k) => k.ten_khach).map((k) => [k.ma_khach as string, k.ten_khach as string]));
    return (
      <>
        {viTri !== "NVKD" && (
          <Link href={url({})} className="mb-4 inline-block text-sm font-medium text-blue-700 hover:underline">
            Về danh sách nhân viên
          </Link>
        )}
        {kpis.length ? <ChiTiet d={gom(n)} kpis={kpis} tenKhach={tenKhach} /> : <EmptyState>{`${n.ten} chưa có chỉ tiêu KPIs cho ${tenThang(thang).toLowerCase()}.`}</EmptyState>}
      </>
    );
  }

  if (!kpiRes.ds.length) return <EmptyState>{`${tenThang(thang)} chưa có chỉ tiêu KPIs nào.`}</EmptyState>;
  const tenNv = new Map(dsNv.map((n) => [n.ma, n.ten]));
  const nhom = [...new Set(dsNv.map((n) => (n.vi_tri === "SS" ? n.ma : n.ma_ss)).filter((m): m is string => !!m))]
    .map((ma) => ({ ma, ten: tenNv.get(ma) ?? ma }))
    .sort((a, b) => a.ten.localeCompare(b.ten, "vi"));
  return (
    <>
      {nhom.length > 1 && (
        <nav className="thanh-tab mb-4" aria-label="Nhóm SS">
          {[{ ma: "", ten: "" }, ...nhom].map((g) => (
            <Link key={g.ma || "tat-ca"} href={url({ ss: g.ma })} aria-current={g.ma === ss ? "page" : undefined} className={`tab ${g.ma === ss ? "dang-chon" : ""}`}>
              {g.ma ? `Nhóm ${g.ten}` : "Tất cả nhóm"}
            </Link>
          ))}
        </nav>
      )}
      <BangNhom ds={dsNv.map(gom)} nhom={ss ? nhom.filter((g) => g.ma === ss) : nhom} lienKet={(ma) => url({ nv: ma })} />
    </>
  );
}
