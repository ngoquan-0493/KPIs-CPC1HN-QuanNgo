// Tranh minh hoa o dau tung trang: ve bang SVG, chi dung trang (nhieu do mo) va mot mau nhan vang, dat tren nen mau cua muc.
import type { ReactNode } from "react";

const V = "#ffd447";
const T = "#ffffff";

/** Ong thuoc BFS; `day` la muc thuoc trong ong (0-1). */
function Ong({ x, y, cao, day, mau = T }: { x: number; y: number; cao: number; day: number; mau?: string }) {
  const than = cao - 22;
  const muc = (than - 6) * day;
  return (
    <g>
      <rect x={x + 7} y={y - cao} width="12" height="7" rx="2" fill={T} fillOpacity=".95" />
      <path
        d={`M${x + 9.5} ${y - cao + 7}v5c0 4-9.5 5-9.5 12V${y - 6}a6 6 0 0 0 6 6h14a6 6 0 0 0 6-6V${y - than + 2}c0-7-9.5-8-9.5-12v-5Z`}
        fill={T}
        fillOpacity=".24"
        stroke={T}
        strokeOpacity=".9"
        strokeWidth="1.8"
      />
      <path d={`M${x + 3} ${y - muc - 3}h20V${y - 7}a4 4 0 0 1-4 4H${x + 7}a4 4 0 0 1-4-4Z`} fill={mau} fillOpacity=".92" />
    </g>
  );
}

function VienNang({ x, y, xoay = 0, dai = 46 }: { x: number; y: number; xoay?: number; dai?: number }) {
  const r = 9;
  return (
    <g transform={`translate(${x} ${y}) rotate(${xoay})`}>
      <path d={`M0 ${-r}h${dai / 2 - r}a${r} ${r} 0 0 1 0 ${2 * r}H0Z`} fill={V} />
      <path d={`M0 ${-r}h${-(dai / 2 - r)}a${r} ${r} 0 0 0 0 ${2 * r}H0Z`} fill={T} />
    </g>
  );
}

function Nguoi({ x, y, c = 1, mau = T, mo = 1 }: { x: number; y: number; c?: number; mau?: string; mo?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${c})`} fill={mau} fillOpacity={mo}>
      <circle cx="0" cy="-41" r="11" />
      <path d="M-20 0v-7c0-12 8-19 20-19s20 7 20 19v7Z" />
    </g>
  );
}

function Ghim({ x, y, mau = T, c = 1 }: { x: number; y: number; mau?: string; c?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${c})`}>
      <path d="M0 0s-13-13-13-23a13 13 0 0 1 26 0C13-13 0 0 0 0Z" fill={mau} />
      <circle cy="-23" r="5" fill="var(--muc)" />
    </g>
  );
}

const TRANH: Record<string, ReactNode> = {
  "/sales": (
    <>
      <Ong x={70} y={112} cao={48} day={0.55} />
      <Ong x={112} y={112} cao={58} day={0.6} />
      <Ong x={154} y={112} cao={67} day={0.7} />
      <Ong x={196} y={112} cao={78} day={0.75} />
      <Ong x={238} y={112} cao={92} day={0.85} mau={V} />
      <path d="M48 52 100 42 142 34 186 20 226 9" fill="none" stroke={V} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m214 5 13.5 3.5-7 12" fill="none" stroke={V} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 113h252" stroke={T} strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  "/kpi": (
    <>
      <circle cx="214" cy="62" r="52" fill={T} fillOpacity=".2" />
      <circle cx="214" cy="62" r="39" fill={T} fillOpacity=".92" />
      <circle cx="214" cy="62" r="27" fill="var(--muc)" />
      <circle cx="214" cy="62" r="15" fill={T} />
      <circle cx="214" cy="62" r="5" fill="var(--muc)" />
      <path d="M214 62 284 20" stroke={V} strokeWidth="4" strokeLinecap="round" />
      <path d="m272 27 3-15 14-9 1 13 12 6-15 8Z" fill={V} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="48" y={32 + i * 24} width="88" height="12" rx="6" fill={T} fillOpacity=".25" />
          <rect x="48" y={32 + i * 24} width={[76, 54, 66][i]} height="12" rx="6" fill={i === 0 ? V : T} fillOpacity=".92" />
        </g>
      ))}
    </>
  ),
  "/luong-thuong": (
    <>
      {[
        [96, 3],
        [152, 5],
        [208, 8],
      ].map(([x, n]) =>
        Array.from({ length: n }, (_, i) => (
          <g key={`${x}-${i}`}>
            <ellipse cx={x} cy={106 - i * 10} rx="25" ry="8" fill={i === n - 1 ? V : T} fillOpacity={i === n - 1 ? 1 : 0.9} stroke="var(--muc)" strokeWidth="2" />
          </g>
        )),
      )}
      <circle cx="270" cy="40" r="22" fill={V} />
      <circle cx="270" cy="40" r="15" fill="none" stroke="var(--muc)" strokeWidth="2.5" />
      <path d="m270 31 2.7 5.7 6.2.7-4.6 4.2 1.2 6.2-5.5-3-5.5 3 1.2-6.2-4.6-4.2 6.2-.7Z" fill="var(--muc)" />
    </>
  ),
  "/ke-hoach-thang": (
    <>
      <rect x="96" y="16" width="156" height="98" rx="12" fill={T} fillOpacity=".95" />
      <path d="M96 28a12 12 0 0 1 12-12h132a12 12 0 0 1 12 12v10H96Z" fill={V} />
      <path d="M128 8v16M174 8v16M220 8v16" stroke={T} strokeWidth="5" strokeLinecap="round" />
      {Array.from({ length: 15 }, (_, i) => {
        const x = 108 + (i % 5) * 28;
        const y = 47 + Math.floor(i / 5) * 22;
        const xong = i < 8;
        return (
          <g key={i}>
            <rect x={x} y={y} width="20" height="15" rx="4" fill="var(--muc)" fillOpacity={xong ? 0.95 : 0.18} />
            {xong && <path d={`m${x + 5.5} ${y + 7.5} 3.2 3.2 6-6.2`} fill="none" stroke={T} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
      <VienNang x={284} y={96} xoay={-32} />
      <VienNang x={66} y={48} xoay={40} dai={40} />
    </>
  ),
  "/cung-tuyen": (
    <>
      <path d="M20 118C70 118 62 74 112 74s52 34 102 30 34-62 92-62h34" fill="none" stroke={T} strokeOpacity=".28" strokeWidth="22" strokeLinecap="round" />
      <path d="M20 118C70 118 62 74 112 74s52 34 102 30 34-62 92-62h34" fill="none" stroke={T} strokeWidth="2.6" strokeDasharray="9 8" strokeLinecap="round" />
      <Ghim x={110} y={72} />
      <Ghim x={208} y={102} />
      <Ghim x={300} y={42} mau={V} c={1.15} />
      <path d="M146 40v-16h20v16Zm26 0V12h22v28Z" fill={T} fillOpacity=".35" />
      <path d="M183 17v10M178 22h10" stroke={T} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "/ke-hoach-2027": (
    <>
      <path d="M20 120 104 42l40 40 26-22 60 60Z" fill={T} fillOpacity=".22" />
      <path d="M120 120 224 24l96 96Z" fill={T} fillOpacity=".92" />
      <path d="M224 24 193 52.6l12 8 11-8 11 10 12-9 12 5Z" fill="var(--muc)" fillOpacity=".3" />
      <path d="M150 118c22-8 60-8 56-24s-22-12-12-24 30-8 28-42" fill="none" stroke="var(--muc)" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
      <path d="M224 26V2" stroke={T} strokeWidth="3.5" strokeLinecap="round" />
      <path d="m225.5 2 32 8-32 9Z" fill={V} />
      <circle cx="66" cy="28" r="12" fill={V} />
    </>
  ),
  "/customers": (
    <>
      <path d="M24 114h290" stroke={T} strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
      <path d="M44 113V66h52v47Z" fill={T} fillOpacity=".3" />
      <path d="M38 66h64l-7-16H45Z" fill={T} fillOpacity=".92" />
      <path d="M58 113V88h24v25Z" fill={T} fillOpacity=".7" />
      <rect x="122" y="22" width="88" height="91" rx="6" fill={T} fillOpacity=".95" />
      <circle cx="166" cy="46" r="15" fill={V} />
      <path d="M166 38v16M158 46h16" stroke="var(--muc)" strokeWidth="4.5" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={132 + i * 26} y="70" width="16" height="12" rx="3" fill="var(--muc)" fillOpacity=".3" />
      ))}
      <path d="M155 113V94h22v19Z" fill="var(--muc)" />
      <path d="M230 113V52h52v61Z" fill={T} fillOpacity=".3" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={239 + (i % 2) * 20} y={62 + Math.floor(i / 2) * 20} width="13" height="11" rx="2.5" fill={T} fillOpacity=".9" />
      ))}
      <Ghim x={256} y={48} mau={V} />
    </>
  ),
  "/products": (
    <>
      <path d="M22 114h296" stroke={T} strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
      <rect x="40" y="46" width="84" height="67" rx="6" fill={T} fillOpacity=".95" />
      <path d="M40 80h84v20H40Z" fill={V} />
      <path d="M82 54v18M73 63h18" stroke="var(--muc)" strokeWidth="5" strokeLinecap="round" />
      <Ong x={142} y={113} cao={82} day={0.75} mau={V} />
      <Ong x={174} y={113} cao={82} day={0.75} />
      <Ong x={206} y={113} cao={82} day={0.75} />
      <rect x="250" y="30" width="62" height="83" rx="9" fill={T} fillOpacity=".28" stroke={T} strokeOpacity=".9" strokeWidth="1.8" />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={268 + (i % 2) * 26} cy={48 + Math.floor(i / 2) * 24} r="8.5" fill={i === 1 ? V : T} fillOpacity=".95" />
      ))}
      <VienNang x={150} y={14} xoay={-18} dai={40} />
    </>
  ),
  "/thau": (
    <>
      <rect x="86" y="20" width="84" height="100" rx="8" transform="rotate(-7 128 70)" fill={T} fillOpacity=".3" />
      <rect x="104" y="14" width="88" height="108" rx="8" fill={T} fillOpacity=".95" />
      <rect x="116" y="28" width="46" height="7" rx="3.5" fill="var(--muc)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="116" y={46 + i * 13} width={[64, 56, 64, 34][i]} height="5" rx="2.5" fill="var(--muc)" fillOpacity=".28" />
      ))}
      <circle cx="196" cy="90" r="22" fill={V} />
      <circle cx="196" cy="90" r="16" fill="none" stroke="var(--muc)" strokeWidth="2" />
      <path d="m188 90 6 6 10.5-11" fill="none" stroke="var(--muc)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(-32 270 56)">
        <rect x="246" y="34" width="48" height="26" rx="5" fill={T} />
        <path d="M242 32v30M298 32v30" stroke={T} strokeWidth="6" strokeLinecap="round" />
        <rect x="266" y="60" width="8" height="48" rx="4" fill={T} fillOpacity=".75" />
      </g>
    </>
  ),
  "/ai-review": (
    <>
      <path d="M178 26V12" stroke={T} strokeWidth="4" />
      <circle cx="178" cy="10" r="6" fill={V} />
      <rect x="130" y="26" width="96" height="66" rx="20" fill={T} fillOpacity=".95" />
      <rect x="142" y="40" width="72" height="34" rx="14" fill="var(--muc)" />
      <circle cx="163" cy="57" r="6" fill={V} />
      <circle cx="193" cy="57" r="6" fill={V} />
      <path d="M116 48v24M240 48v24" stroke={T} strokeWidth="6" strokeLinecap="round" />
      <path d="M142 120c2-14 14-20 36-20s34 6 36 20Z" fill={T} fillOpacity=".5" />
      <path d="M254 22h52a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9h-34l-12 11V60h-6a9 9 0 0 1-9-9V31a9 9 0 0 1 9-9Z" fill={T} fillOpacity=".28" />
      <path d="m266 41 8 8 16-17" fill="none" stroke={V} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M56 40l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" fill={V} />
      <path d="M90 82l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill={T} />
    </>
  ),
  "/team": (
    <>
      <Nguoi x={64} y={120} c={0.95} mo={0.35} />
      <Nguoi x={296} y={120} c={0.95} mo={0.35} />
      <Nguoi x={116} y={120} c={1.25} mo={0.65} />
      <Nguoi x={244} y={120} c={1.25} mo={0.65} />
      <Nguoi x={180} y={120} c={1.7} />
      <circle cx="180" cy="104" r="9" fill={V} />
      <path d="m176 104 3 3 5.5-6" fill="none" stroke="var(--muc)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

export default function TranhMuc({ href, className = "" }: { href: string; className?: string }) {
  return (
    <svg viewBox="0 0 340 120" className={className} aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
      {TRANH[href] ?? TRANH["/sales"]}
    </svg>
  );
}
