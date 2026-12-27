"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useOptimistic,
  useRef,
  useTransition,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";

// Next.js KHONG tu hien loading.tsx khi chi doi query param tren CUNG 1 trang (doi thang, nhom SS, nhan vien...), nen
// truoc day bam bo loc thi man hinh dung im cho toi khi server tra xong. Moi bo loc nay di qua day:
//  - hien ngay thanh "Dang tai" o dau man hinh;
//  - o chon hien ngay gia tri vua chon (khong bat ve gia tri cu trong luc cho);
//  - doi lien tiep nhieu bo loc thi cong don, khong mat lua chon truoc do.
type DieuHuong = {
  // Query param dang xem, hoac dang cho tai neu vua bam.
  thamSo: URLSearchParams;
  // Gia tri 1 param khi dang cho tai; khong cho thi tra ve gia tri server dang hien.
  giaTri: (khoa: string, dangHien: string) => string;
  doi: (sua: (p: URLSearchParams) => void) => void;
  di: (url: string) => void;
};

const Ctx = createContext<DieuHuong | null>(null);

export function useDieuHuong() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDieuHuong phai nam trong DieuHuongProvider");
  return c;
}

export function DieuHuongProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hienTai = useSearchParams().toString();
  const [dangTai, startTransition] = useTransition();
  // Tu ve null khi trang moi hien xong.
  const [cho, datCho] = useOptimistic<string | null>(null);
  const moiNhat = useRef(hienTai);
  useEffect(() => {
    moiNhat.current = cho ?? hienTai;
  }, [cho, hienTai]);

  const thamSo = new URLSearchParams(cho ?? hienTai);

  function di(url: string) {
    const u = new URL(url, window.location.href);
    const cungTrang = u.pathname === pathname;
    const q = u.search.replace(/^\?/, "");
    if (cungTrang) moiNhat.current = q;
    startTransition(() => {
      if (cungTrang) datCho(q);
      router.push(url);
    });
  }

  function doi(sua: (p: URLSearchParams) => void) {
    const p = new URLSearchParams(moiNhat.current);
    sua(p);
    di(`${pathname}?${p.toString()}`);
  }

  return (
    <Ctx.Provider value={{ thamSo, giaTri: (khoa, dangHien) => (cho === null ? dangHien : (thamSo.get(khoa) ?? dangHien)), doi, di }}>
      <div role="status" className="pointer-events-none fixed inset-x-0 top-0 z-50">
        {dangTai && (
          <>
            <div className="h-1 animate-pulse bg-blue-600" />
            <div className="mx-auto mt-2 flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-md">
              <svg className="h-4 w-4 animate-spin text-blue-700" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              Đang tải…
            </div>
          </>
        )}
      </div>
      {children}
    </Ctx.Provider>
  );
}

// Thay cho next/link voi cac lien ket doi query param trong cung 1 trang. Ctrl/Cmd + bam van mo tab moi nhu thuong.
export function LienKet({
  href,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & Omit<LinkProps, "href" | "onNavigate"> & { href: string }) {
  const { di } = useDieuHuong();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        e.preventDefault();
        di(href);
      }}
    />
  );
}
