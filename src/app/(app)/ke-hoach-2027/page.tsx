import { Suspense } from "react";
import { LienKet as Link } from "@/components/dieu-huong";
import { createClient } from "@/lib/supabase/server";
import { getCurrentEmployee } from "@/lib/current-employee";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { so, TABS, tang, taoUrl, thoiGianQuy, trieu, type DongBo, type DongGom, type DongKh, type GoiY, type LichSu, type MaTran, type ThamSo, type ThietLap, type ThongTinSp, type TongQuan } from "@/lib/ke-hoach-2027";
import BangChiTiet from "./bang-chi-tiet";
import BangGom from "./bang-gom";
import BoLoc from "./bo-loc";
import MaTranTab from "./ma-tran";
import ThemDong from "./them-dong";
import ThietLapTab from "./thiet-lap";
import LichSuBang from "./lich-su";
import QuayLai from "./quay-lai";
import ThongTinSanPham from "./thong-tin-san-pham";
import TongQuanTab from "./tong-quan";
import TrangThaiDongBo from "./trang-thai-dong-bo";

// Ke hoach 2027 theo khach hang x san pham. Moi so lieu lay tu RPC kh27_* (quyen xem/sua kiem tra trong Postgres).
// Google Sheet <-> Supabase do n8n workflow "20 - Kế hoạch 2027 đồng bộ" chay moi phut.

const CO_TRANG = 50;
const CO_TRANG_CHI_TIET = 200;

function PhanTrang({ tong, trang, co, url, tren }: { tong: number; trang: number; co: number; url: (t: Record<string, string>) => string; tren?: boolean }) {
  const cuoi = Math.max(1, Math.ceil(tong / co));
  if (cuoi <= 1) return null;
  const nut = "rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-300";
  return (
    <div className={`${tren ? "mb-3" : "mt-4"} flex items-center justify-between text-sm text-slate-500`}>
      <span>
        Trang {trang} trên {cuoi}
      </span>
      <span className="flex gap-2">
        {trang > 1 && (
          <Link className={nut} href={url({ trang: String(trang - 1) })}>
            Trang trước
          </Link>
        )}
        {trang < cuoi && (
          <Link className={nut} href={url({ trang: String(trang + 1) })}>
            Trang sau
          </Link>
        )}
      </span>
    </div>
  );
}

async function NoiDung({ sp, tab, viTri }: { sp: ThamSo; tab: string; viTri: string }) {
  const supabase = await createClient();
  const laAsm = viTri === "ASM";
  const duocSua = laAsm || viTri === "SS";
  const url = taoUrl({ ...sp, tab });
  const urlTrang = (t: Record<string, string>) => url({ ...t, tu: sp.tu ?? "" });
  // Bam vao 1 dong de xem chi tiet: nho man hinh dang xem de co nut quay lai.
  const urlTu = (t: Record<string, string>) => url({ ...t, tu: url({}).split("?")[1] ?? "" });
  const trang = Math.max(1, Math.floor(Number(sp.trang)) || 1);
  const f = { ss: sp.ss, nv: sp.nv, nhom: sp.nhom, kenh: sp.kenh, loai: sp.loai, tt: sp.tt, tay: tab === "chi-tiet" ? sp.tay : undefined, q: sp.q, sap: sp.sap, khach: sp.khach, sp: sp.sp, tinh: sp.tinh };
  const timSp = tab === "tong-quan" && !!(sp.sp || sp.q);

  const layTab = () => {
    if (tab === "chi-tiet") return supabase.rpc("kh27_ds", { f, p_trang: trang, p_co: CO_TRANG_CHI_TIET });
    if (tab === "nhan-vien" || tab === "san-pham" || tab === "khach-hang")
      return supabase.rpc("kh27_gom", { f, p_theo: tab === "nhan-vien" ? "nv" : tab === "san-pham" ? "sp" : "khach", p_trang: trang, p_co: tab === "khach-hang" ? CO_TRANG : 300 });
    if (tab === "ma-tran") return supabase.rpc("kh27_ma_tran", { f, p_trang: trang, p_co: CO_TRANG });
    if (tab === "thiet-lap") return supabase.rpc("kh27_ds_tl");
    return Promise.resolve({ data: null, error: null });
  };
  const [tqRes, tabRes, lsRes, tenRes, spRes] = await Promise.all([
    // Cac tab khac chi can vi_tri, thiet lap, danh sach NV: khung = "1" bo qua phan tinh tong hop (180-450 ms con ~1 ms).
    supabase.rpc("kh27_tong_quan", { f: tab === "tong-quan" && !sp.sp ? f : { khung: "1" } }),
    layTab(),
    tab === "thiet-lap" || tab === "lich-su" ? supabase.rpc("kh27_lich_su", { p_co: tab === "lich-su" ? 300 : 100 }) : Promise.resolve({ data: null, error: null }),
    sp.khach || sp.sp ? supabase.rpc("kh27_goi_y", { p_khach: sp.khach ?? null, p_sp: sp.sp ?? null }) : Promise.resolve({ data: null, error: null }),
    timSp ? supabase.rpc("kh27_thong_tin_sp", { f }) : Promise.resolve({ data: null, error: null }),
  ]);
  const loi = tqRes.error?.message ?? tabRes.error?.message ?? spRes.error?.message ?? (tqRes.data as TongQuan | null)?.loi;
  if (loi || !tqRes.data) return <Card className="text-sm text-red-700">Chưa tải được kế hoạch: {loi ?? "không có dữ liệu"}. Tải lại trang sau ít phút.</Card>;

  const tq = tqRes.data as TongQuan;
  const nv = tq.nv ?? [];
  const coSo = Number(tq.tl.so_dong_th ?? 0) > 0;
  const d = { tyLe: thoiGianQuy(tq.tl.ngay_chot ?? "2027-01-01").tyLe, coSo, tl: tq.tl };
  const ten = tenRes.data as GoiY | null;
  const loc = <BoLoc key={sp.q ?? ""} tenSp={ten?.ten_sp ?? null} tenKhach={ten?.ten_khach ?? null} nv={nv} laAsm={laAsm} chiTiet={tab === "chi-tiet"} dsTinh={tq.tinh ?? []} coSo={coSo} />;

  if (tab === "lich-su") return <LichSuBang ls={(lsRes.data ?? []) as LichSu[]} tieuDe="Lịch sử sửa kế hoạch" />;
  if (tab === "thiet-lap") return <ThietLapTab tl={(tabRes.data ?? []) as ThietLap[]} ls={(lsRes.data ?? []) as LichSu[]} />;

  if (tab === "chi-tiet") {
    const r = tabRes.data as { tong: number; so_khach: number; so_ngoai: number; md: number; du: number; ds: DongKh[] };
    const tu = (trang - 1) * CO_TRANG_CHI_TIET + 1;
    const dangXem = sp.tu || sp.sp || sp.q || sp.khach || sp.ss || sp.nv || sp.nhom || sp.kenh || sp.loai || sp.tinh;
    return (
      <>
        {(dangXem || duocSua) && (
          <div className="mb-3 flex flex-wrap items-start gap-2">
            {dangXem && <QuayLai sp={sp} />}
            {duocSua && <ThemDong nv={nv} />}
          </div>
        )}
        {loc}
        <p className="mb-3 text-sm text-slate-500">
          {so(r.so_khach)} khách, {so(r.tong)} dòng, mục tiêu 2027 {trieu(r.md)} triệu, {tang(r.md, r.du)} so với 2026 ước cả năm.
          {r.so_ngoai > 0 && ` Khách có thầu hiện đủ mọi sản phẩm: ${so(r.so_ngoai)} dòng nền xám thuộc nhóm, nhân viên hoặc kênh ngoài bộ lọc.`}
          {r.tong > CO_TRANG_CHI_TIET && ` Đang xem dòng ${so(tu)} đến ${so(Math.min(r.tong, tu + CO_TRANG_CHI_TIET - 1))}, bấm Trang sau để xem tiếp.`}
          {duocSua && " Để trống ô SL 2027 thì hệ thống dùng mục tiêu tính sẵn."}
        </p>
        <PhanTrang tong={r.tong} trang={trang} co={CO_TRANG_CHI_TIET} url={urlTrang} tren />
        {r.ds.length ? <BangChiTiet ds={r.ds} nv={nv} duocSua={duocSua} coSo={coSo} laAsm={laAsm} /> : <EmptyState>Không có dòng nào khớp bộ lọc.</EmptyState>}
        <PhanTrang tong={r.tong} trang={trang} co={CO_TRANG_CHI_TIET} url={urlTrang} />
      </>
    );
  }
  if (tab === "nhan-vien" || tab === "san-pham" || tab === "khach-hang") {
    const r = tabRes.data as { tong: number; ds: DongGom[] };
    return (
      <>
        {loc}
        {r.ds.length ? <BangGom theo={tab === "nhan-vien" ? "nv" : tab === "san-pham" ? "sp" : "khach"} ds={r.ds} laAsm={laAsm} d={d} url={urlTu} /> : <EmptyState>Không có dòng nào khớp bộ lọc.</EmptyState>}
        {tab === "khach-hang" && <PhanTrang tong={r.tong} trang={trang} co={CO_TRANG} url={urlTrang} />}
      </>
    );
  }
  if (tab === "ma-tran") {
    const r = tabRes.data as MaTran;
    return (
      <>
        {loc}
        {r.ds.length ? <MaTranTab mt={r} url={urlTu} /> : <EmptyState>Không có khách nào khớp bộ lọc.</EmptyState>}
        <PhanTrang tong={r.tong} trang={trang} co={CO_TRANG} url={urlTrang} />
      </>
    );
  }
  const tt = spRes.data as ThongTinSp | null;
  if (tt?.la_sp)
    return (
      <>
        {loc}
        <ThongTinSanPham key={`${sp.sp}|${sp.q}`} tt={tt} sp={{ ...sp, tab }} coSo={coSo} ngayDl={tq.tl.ngay_dl26 ?? null} />
      </>
    );
  if (sp.sp)
    return (
      <>
        {loc}
        <div className="mb-3">
          <QuayLai sp={sp} />
        </div>
        <EmptyState>Sản phẩm này không có điểm bán nào khớp bộ lọc. Bỏ bớt bộ lọc để xem tiếp.</EmptyState>
      </>
    );
  return (
    <>
      {loc}
      <TongQuanTab tq={tq} url={url} urlTu={urlTu} />
    </>
  );
}

async function DongBoHeader({ laAsm }: { laAsm: boolean }) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("kh27_dong_bo_tt");
  return <TrangThaiDongBo db={(data ?? null) as DongBo} laAsm={laAsm} />;
}

export default async function KeHoach2027Page({ searchParams }: { searchParams: Promise<ThamSo> }) {
  const sp = await searchParams;
  const employee = await getCurrentEmployee();
  if (!employee) return null;
  const viTri = employee["Vị trí"];
  const laAsm = viTri === "ASM";
  if (!laAsm && viTri !== "SS")
    return (
      <div className="mx-auto max-w-[1760px] p-4 sm:p-6">
        <PageHeader title="Kế hoạch 2027" description="Trang dành cho ASM và SS" />
        <Card>
          <EmptyState>Trang này chỉ dành cho ASM và SS. Việc cần làm của anh/chị nằm ở mục Kế hoạch tháng.</EmptyState>
        </Card>
      </div>
    );
  const tabs = TABS.filter((t) => (t.key !== "thiet-lap" || laAsm) && (t.key !== "lich-su" || laAsm || viTri === "SS"));
  const tab = tabs.find((t) => t.key === sp.tab)?.key ?? "tong-quan";
  const url = taoUrl(sp);
  return (
    <div className="mx-auto max-w-[1760px] p-4 sm:p-6">
      <PageHeader
        title="Kế hoạch 2027"
        description="Độ phủ, sản lượng và doanh thu theo từng khách hàng, sản phẩm"
        actions={
          <Suspense fallback={null}>
            <DongBoHeader laAsm={laAsm} />
          </Suspense>
        }
      />
      <nav className="thanh-tab mb-5" aria-label="Các phần của kế hoạch">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={url({ tab: t.key })}
            aria-current={t.key === tab ? "page" : undefined}
            className={`tab ${t.key === tab ? "dang-chon" : ""}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <Suspense key={JSON.stringify(sp)} fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-100" />}>
        <NoiDung sp={sp} tab={tab} viTri={viTri} />
      </Suspense>
    </div>
  );
}
