import { LienKet as Link } from "@/components/dieu-huong";
import { createClient } from "@/lib/supabase/server";
import { getCurrentEmployee } from "@/lib/current-employee";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { congNgay, homNay, tenTuan, tuanMacDinh, type TuyenTuan } from "@/lib/cung-tuyen";
import LuoiNhom from "./luoi-nhom";
import QuyTac from "./quy-tac";
import TuyenNhanVien from "./tuyen-nhan-vien";

// Cung tuyen tuan: he thong xep tu chi tieu thang va vi tri khach, nhan vien chinh, SS duyet.

type ThamSo = { tuan?: string; ss?: string; nv?: string; ngay?: string };
const thu2 = (iso: string) => congNgay(iso, -((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7));

export default async function CungTuyenPage({ searchParams }: { searchParams: Promise<ThamSo> }) {
  const sp = await searchParams;
  const employee = await getCurrentEmployee();
  if (!employee) return null;
  const viTri = employee["Vị trí"];
  const supabase = await createClient();
  const doc = async (tuan: string) => {
    const { data, error } = await supabase.rpc("ct_xem", { p_tuan: tuan });
    return { tq: data as TuyenTuan | null, loi: error?.message };
  };
  const xin = sp.tuan && /^\d{4}-\d{2}-\d{2}$/.test(sp.tuan) && !Number.isNaN(Date.parse(sp.tuan)) ? thu2(sp.tuan) : thu2(homNay());
  let { tq, loi } = await doc(xin);
  // Tuan dang xin khong co ke hoach thi mo tuan gan nhat co ke hoach
  if (tq && tq.ds_tuan.length && (!tq.ds_tuan.includes(xin) || (!sp.tuan && tuanMacDinh(tq.ds_tuan) !== xin))) ({ tq, loi } = await doc(tuanMacDinh(tq.ds_tuan)!));

  const khung = (nd: React.ReactNode, tuan?: string, nut?: React.ReactNode) => (
    <div className="mx-auto max-w-[1600px] p-6 lg:p-8">
      <PageHeader title="Cung tuyến" description={tuan ? `Tuần ${tenTuan(tuan)}` : "Lịch ghé khách theo tuần"} actions={nut} />
      {nd}
    </div>
  );
  if (!tq) return khung(<Card className="text-sm text-red-700">Chưa tải được cung tuyến: {loi ?? "không có dữ liệu"}. Tải lại trang sau ít phút.</Card>);
  if (!tq.ds_tuan.length) return khung(<EmptyState>Chưa có kế hoạch tháng nào nên chưa xếp được cung tuyến.</EmptyState>);

  const tuan = tq.tuan;
  const laNv = viTri === "NVKD";
  const nv = laNv ? tq.nv.find((n) => n.ma === employee["Mã nhân viên"]) : sp.nv ? tq.nv.find((n) => n.ma === sp.nv) : undefined;
  const nhom = [...new Map(tq.nv.map((n) => [n.ma_ss, n.ten_ss ?? n.ma_ss])).entries()];
  const ss = nv?.ma_ss ?? nhom.find(([m]) => m === sp.ss)?.[0] ?? nhom.find(([m]) => tq.nv.some((n) => n.ma_ss === m && n.ghe.length > 0))?.[0] ?? nhom[0]?.[0] ?? "";
  const url = (thay: Partial<ThamSo>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ tuan, ss: laNv ? "" : ss, nv: laNv ? "" : nv?.ma, ...thay })) if (v) p.set(k, v);
    return `/cung-tuyen?${p.toString()}`;
  };
  const vi = tq.ds_tuan.indexOf(tuan);
  const doiTuan = (
    <nav className="flex items-center gap-2" aria-label="Chọn tuần">
      {[
        { t: "Tuần trước", den: tq.ds_tuan[vi - 1] },
        { t: "Tuần sau", den: tq.ds_tuan[vi + 1] },
      ].map((x) =>
        x.den ? (
          <Link key={x.t} href={url({ tuan: x.den })} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300">
            {x.t}
          </Link>
        ) : (
          <span key={x.t} className="rounded-xl border border-slate-100 px-3 py-1.5 text-sm text-slate-400">
            {x.t}
          </span>
        ),
      )}
    </nav>
  );

  if (laNv || sp.nv) {
    if (!nv) return khung(<EmptyState>Không tìm thấy nhân viên này trong phạm vi anh/chị quản lý.</EmptyState>, tuan, doiTuan);
    return khung(
      <>
        {!laNv && (
          <Link href={url({ nv: "" })} className="mb-4 inline-block text-sm font-medium text-blue-700 hover:underline">
            Về lưới tuần của nhóm
          </Link>
        )}
        {nv.ghe.length === 0 && nv.co_vi_tri === 0 ? (
          <EmptyState>Chưa có vị trí khách nên chưa xếp được tuyến cho {nv.ten}.</EmptyState>
        ) : (
          <TuyenNhanVien key={`${tuan}|${nv.ma}|${sp.ngay ?? ""}`} tuan={tuan} nv={nv} quanLy={!laNv} ngayDau={sp.ngay ?? null} />
        )}
      </>,
      tuan,
      doiTuan,
    );
  }

  const cua = tq.nv.filter((n) => n.ma_ss === ss);
  return khung(
    <>
      {nhom.length > 1 && (
        <nav className="mb-4 flex gap-1.5 overflow-x-auto pb-1" aria-label="Nhóm SS">
          {nhom.map(([m, t]) => (
            <Link key={m} href={url({ ss: m })} aria-current={m === ss ? "page" : undefined} className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${m === ss ? "bg-blue-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>
              Nhóm {t}
            </Link>
          ))}
        </nav>
      )}
      {tq.quy_tac && <QuyTac key={JSON.stringify(tq.quy_tac)} ds={tq.quy_tac} laAsm={viTri === "ASM"} />}
      {cua.some((n) => n.co_vi_tri > 0 || n.ghe.length > 0) ? (
        <LuoiNhom key={`${tuan}|${ss}`} tuan={tuan} nv={cua} lienKet={Object.fromEntries(cua.map((n) => [n.ma, url({ nv: n.ma })]))} />
      ) : (
        <EmptyState>Nhóm này chưa có vị trí khách nên chưa xếp được tuyến. Đang chạy thử với nhóm Hằng trước.</EmptyState>
      )}
    </>,
    tuan,
    doiTuan,
  );
}
