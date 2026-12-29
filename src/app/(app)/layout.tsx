import { getCurrentEmployee } from "@/lib/current-employee";
import SignOutButton from "@/components/sign-out-button";
import { DieuHuongProvider } from "@/components/dieu-huong";
import ThanhMenu from "@/components/thanh-menu";
import NavLinks from "@/components/nav-links";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const employee = await getCurrentEmployee();

  if (!employee) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-sm">
          <p className="font-semibold text-amber-900">
            Tài khoản này chưa được gán vào danh sách nhân viên.
          </p>
          <p className="mt-2 text-sm text-amber-800">
            Email đăng nhập của bạn không khớp với cột &quot;Địa chỉ email&quot; trong bảng
            &quot;Danh sach nhan vien&quot;. Liên hệ quản trị viên để cập nhật.
          </p>
          <div className="mt-4">
            <SignOutButton day />
          </div>
        </div>
      </div>
    );
  }

  const employeeName = employee["Tên nhân viên"] ?? "Người dùng";

  return (
    <div className="flex min-h-screen flex-col">
      <ThanhMenu employeeName={employeeName} viTri={employee["Vị trí"]} />
      {/* pb-20: chua cho thanh menu day man hinh khi nho hon xl. */}
      <main className="min-w-0 flex-1 overflow-x-clip pb-20 xl:pb-6">
        <DieuHuongProvider>
          <div className="khung-muc">{children}</div>
        </DieuHuongProvider>
      </main>
      <NavLinks viTri={employee["Vị trí"]} variant="day" />
    </div>
  );
}
