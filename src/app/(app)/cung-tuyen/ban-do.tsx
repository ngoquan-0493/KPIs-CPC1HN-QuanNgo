import { coViTri, loaiGhe, MAU, type LanGhe } from "@/lib/cung-tuyen";

// Ban do nen OpenStreetMap ve bang the <image> trong SVG, khong can thu vien. Khong tai duoc nen thi van con diem va duong di.
const W = 640;
const H = 520;
const O = 256;
const px = (lo: number, z: number) => ((lo + 180) / 360) * O * 2 ** z;
const py = (la: number, z: number) => {
  const s = Math.sin((la * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * O * 2 ** z;
};

export default function BanDo({ ngay, khac }: { ngay: LanGhe[]; khac: LanGhe[] }) {
  const p = ngay.map((g, i) => ({ g, stt: i + 1 })).filter((x) => coViTri(x.g));
  const nen = khac.filter(coViTri);
  const khung = p.length ? p.map((x) => x.g).filter(coViTri) : nen;
  if (!khung.length) return <div className="grid h-64 place-items-center rounded-xl bg-slate-100 text-sm text-slate-500">Ngày này chưa có khách nào có vị trí.</div>;
  const la = khung.map((x) => x.la);
  const lo = khung.map((x) => x.lo);
  let z = 15;
  while (z > 6 && (px(Math.max(...lo), z) - px(Math.min(...lo), z) > W - 160 || py(Math.min(...la), z) - py(Math.max(...la), z) > H - 120)) z--;
  const x0 = (px(Math.max(...lo), z) + px(Math.min(...lo), z)) / 2 - W / 2;
  const y0 = (py(Math.max(...la), z) + py(Math.min(...la), z)) / 2 - H / 2;
  const diem = (g: { la: number; lo: number }) => ({ x: Math.round(px(g.lo, z) - x0), y: Math.round(py(g.la, z) - y0) });
  const o: { x: number; y: number }[] = [];
  for (let x = Math.floor(x0 / O); x * O < x0 + W; x++) for (let y = Math.floor(y0 / O); y * O < y0 + H; y++) o.push({ x, y });
  // Cac khach cung toa nha trung diem: doi nhe sang ben de thay du so
  const vi: { x: number; y: number }[] = [];
  for (const k of p) {
    const d = diem(k.g as { la: number; lo: number });
    while (vi.some((v) => Math.hypot(v.x - d.x, v.y - d.y) < 24)) d.x += 26;
    vi.push(d);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vị trí khách và đường đi trong ngày" className="block h-auto w-full rounded-xl bg-slate-100">
      {o.map((t) => (
        <image key={`${t.x}-${t.y}`} href={`https://tile.openstreetmap.org/${z}/${t.x}/${t.y}.png`} x={t.x * O - x0} y={t.y * O - y0} width={O + 0.5} height={O + 0.5} opacity={0.75} onError={(e) => (e.currentTarget.style.display = "none")} />
      ))}
      {nen.map((g) => {
        const d = diem(g);
        return (
          <circle key={g.id} cx={d.x} cy={d.y} r={6} fill="#94a3b8" stroke="#fff" strokeWidth={1.5}>
            <title>{g.ten}</title>
          </circle>
        );
      })}
      <polyline points={vi.map((d) => `${d.x},${d.y}`).join(" ")} fill="none" stroke="#1d4ed8" strokeWidth={3.5} strokeLinecap="round" strokeDasharray="1 8" />
      {p.map(({ g, stt }, i) => {
        const m = MAU[loaiGhe(g)];
        return (
          <g key={g.id}>
            <title>{g.ten}</title>
            <circle cx={vi[i].x} cy={vi[i].y} r={14} fill={m.nen} stroke="#fff" strokeWidth={3} />
            <text x={vi[i].x} y={vi[i].y} dy={5} textAnchor="middle" fontSize={14} fontWeight={700} fill={m.chu}>
              {stt}
            </text>
          </g>
        );
      })}
      <rect x={W - 172} y={H - 20} width={172} height={20} fill="#fff" opacity={0.85} />
      <text x={W - 6} y={H - 6} textAnchor="end" fontSize={11} fill="#334155">
        © OpenStreetMap contributors
      </text>
    </svg>
  );
}
