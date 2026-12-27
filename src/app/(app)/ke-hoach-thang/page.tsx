import { Suspense } from "react";
import { LienKet as Link } from "@/components/dieu-huong";
import { createClient } from "@/lib/supabase/server";
import { getCurrentEmployee } from "@/lib/current-employee";
import MonthSelector from "@/components/month-selector";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { tenThang, type DongKpiThang, type DongViec, type TongQuanThang } from "@/lib/ke-hoach-thang";
import BangNhanVien from "./bang-nhan-vien";
import KeHoachNhanVien from "./ke-hoach-nhan-vien";

// Ke hoach thang: tu dong viec (khach x san pham) den chi tieu KPIs. SS chinh va gui, ASM duyet thi moi ghi KPIs.

type ThamSo = { thang?: string; ss?: string; nv?: string; xem?: string };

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

export default async function KeHoachThangPage({ searchParams }: { searchParams: Promise<ThamSo> }) {
  const sp = await searchParams;
  const employee = await getCurrentEmployee();
  if (!employee) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dv_ds_thang");
  const dsThang = (data ?? []) as string[];
  const thang = sp.thang && dsThang.includes(sp.thang) ? sp.thang : dsThang.length ? thangMacDinh(dsThang) : null;
  return (
    <div className="mx-auto max-w-[1600px] p-6 lg:p-8">
      <PageHeader
        title="Kế hoạch tháng"
        description={thang ? `${tenThang(thang)}: việc với từng khách, từng sản phẩm. Duyệt xong mới thành chỉ tiêu KPIs.` : "Việc với từng khách, từng sản phẩm"}
        actions={thang ? <MonthSelector months={dsThang} selected={thang} /> : undefined}
      />
      {thang ? (
        <Suspense key={`${thang}|${sp.nv ?? ""}|${sp.ss ?? ""}|${sp.xem ?? ""}`} fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-100" />}>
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
