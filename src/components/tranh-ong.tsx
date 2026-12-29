// Tranh trang dang nhap: day ong thuoc BFS cao dan, chi trang va vang nhan tren nen menu.
const V = "var(--nhan)";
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

export default function TranhOng({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="40 0 262 118" className={className} aria-hidden="true">
      <Ong x={70} y={112} cao={48} day={0.55} />
      <Ong x={112} y={112} cao={58} day={0.6} />
      <Ong x={154} y={112} cao={67} day={0.7} />
      <Ong x={196} y={112} cao={78} day={0.75} />
      <Ong x={238} y={112} cao={92} day={0.85} mau={V} />
      <path d="M48 52 100 42 142 34 186 20 226 9" fill="none" stroke={V} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m214 5 13.5 3.5-7 12" fill="none" stroke={V} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 113h252" stroke={T} strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
