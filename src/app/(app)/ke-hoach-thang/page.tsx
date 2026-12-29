import { Suspense } from "react";
import { LienKet as Link } from "@/components/dieu-huong";
import { createClient } from "@/lib/supabase/server";
import { getCurrentEmployee } from "@/lib/current-employee";
import MonthSelector from "@/components/month-selector";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { tenThang, type DongKpiThang, type DongViec, type TongQuanThang } from "@/lib/ke-hoach-thang";
import BangNhanVien from "./bang-nhan-vien";
import KeHoachNhanVien from "./ke-hoach-nhan-vien";
import KetQua from "./ket-qua";
import { dsThangKetQua } from "@/lib/ket-qua-kpi";

// Ke hoach thang: tu dong viec (khach x san pham) den chi tieu KPIs. SS chinh va gui, ASM duyet thi moi ghi KPIs.
// Tu 27/12/2026 gop muc KPI vao day: ?muc=ket-qua xem thuc hien va diem (ket-qua.tsx).

type ThamSo = { muc?: string; thang?: string; ss?: string; nv?: string; xem?: string };

function thangMacDinh(ds: string[]): string {
  // Dang trong thang nao thi mo thang do, chua co thi mo thang gan nhat sau do.
  const nay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7) + "-01";
  return ds.includes(nay) ? nay : ([...ds].reverse().find((t) => t > nay) ?? ds[0]);
}

async function NoiDung({ sp, thang, maMinh, viTri }: { sp: ThamSo; thang: string; maMinh: string; viTri: string }) {
  const supabase = await createClient();
  const maNv = viTri === "NVKD" ? maMinh : sp.nv;
  const [tqRes, dsRes, kpiRes] = await Promise.all([
    supabase.rpc("dv_tong_quan", { p_thang: thang }),
    maNv ? supabase.rpc("dv_ds", { p_thang: thang, p_nv: maNv }) : Promise.resolve({ data: null, error: null }),
    maNv ? supabase.rpc("dv_kpi", { p_thang: thang, p_nv: maNv }) : Promise.resolve({ data: null, error: null }),
  ]);
  const loi = tqRes.error?.message ?? dsRes.error?.message ?? kpiRes.error?.message;
  if (loi || !tqRes.data) return <Card className="text-sm text-red-700">Chưa tải được kế hoạch: {loi ?? "không có dữ liệu"}. Tải lại trang sau ít phút.</Card>;
  const tq = tqRes.data as TongQuanThang;

  if (maNv) {
    const nv = tq.nv.find((n) => n.ma === maNv);
    if (!nv) return <EmptyState>Không tìm thấy nhân viên này trong phạm vi anh/chị quản lý.</EmptyState>;
    const p = new URLSearchParams({ thang, ...(sp.ss ? { ss: sp.ss } : {}), ...(sp.xem === "bang" ? { xem: "bang" } : {}) });
    return (
      <>
        {viTri !== "NVKD" && (
          <Link href={`/ke-hoach-thang?${p.toString()}`} className="mb-4 inline-block text-sm font-medium text-blue-700 hover:underline">
            Về danh sách nhân viên
          </Link>
        )}
        <KeHoachNhanVien
          key={`${thang}|${maNv}`}
          thang={thang}
          nv={nv}
          dsNv={tq.nv}
          ds={(dsRes.data ?? []) as DongViec[]}
          kpi={(kpiRes.data ?? []) as DongKpiThang[]}
          viTri={viTri}
        />
      </>
    );
  }
  return <BangNhanVien nv={tq.nv} ss={sp.ss ?? ""} thang={thang} laAsm={viTri === "ASM"} xem={sp.xem === "bang" ? "bang" : "bieu-do"} />;
}

const PHAN = [
  ["", "Kế hoạch"],
  ["ket-qua", "Kết quả"],
] as const;

function ChuyenPhan({ sp, dang }: { sp: ThamSo; dang: string }) {
  return (
    <nav className="thanh-tab mb-5" aria-label="Phần của kế hoạch tháng">
      {PHAN.map(([ma, ten]) => {
        const p = new URLSearchParams();
        for (const [k, v] of Object.entries({ muc: ma, thang: sp.thang, ss: sp.ss, nv: sp.nv })) if (v) p.set(k, v);
        return (
          <Link key={ten} href={`/ke-hoach-thang?${p.toString()}`} aria-current={dang === ma ? "page" : undefined} className={`tab ${dang === ma ? "dang-chon" : ""}`}>
            {ten}
          </Link>
        );
      })}
    </nav>
  );
}

const KHUNG_CHO = <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />;

export default async function KeHoachThangPage({ searchParams }: { searchParams: Promise<ThamSo> }) {
  const sp = await searchParams;
  const employee = await getCurrentEmployee();
  if (!employee) return null;

  if (sp.muc === "ket-qua") {
    const ds = dsThangKetQua();
    const thang = sp.thang && ds.includes(sp.thang) ? sp.thang : ds[0];
    return (
      <div className="mx-auto max-w-[1760px] p-4 sm:p-6">
        <PageHeader title="Kế hoạch tháng" description={`${tenThang(thang)}: thực hiện và điểm KPIs so với chỉ tiêu.`} actions={<MonthSelector months={ds} selected={thang} />} />
        <ChuyenPhan sp={sp} dang="ket-qua" />
        <Suspense key={`${thang}|${sp.nv ?? ""}|${sp.ss ?? ""}`} fallback={KHUNG_CHO}>
          <KetQua thang={thang} ss={sp.ss ?? ""} nv={sp.nv ?? ""} maMinh={employee["Mã nhân viên"]} viTri={employee["Vị trí"]} />
        </Suspense>
      </div>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dv_ds_thang");
  const dsThang = (data ?? []) as string[];
  const thang = sp.thang && dsThang.includes(sp.thang) ? sp.thang : dsThang.length ? thangMacDinh(dsThang) : null;
  return (
    <div className="mx-auto max-w-[1760px] p-4 sm:p-6">
      <PageHeader
        title="Kế hoạch tháng"
        description={thang ? `${tenThang(thang)}: việc với từng khách, từng sản phẩm. Duyệt xong mới thành chỉ tiêu KPIs.` : "Việc với từng khách, từng sản phẩm"}
        actions={thang ? <MonthSelector months={dsThang} selected={thang} /> : undefined}
      />
      <ChuyenPhan sp={sp} dang="" />
      {thang ? (
        <Suspense key={`${thang}|${sp.nv ?? ""}|${sp.ss ?? ""}|${sp.xem ?? ""}`} fallback={KHUNG_CHO}>
          <NoiDung sp={sp} thang={thang} maMinh={employee["Mã nhân viên"]} viTri={employee["Vị trí"]} />
        </Suspense>
      ) : error ? (
        <Card className="text-sm text-red-700">Chưa tải được kế hoạch: {error.message}. Tải lại trang sau ít phút.</Card>
      ) : (
        <EmptyState>Chưa có danh sách việc cho tháng nào.</EmptyState>
      )}
    </div>
  );
}
