import { redirect } from "next/navigation";

// Muc KPI da gop vao Ke hoach thang (27/12/2026). Giu duong dan cu cho lien ket da luu.
// Man nhap tay va phe duyet cu (build-actions.ts, components/kpi-*.tsx) khong con trang nao dung.
export default async function KpiPage({ searchParams }: { searchParams: Promise<{ thang?: string; nv?: string }> }) {
  const { thang, nv } = await searchParams;
  const p = new URLSearchParams({ muc: "ket-qua" });
  if (thang) p.set("thang", thang);
  if (nv) p.set("nv", nv);
  redirect(`/ke-hoach-thang?${p.toString()}`);
}
