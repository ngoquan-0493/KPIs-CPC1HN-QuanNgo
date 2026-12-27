// Danh sach cac muc cua web: ten, nhom, icon va MAU RIENG cua tung muc.
// Menu, dau trang, tab va tieu de khoi deu lay mau tu day. Muon doi mau hoac doi thu tu thi chi sua file nay.
import type { ComponentType, SVGProps } from "react";
import {
  IconBuilding,
  IconCalendar,
  IconChartBar,
  IconCoins,
  IconMedicine,
  IconRobot,
  IconRoute,
  IconStamp,
  IconSummit,
  IconTarget,
  IconUsers,
} from "@/components/icons";

export type Muc = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Mau dam: nen dau trang, tab dang chon (chu trang doc ro tren mau nay). */
  mau: string;
  /** Mau sang: o icon tren menu nen toi. */
  sang: string;
};

export const NHOM_MUC: { ten: string; muc: Muc[] }[] = [
  {
    ten: "Kết quả",
    muc: [
      { href: "/sales", label: "Doanh số", icon: IconChartBar, mau: "#1d4ed8", sang: "#60a5fa" },
      { href: "/kpi", label: "KPI", icon: IconTarget, mau: "#be185d", sang: "#f472b6" },
      { href: "/luong-thuong", label: "Lương - Thưởng", icon: IconCoins, mau: "#4d6b0f", sang: "#bef264" },
    ],
  },
  {
    ten: "Kế hoạch",
    muc: [
      { href: "/ke-hoach-thang", label: "Kế hoạch tháng", icon: IconCalendar, mau: "#a34a07", sang: "#fbbf24" },
      { href: "/cung-tuyen", label: "Cung tuyến", icon: IconRoute, mau: "#15753a", sang: "#4ade80" },
      { href: "/ke-hoach-2027", label: "Kế hoạch 2027", icon: IconSummit, mau: "#4338ca", sang: "#a5b4fc" },
    ],
  },
  {
    ten: "Thị trường",
    muc: [
      { href: "/customers", label: "Khách hàng", icon: IconBuilding, mau: "#0f6f69", sang: "#2dd4bf" },
      { href: "/products", label: "Sản phẩm", icon: IconMedicine, mau: "#7c3aed", sang: "#c4b5fd" },
      { href: "/thau", label: "Thầu", icon: IconStamp, mau: "#b0350f", sang: "#fb923c" },
    ],
  },
  {
    ten: "Hỗ trợ",
    muc: [
      { href: "/ai-review", label: "Đề xuất AI", icon: IconRobot, mau: "#a21caf", sang: "#e879f9" },
      { href: "/team", label: "Đội nhóm", icon: IconUsers, mau: "#0369a1", sang: "#38bdf8" },
    ],
  },
];

const TAT_CA = NHOM_MUC.flatMap((n) => n.muc);

export function timMuc(pathname: string): Muc {
  return TAT_CA.find((m) => pathname === m.href || pathname.startsWith(`${m.href}/`)) ?? TAT_CA[0];
}
