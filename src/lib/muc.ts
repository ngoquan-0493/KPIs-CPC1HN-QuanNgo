// Danh sach cac muc cua web: ten, nhom, icon. Doi ten, icon hoac thu tu thi chi sua file nay.
// Tu 29/12/2026 ca web dung 1 mau chu dao (globals.css), khong con mau rieng cho tung muc.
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
  IconUsers,
} from "@/components/icons";

export type Muc = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

export const NHOM_MUC: { ten: string; muc: Muc[] }[] = [
  {
    ten: "Kết quả",
    muc: [
      { href: "/sales", label: "Doanh số", icon: IconChartBar },
      { href: "/luong-thuong", label: "Lương - Thưởng", icon: IconCoins },
    ],
  },
  {
    ten: "Kế hoạch",
    muc: [
      { href: "/ke-hoach-thang", label: "Kế hoạch tháng", icon: IconCalendar },
      { href: "/cung-tuyen", label: "Cung tuyến", icon: IconRoute },
      { href: "/ke-hoach-2027", label: "Kế hoạch 2027", icon: IconSummit },
    ],
  },
  {
    ten: "Thị trường",
    muc: [
      { href: "/customers", label: "Khách hàng", icon: IconBuilding },
      { href: "/products", label: "Sản phẩm", icon: IconMedicine },
      { href: "/thau", label: "Thầu", icon: IconStamp },
    ],
  },
  {
    ten: "Hỗ trợ",
    muc: [
      { href: "/ai-review", label: "Đề xuất AI", icon: IconRobot },
      { href: "/team", label: "Đội nhóm", icon: IconUsers },
    ],
  },
];

const TAT_CA = NHOM_MUC.flatMap((n) => n.muc);

export function timMuc(pathname: string): Muc {
  return TAT_CA.find((m) => pathname === m.href || pathname.startsWith(`${m.href}/`)) ?? TAT_CA[0];
}
