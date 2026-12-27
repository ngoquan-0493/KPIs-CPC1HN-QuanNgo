// Bo icon SVG 2 lop dung chung cho toan app (net dam + mang mau nhat ben trong), 24x24, khong phu thuoc thu vien ngoai.
// Moi icon ke thua mau tu currentColor nen doi mau qua className nhu truoc.
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

// Mang mau nhat nam duoi net ve.
const NEN = { fill: "currentColor", fillOpacity: 0.26 };
const DAC = { fill: "currentColor", stroke: "none" };

/** Doanh so: ba cot cao dan, mui ten di len. */
export function IconChartBar(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3" y="14" width="4.4" height="7" rx="1.4" {...NEN} />
      <rect x="9.8" y="11" width="4.4" height="10" rx="1.4" {...NEN} />
      <rect x="16.6" y="8.5" width="4.4" height="12.5" rx="1.4" {...NEN} />
      <path d="M3.5 9 9 4.8l3.4 2L18 2.8" />
      <path d="M14.8 2.5H18.4V6" />
    </Base>
  );
}

/** KPI: bia va mui ten trung dich. */
export function IconTarget(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M19.6 10.2A8.6 8.6 0 1 1 13.8 4.4" {...NEN} />
      <path d="M15.2 12.2a4.2 4.2 0 1 1-3.4-3.4" />
      <path d="m11 13 6.4-6.4" />
      <path d="M17.4 6.6V3.4L20 1.8v2.2h2.2l-1.6 2.6Z" {...NEN} />
    </Base>
  );
}

export function IconSparkles(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10.5 3.5 12.4 9l5.6 1.9-5.6 1.9-1.9 5.6-1.9-5.6L3 10.9l5.6-1.9Z" {...NEN} />
      <path d="M18.5 2.5v4M16.5 4.5h4" />
      <path d="M18.5 16.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9Z" {...DAC} />
    </Base>
  );
}

/** De xuat AI: tro ly may, co den tin hieu. */
export function IconRobot(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="4" y="8" width="16" height="12" rx="4" {...NEN} />
      <path d="M12 8V4.6" />
      <circle cx="12" cy="3.3" r="1.3" {...DAC} />
      <circle cx="9" cy="13" r="1.3" {...DAC} />
      <circle cx="15" cy="13" r="1.3" {...DAC} />
      <path d="M9.5 16.6h5M1.8 12.5v3.5M22.2 12.5v3.5" />
    </Base>
  );
}

export function IconUsers(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="9" cy="8" r="3.6" {...NEN} />
      <path d="M2.5 20.3c.5-3.9 3.1-6 6.5-6s6 2.1 6.5 6Z" {...NEN} />
      <path d="M15.8 4.7a3.4 3.4 0 0 1 0 6.6" />
      <path d="M17.8 14.7c2.2.7 3.5 2.6 3.8 5.6" />
    </Base>
  );
}

export function IconLogout(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...NEN} />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H10" />
    </Base>
  );
}

export function IconWallet(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 7.5 15.5 3.2a1.2 1.2 0 0 1 1.6 1.1v3.2" />
      <rect x="2.8" y="7.5" width="18.4" height="13" rx="2.8" {...NEN} />
      <path d="M21.2 11.6h-4.4a2.4 2.4 0 0 0 0 4.8h4.4" />
      <circle cx="17" cy="14" r=".9" {...DAC} />
    </Base>
  );
}

/** Luong thuong: chong xu. */
export function IconCoins(props: IconProps) {
  return (
    <Base {...props}>
      <ellipse cx="9" cy="6" rx="6" ry="2.8" {...NEN} />
      <path d="M3 6v4.5c0 1.5 2.7 2.8 6 2.8M3 10.5V15c0 1.5 2.3 2.6 5 2.8M15 6v2.5" />
      <ellipse cx="15.5" cy="13" rx="5.7" ry="2.7" {...NEN} />
      <path d="M9.8 13v5c0 1.5 2.5 2.7 5.7 2.7s5.7-1.2 5.7-2.7v-5" />
    </Base>
  );
}

/** Don hang: phieu giao co dau tick. */
export function IconReceipt(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M5 3h14v18l-2.4-1.6L14.3 21 12 19.4 9.7 21l-2.3-1.6L5 21Z" {...NEN} />
      <path d="M9 8h6M9 12h6" />
    </Base>
  );
}

/** Thau: ho so co con dau. */
export function IconStamp(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M18.5 9.5V7L14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h4.5" {...NEN} />
      <path d="M13.5 2.8V7.5h4.8M7.5 11h4M7.5 15h2.5" />
      <circle cx="16.8" cy="15" r="3.7" {...NEN} />
      <path d="m14.8 18.3-.8 4 2.8-1.4 2.8 1.4-.8-4" />
    </Base>
  );
}

/** Khach hang: phong kham co chu thap. */
export function IconBuilding(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4.5 21V6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2V21Z" {...NEN} />
      <path d="M2.5 21h19" />
      <path d="M12 7.5v5M9.5 10h5" strokeWidth={2.3} />
      <path d="M9.8 21v-3.5a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1V21" />
    </Base>
  );
}

export function IconAlert(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M10.3 4.3a2 2 0 0 1 3.4 0l7.5 13a2 2 0 0 1-1.7 3h-15a2 2 0 0 1-1.7-3Z" {...NEN} />
      <path d="M12 9.3v4.2" strokeWidth={2.3} />
      <circle cx="12" cy="16.8" r="1.2" {...DAC} />
    </Base>
  );
}

export function IconClock(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="12" cy="13" r="8.2" {...NEN} />
      <path d="M12 8.5V13l3 2M9.5 2.3h5" />
    </Base>
  );
}

/** Ke hoach thang: to lich co dau tick. */
export function IconCalendar(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3" y="4.5" width="18" height="16.5" rx="3" {...NEN} />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
      <path d="m8.5 15 2.4 2.4 4.6-4.7" strokeWidth={2.3} />
    </Base>
  );
}

/** Ke hoach nam: la co tren dinh nui. */
export function IconSummit(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M1.8 21 10.5 9.5l4 5.2 2-2.5L22.2 21Z" {...NEN} />
      <path d="M10.5 9.5v-7" />
      <path d="M10.5 2.5 17 4.6l-6.5 2.2Z" {...DAC} />
    </Base>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <Base strokeWidth={2.4} {...props}>
      <path d="M5 12.5 9.5 17 19 6.5" />
    </Base>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <Base strokeWidth={2.3} {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </Base>
  );
}

export function IconChevronDown(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M6 9l6 6 6-6" />
    </Base>
  );
}

export function IconPackage(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5Z" {...NEN} />
      <path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
    </Base>
  );
}

/** San pham: ong thuoc va vien nang. */
export function IconMedicine(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M5 2.5h4M5.6 2.5v3.3L3.5 9v10.5a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2V9L8.4 5.8V2.5" />
      <path d="M3.5 13h7v6.5a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2Z" {...NEN} />
      <rect x="14" y="7" width="7" height="14.5" rx="3.5" />
      <path d="M14 14.2h7V18a3.5 3.5 0 0 1-7 0Z" {...NEN} />
    </Base>
  );
}

// Icon khung panel trai - dung cho nut thu gon / mo rong sidebar.
export function IconSidebar(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M9.5 4.5v15" />
    </Base>
  );
}

/** Cung tuyen: duong di noi ghim vi tri. */
export function IconRoute(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M17.5 12.5S13 8.7 13 6a4.5 4.5 0 0 1 9 0c0 2.7-4.5 6.5-4.5 6.5Z" {...NEN} />
      <circle cx="17.5" cy="6" r="1.2" {...DAC} />
      <path d="M13.5 12.5H7.7a2.9 2.9 0 0 0 0 5.8h6.5" strokeDasharray="3 2.7" />
      <circle cx="17.5" cy="18.3" r="2.7" {...NEN} />
    </Base>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="10.5" cy="10.5" r="7" {...NEN} />
      <path d="m16 16 5 5" />
    </Base>
  );
}

export function IconMedal(props: IconProps) {
  return (
    <Base {...props}>
      <path d="m7.5 2.5 3 6M16.5 2.5l-3 6" />
      <circle cx="12" cy="15" r="6.5" {...NEN} />
      <path d="m12 11.7 1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3Z" {...DAC} />
    </Base>
  );
}

export function IconMap(props: IconProps) {
  return (
    <Base {...props}>
      <path d="m3 6 6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5Z" {...NEN} />
      <path d="M9 3.5V18M15 6v14.5" />
    </Base>
  );
}

export function IconRepeat(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="12" cy="12" r="4" {...NEN} stroke="none" />
      <path d="M4 11a8 8 0 0 1 14.2-4L20.5 9M20.5 4v5h-5M20 13a8 8 0 0 1-14.2 4L3.5 15M3.5 20v-5h5" />
    </Base>
  );
}

export function IconInbox(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M3 13.5 5.8 5.6A2 2 0 0 1 7.7 4.2h8.6a2 2 0 0 1 1.9 1.4L21 13.5V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" {...NEN} />
      <path d="M3 13.5h5l1.5 2.7h5l1.5-2.7h5" />
    </Base>
  );
}
