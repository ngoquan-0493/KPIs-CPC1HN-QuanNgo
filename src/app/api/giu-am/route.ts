import { createClient } from "@supabase/supabase-js";

// Duong dan rieng cho Netlify Scheduled Function "keep-warm" (netlify/functions/keep-warm.mts).
// Phai la route dong va duoc loai khoi matcher cua src/middleware.ts, neu khong lenh goi bi CDN tra tu cache
// (nhu /login - trang tinh) hoac bi chuyen ve /login, server function khong bao gio duoc danh thuc.
// Goi khong dang nhap: RLS khong tra dong nao, ket qua chi co trang thai va thoi gian, khong co du lieu.
export const dynamic = "force-dynamic";

export async function GET() {
  const batDau = Date.now();
  let supabase = false;
  try {
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { error } = await db
      .from("Danh sach nhan vien")
      .select("ma_nhan_vien")
      .limit(1)
      .abortSignal(AbortSignal.timeout(8000));
    if (error) console.error("[giu-am] Supabase loi:", error.message);
    supabase = !error;
  } catch (e) {
    console.error("[giu-am] khong goi duoc Supabase:", e);
  }
  return Response.json(
    { giu_am: true, supabase, ms: Date.now() - batDau },
    { headers: { "Cache-Control": "no-store" } },
  );
}
