import { createClient } from "@/lib/supabase/server";
import PeriodPicker from "@/components/period-picker";
import SsFilter from "@/components/ss-filter";
import NvFilter from "@/components/nv-filter";
import { formatVnd } from "@/lib/sales-channel";
import { ghepTenMa } from "@/lib/display";
import { Card, PageHeader, SectionHeading, EmptyState, StatCard } from "@/components/ui";
import { IconBuilding, IconMedal, IconMedicine, IconReceipt, IconChartBar, IconWallet } from "@/components/icons";

type EmployeeSsRow = { ma_nhan_vien: string; ten_nhan_vien: string | null; ss: string | null };

type ChannelStat = { channel: string; revenue: number; orders: number };
type DashboardNv = { code: string; name: string; revenue: number };
type DashboardSp = { name: string; revenue: number };

// Ket qua tra ve tu RPC get_sales_dashboard (Postgres function) - toan bo
// phan cong don/xep hang chay trong Postgres, page nay chi con nhan vai chuc
// dong ket qua da tong hop thay vi tai toan bo dong ban hang tho ve roi cong
// don bang JS (truoc day co the la vai nghin dong/thang). Xem migration
// "add_sales_dashboard_helpers_and_rpc".
type SalesDashboard = {
  source: "tong" | "hien_tai";
  tong_doanh_thu: number;
  so_don: number;
  so_khach: number;
  channels: ChannelStat[];
  top_nv: DashboardNv[];
  top_sp: DashboardSp[];
};

// Mau vang, bac, dong cho 3 hang dau.
const HANG = ["bg-[#ffd447] text-[#5c4300]", "bg-[#d5dbe6] text-[#334155]", "bg-[#eec4a0] text-[#6b3410]"];

const CHANNEL_DOT: Record<string, string> = {
  "Kê đơn": "bg-blue-600",
  "Phòng mạch": "bg-emerald-500",
  "Thầu": "bg-amber-500",
  "Online": "bg-sky-500",
  "Khác": "bg-slate-400",
};

// Ma nhan vien nhap khong dong nhat giua cac bang (co/khong so 0 dau) - chuan
// hoa ve digits-only truoc khi doi chieu voi danh sach nhan vien, cung cach
// lam voi trang KPI.
function normCode(code: string | null | undefined) {
  return (code ?? "").replace(/\D/g, "").replace(/^0+/, "") || code || "";
}

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<{ nam?: string; thang?: string; ss?: string; nv?: string }>;
}) {
  const sp = await searchParams;
  const now = new Date();
  const nam = Number(sp.nam ?? now.getFullYear());
  const thang = Number(sp.thang ?? now.getMonth() + 1);
  const selectedSs = sp.ss;
  const selectedNv = sp.nv;

  const supabase = await createClient();

  // Tong hop chay het trong Postgres (RPC get_sales_dashboard) - giu nguyen
  // logic "sale tong" (thang da chot so) uu tien hon "sale thang hien tai",
  // loai TraHang/Huy/Treo, gop kenh/NV/SP - chi khac la cong don ngay trong
  // DB thay vi tai het dong tho ve JS. Danh sach NV van tai rieng (bang nho,
  // ~vai chuc dong) de dung cho 2 dropdown loc SS/NV.
  const [dashRes, empRes] = await Promise.all([
    supabase.rpc("get_sales_dashboard", {
      p_nam: nam,
      p_thang: thang,
      p_ss: selectedSs ?? null,
      p_nv: selectedNv ?? null,
    }),
    supabase.from("Danh sach nhan vien").select("ma_nhan_vien,ten_nhan_vien,ss").neq("vi_tri", "ASM"),
  ]);

  const ssByCode = new Map<string, string | null>();
  const nameByCode = new Map<string, string | null>();
  for (const e of (empRes.data ?? []) as EmployeeSsRow[]) {
    const code = normCode(e.ma_nhan_vien);
    ssByCode.set(code, e.ss);
    nameByCode.set(code, e.ten_nhan_vien);
  }
  const ssList = Array.from(new Set(Array.from(ssByCode.values()).filter((v): v is string => !!v))).sort(
    (a, b) => a.localeCompare(b),
  );
  const employeeOptions = Array.from(nameByCode.entries())
    .filter(([code]) => !selectedSs || ssByCode.get(code) === selectedSs)
    .map(([code, name]) => ({ code, name: name ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const error = dashRes.error ?? empRes.error;
  const dash = (dashRes.data ?? null) as SalesDashboard | null;

  const tongDoanhThu = dash?.tong_doanh_thu ?? 0;
  const soDon = dash?.so_don ?? 0;
  const soKhach = dash?.so_khach ?? 0;
  const channels = dash?.channels ?? [];

  const topNV = (dash?.top_nv ?? []).map(
    (n) => [ghepTenMa(n.name, n.code), n.revenue] as [string, number],
  );
  const topSP = (dash?.top_sp ?? []).map((s) => [s.name, s.revenue] as [string, number]);
  const maxNV = Math.max(1, ...topNV.map(([, v]) => v));
  const maxSP = Math.max(1, ...topSP.map(([, v]) => v));

  return (
    <div className="mx-auto max-w-[1600px] p-6 lg:p-8">
      <PageHeader
        title="Doanh số"
        description={`Kỳ báo cáo: Tháng ${thang}/${nam}${selectedSs ? ` · Nhóm ${selectedSs}` : ""}${
          selectedNv ? ` · NV ${ghepTenMa(nameByCode.get(selectedNv), selectedNv)}` : ""
        }`}
        actions={
          <>
            {ssList.length > 0 && <SsFilter ssList={ssList} />}
            {employeeOptions.length > 0 && <NvFilter employees={employeeOptions} />}
            <PeriodPicker nam={nam} thang={thang} />
          </>
        }
      />

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          Lỗi tải dữ liệu: {error.message}
        </p>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Tổng doanh thu"
          value={formatVnd(tongDoanhThu)}
          icon={<IconWallet className="h-5 w-5" />}
          tone="brand"
        />
        <StatCard
          label="Số dòng đơn hàng"
          value={soDon.toLocaleString("vi-VN")}
          icon={<IconReceipt className="h-5 w-5" />}
          tone="info"
        />
        <StatCard
          label="Số khách hàng phát sinh"
          value={soKhach.toLocaleString("vi-VN")}
          icon={<IconBuilding />}
          tone="success"
        />
      </div>

      <div className="mb-6">
        <Card>
          <SectionHeading title="Doanh thu theo kênh bán hàng" icon={<IconChartBar />} />
          <ChannelTable channels={channels} total={tongDoanhThu} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <SectionHeading title="Top nhân viên theo doanh thu" icon={<IconMedal />} />
          <BarList items={topNV} max={maxNV} format={formatVnd} />
        </Card>
        <Card>
          <SectionHeading title="Top sản phẩm theo doanh thu" icon={<IconMedicine />} />
          <BarList items={topSP} max={maxSP} format={formatVnd} />
        </Card>
      </div>
    </div>
  );
}

function ChannelTable({ channels, total }: { channels: ChannelStat[]; total: number }) {
  if (channels.length === 0) {
    return <EmptyState>Không có dữ liệu trong kỳ này.</EmptyState>;
  }
  return (
    <div className="overflow-x-auto">
      {total > 0 && (
        <div className="mb-4 flex h-5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {channels
            .filter((c) => c.revenue > 0)
            .map((c) => (
              <div key={c.channel} title={c.channel} className={CHANNEL_DOT[c.channel] ?? "bg-slate-400"} style={{ flexGrow: c.revenue, flexBasis: 0 }} />
            ))}
        </div>
      )}
      <table className="data-table w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs text-slate-500">
            <th className="py-2 pr-3 font-medium">Kênh bán hàng</th>
            <th className="py-2 pr-3 font-medium">Doanh thu</th>
            <th className="py-2 pr-3 font-medium">Số dòng đơn</th>
            <th className="py-2 pr-3 font-medium">Doanh thu TB / đơn</th>
            <th className="py-2 font-medium">Tỉ trọng</th>
          </tr>
        </thead>
        <tbody>
          {channels.map((c) => {
            const share = total ? (c.revenue / total) * 100 : 0;
            return (
              <tr key={c.channel} className="border-b border-slate-100 last:border-0">
                <td className="py-2.5 pr-3 font-medium text-slate-900">
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${CHANNEL_DOT[c.channel] ?? "bg-slate-400"}`}
                    />
                    {c.channel}
                  </span>
                </td>
                <td className="py-2.5 pr-3 tabular-nums text-slate-700">{formatVnd(c.revenue)}</td>
                <td className="py-2.5 pr-3 tabular-nums text-slate-700">
                  {c.orders.toLocaleString("vi-VN")}
                </td>
                <td className="py-2.5 pr-3 tabular-nums text-slate-700">
                  {formatVnd(c.orders ? Math.round(c.revenue / c.orders) : 0)}
                </td>
                <td className="py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${CHANNEL_DOT[c.channel] ?? "bg-slate-400"}`}
                        style={{ width: `${Math.max(4, share)}%` }}
                      />
                    </div>
                    <span className="tabular-nums text-slate-600">
                      {total ? `${share.toFixed(1)}%` : "—"}
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 font-semibold text-slate-900">
            <td className="py-2.5 pr-3">Tổng</td>
            <td className="py-2.5 pr-3 tabular-nums">{formatVnd(total)}</td>
            <td className="py-2.5 pr-3 tabular-nums">
              {channels.reduce((s, c) => s + c.orders, 0).toLocaleString("vi-VN")}
            </td>
            <td className="py-2.5 pr-3" />
            <td className="py-2.5">100%</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function BarList({
  items,
  max,
  format,
}: {
  items: [string, number][];
  max: number;
  format: (n: number) => string;
}) {
  if (items.length === 0) {
    return <EmptyState>Không có dữ liệu trong kỳ này.</EmptyState>;
  }
  return (
    <ul className="space-y-3">
      {items.map(([name, value], i) => (
        <li key={name} className="flex items-center gap-3">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${HANG[i] ?? "bg-slate-100 text-slate-600"}`}>
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between gap-2 text-sm">
              <span className="truncate text-slate-700">{name}</span>
              <span className="ml-2 shrink-0 font-semibold tabular-nums text-slate-900">
                {format(value)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-[var(--muc)]"
                style={{ width: `${Math.max(4, (value / max) * 100)}%` }}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
