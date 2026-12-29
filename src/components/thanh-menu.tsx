import NavLinks from "@/components/nav-links";
import SignOutButton from "@/components/sign-out-button";
import { Logo } from "@/components/logo";
import { Avatar } from "@/components/ui";

/** Thanh dau trang. Tu 1280px: logo, menu ngang, tai khoan. Nho hon: chi logo va tai khoan, menu nam o day man hinh. */
export default function ThanhMenu({ employeeName, viTri }: { employeeName: string; viTri?: string | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-[1760px] items-center justify-between gap-3 px-4 sm:px-6 xl:h-16 xl:justify-start xl:gap-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Logo className="h-9 w-9" />
          <p className="tieu-de text-base font-bold whitespace-nowrap text-slate-900 xl:hidden 2xl:block">Bán hàng &amp; KPI</p>
        </div>
        <NavLinks viTri={viTri} />
        <div className="flex shrink-0 items-center gap-2 xl:ml-auto" title={`${employeeName}${viTri ? `, ${viTri}` : ""}`}>
          <Avatar name={employeeName} className="h-8 w-8" />
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
