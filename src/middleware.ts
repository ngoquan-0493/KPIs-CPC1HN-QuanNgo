import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // "api/giu-am": lenh giu am server goi khong dang nhap, khong duoc chuyen ve /login (xem src/app/api/giu-am/route.ts).
  matcher: [
    "/((?!api/giu-am|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
