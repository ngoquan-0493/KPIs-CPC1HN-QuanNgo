import { LienKet as Link } from "@/components/dieu-huong";
import { Badge, Card, SectionHeading, StatCard } from "@/components/ui";
import { IconAlert, IconCheck, IconTarget, IconWallet } from "@/components/icons";
import { pct, so, tang, thoiGianQuy, toneTrangThai, trangThaiGom, trieu, type DongTong, type TongQuan } from "@/lib/ke-hoach-2027";

const TH = "whitespace-nowrap px-3 py-2 text-right font-medium";
const TD = "whitespace-nowrap px-3 py-2 text-right tabular-nums";

function Bang({
  tieuDe,
  cot,
  ds,
  tong,
  nhan,
  link,
  d,
}: {
  tieuDe: string;
  cot: string;
  ds: DongTong[];
  tong: DongTong;
  nhan: (r: DongTong) => string;
  link: (r: DongTong) => string;
  d: { tyLe: number; coSo: boolean; tl: Record<string, string> };
}) {
  const dong = (r: DongTong, ten: React.ReactNode, dam: boolean) => {
    const tt = trangThaiGom(r.dtq, r.dmq, d.tyLe, d.tl, d.coSo);
    return (
      <tr key={String(ten) + (dam ? "t" : "")} className={dam ? "bg-slate-50 font-semibold text-slate-900" : "border-t border-slate-100 text-slate-700 hover:bg-slate-50"}>
        <td className="whitespace-nowrap px-3 py-2">{ten}</td>
        <td className={TD}>{so(r.khach)}</td>
        <td className={TD}>{so(r.diem)}</td>
        <td className={TD}>{so(r.p1)}</td>
        <td className={TD}>{so(r.mt)}</td>
        <td className={TD}>{trieu(r.du)}</td>
        <td className={`${TD} font-semibold text-slate-900`}>{trieu(r.md)}</td>
        <td className={TD}>{tang(r.md, r.du)}</td>
        <td className={TD}>{trieu(r.q1)}</td>
        <td className={TD}>{trieu(r.q2)}</td>
        <td className={TD}>{trieu(r.q3)}</td>
        <td className={TD}>{trieu(r.q4)}</td>
        {d.coSo && (
          <>
            <td className={TD}>{trieu(r.dtq)}</td>
            <td className={TD}>{pct(r.dmq ? (r.dtq ?? 0) / r.dmq : null)}</td>
            <td className={TD}>{pct(r.p1 ? r.p2 / r.p1 : null)}</td>
            <td className={TD}>
              <Badge tone={toneTrangThai(tt)}>{tt}</Badge>
            </td>
          </>
        )}
      </tr>
    );
  };
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="px-5 pt-4">
        <SectionHeading title={tieuDe} />
      </div>
      <div className="overflow-x-auto">
        <table className="co-dinh w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{cot}</th>
              <th className={TH}>Khách</th>
              <th className={TH}>Điểm bán</th>
              <th className={TH}>Điểm bán quý này</th>
              <th className={TH}>SL 2027</th>
              <th className={TH}>DT 2026 ước</th>
              <th className={TH}>DT 2027</th>
              <th className={TH}>So 2026</th>
              <th className={TH}>Q1</th>
              <th className={TH}>Q2</th>
              <th className={TH}>Q3</th>
              <th className={TH}>Q4</th>
              {d.coSo && (
                <>
                  <th className={TH}>Đạt quý này</th>
                  <th className={TH}>% DT</th>
                  <th className={TH}>% phủ</th>
                  <th className={TH}>Trạng thái</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {ds.map((r) =>
              dong(
                r,
                <Link key={nhan(r)} href={link(r)} className="font-medium text-blue-700 hover:underline">
                  {nhan(r)}
                </Link>,
                false,
              ),
            )}
            {dong(tong, "Tổng", true)}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function TongQuanTab({ tq, url }: { tq: TongQuan; url: (thay: Record<string, string>) => string }) {
  const t = tq.tong;
  if (!t || !t.diem) return <Card>Không có dòng kế hoạch nào khớp bộ lọc. Bỏ bớt bộ lọc để xem tiếp.</Card>;
  const { quy, tyLe } = thoiGianQuy(tq.tl.ngay_chot ?? "2027-01-01");
  const coSo = Number(tq.tl.so_dong_th ?? 0) > 0;
  const d = { tyLe, coSo, tl: tq.tl };
  const dich = (t.du ?? 0) * (1 + Number(tq.tl.muc_tieu ?? 0.2));
  const lech = (t.md ?? 0) - dich;
  const canXuLy = (tq.tt["Nguy cơ"] ?? 0) + (tq.tt["Chậm"] ?? 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Mục tiêu doanh thu 2027"
          value={`${trieu(t.md)} triệu`}
          hint={`${tang(t.md, t.du)} so với 2026 ước cả năm (${trieu(t.du)} triệu)`}
          icon={<IconTarget className="h-5 w-5" />}
        />
        <StatCard
          label={`So với mức tăng ${pct(Number(tq.tl.muc_tieu ?? 0.2))}`}
          value={`${lech >= 0 ? "Vượt" : "Thiếu"} ${trieu(Math.abs(lech))} triệu`}
          hint={`Mức cần giao: ${trieu(dich)} triệu`}
          tone={lech >= 0 ? "success" : "warning"}
          icon={<IconWallet className="h-5 w-5" />}
        />
        <StatCard
          label={`Điểm bán phải có đơn quý ${quy}`}
          value={so(t.p1)}
          hint={`${so(t.diem)} điểm bán (khách và sản phẩm) tại ${so(t.khach)} khách`}
          tone="info"
          icon={<IconCheck className="h-5 w-5" />}
        />
        {coSo ? (
          <StatCard
            label={`Doanh thu quý ${quy}`}
            value={`${trieu(t.dtq)} triệu`}
            hint={`Đạt ${pct(t.dmq ? (t.dtq ?? 0) / t.dmq : null)}, đã qua ${pct(tyLe)} thời gian. ${so(canXuLy)} điểm bán chậm hoặc nguy cơ`}
            tone={canXuLy ? "warning" : "success"}
            icon={<IconAlert className="h-5 w-5" />}
          />
        ) : (
          <StatCard
            label="Dòng đã nhập tay"
            value={so(t.tay)}
            hint={`Còn ${so(t.diem - t.tay)} điểm bán đang theo mục tiêu tính sẵn`}
            tone="warning"
            icon={<IconAlert className="h-5 w-5" />}
          />
        )}
      </div>
      {!coSo && (
        <p className="text-sm text-slate-500">Chưa có doanh số 2027. Khi có đơn đầu tiên, các cột kết quả và trạng thái tự hiện ra.</p>
      )}
      {coSo && !!tq.ngoai_kh && (
        <p className="text-sm text-slate-500">Doanh thu phát sinh ở khách hoặc sản phẩm chưa có trong kế hoạch: {trieu(tq.ngoai_kh)} triệu.</p>
      )}
      {tq.ss.length > 1 && <Bang tieuDe="Theo nhóm SS" cot="Nhóm SS" ds={tq.ss} tong={t} nhan={(r) => r.ten_ss ?? "Chưa rõ nhóm"} link={(r) => url({ ss: r.ma_ss ?? "", nv: "" })} d={d} />}
      <Bang tieuDe="Theo nhóm sản phẩm" cot="Nhóm" ds={tq.nhom} tong={t} nhan={(r) => `Nhóm ${r.nhom ?? "?"}`} link={(r) => url({ nhom: r.nhom ?? "", tab: "san-pham" })} d={d} />
      <Bang tieuDe="Theo kênh" cot="Kênh" ds={tq.kenh} tong={t} nhan={(r) => r.kenh ?? "Chưa rõ kênh"} link={(r) => url({ kenh: r.kenh ?? "", tab: "chi-tiet" })} d={d} />
      <Bang tieuDe="Theo xu hướng mua" cot="Xu hướng" ds={tq.loai} tong={t} nhan={(r) => r.loai ?? "?"} link={(r) => url({ loai: r.loai ?? "", tab: "chi-tiet" })} d={d} />
      <p className="text-xs text-slate-400">Doanh thu chưa VAT, đơn vị triệu đồng. Sản lượng không tính dòng gộp C-GOP.</p>
    </div>
  );
}
