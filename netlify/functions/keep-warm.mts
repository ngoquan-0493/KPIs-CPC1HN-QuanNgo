// Netlify Scheduled Function - giu am Next.js server function va ket noi
// Supabase trong gio lam viec, tranh cold start lam lan mo web dau tien (sau
// khi khong ai truy cap mot thoi gian) bi cham.
//
// 27/12/2026: truoc day chi ping "/login", nhung /login la trang tinh, CDN
// tra tu cache nen server function KHONG duoc danh thuc. Nay goi them
// "/api/giu-am" (route dong, nam ngoai middleware). Van ping "/login" de giu
// am middleware (edge function).
//
// Lich: moi 5 phut, tu 6h sang den gan 21h toi gio Viet Nam (UTC+7).
// Cron cua Netlify tinh theo UTC nen 6h-21h VN = 23h (hom truoc) + 0h-13h
// (UTC), viet thanh danh sach gio "23,0-13" de tranh wrap-around qua nua dem.
const GOC = "https://asmquanden.netlify.app";

async function goi(duongDan: string, laGiuAm: boolean) {
  const start = Date.now();
  try {
    // redirect "manual": neu middleware chuyen huong ve /login thi phai bao
    // loi, khong am tham coi la thanh cong.
    const res = await fetch(`${GOC}${duongDan}`, { redirect: "manual", cache: "no-store" });
    const noiDung = await res.text();
    const dat = res.status === 200 && (!laGiuAm || noiDung.includes('"giu_am":true'));
    const dong = `[keep-warm] ${duongDan} -> ${res.status} (${Date.now() - start}ms)${laGiuAm ? ` ${noiDung.slice(0, 120)}` : ""}`;
    if (dat) console.log(dong);
    else console.error(`${dong} - KHONG DAT`);
  } catch (err) {
    console.error(`[keep-warm] ${duongDan} that bai`, err);
  }
}

const handler = async () => {
  await Promise.all([goi("/api/giu-am", true), goi("/login", false)]);
};

export default handler;

// Khong import type "Config" tu "@netlify/functions" de khong phai them
// dependency/lockfile moi - Netlify chi doc shape { schedule } luc build.
export const config: { schedule: string } = {
  schedule: "*/5 23,0-13 * * *",
};
