import { LienKet as Link } from "@/components/dieu-huong";
import { TABS, taoUrl, type ThamSo } from "@/lib/ke-hoach-2027";

// Nut quay lai. `tu` = query cua man hinh truoc (trong trang nay), gan san khi bam tu Tong quan, Thong tin san pham, bang gom, ma tran.
export default function QuayLai({ sp }: { sp: ThamSo }) {
  let href: string;
  let nhan = "Quay lại tổng quan";
  if (sp.tu) {
    const p = new URLSearchParams(sp.tu);
    const tab = p.get("tab") ?? "tong-quan";
    href = `/ke-hoach-2027?${p.toString()}`;
    if (tab === "tong-quan") nhan = p.get("sp") ? "Quay lại tổng quan sản phẩm" : p.get("q") ? "Quay lại kết quả tìm" : nhan;
    else nhan = `Quay lại ${TABS.find((t) => t.key === tab)?.label ?? "trang trước"}`;
  } else if (sp.tab === "chi-tiet") {
    href = taoUrl(sp)({ tab: "tong-quan", tay: "", sap: "" });
    if (sp.sp) nhan = "Quay lại tổng quan sản phẩm";
  } else href = taoUrl(sp)({ tab: "tong-quan", sp: "", q: "", khach: "" });
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-blue-700 hover:border-blue-300 hover:bg-blue-50">
      <span aria-hidden="true">←</span>
      {nhan}
    </Link>
  );
}
