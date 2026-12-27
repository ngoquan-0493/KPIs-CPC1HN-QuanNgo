"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { IconLogout } from "@/components/icons";

export default function SignOutButton({ compact = false, nenToi = false }: { compact?: boolean; nenToi?: boolean }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  // Ban gon (icon-only) dung cho thanh top bar tren dien thoai - ban day du
  // (icon + chu, rong het chieu ngang) dung cho footer sidebar desktop.
  if (compact) {
    return (
      <button
        onClick={handleSignOut}
        aria-label="Đăng xuất"
        title="Đăng xuất"
        className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors ${nenToi ? "text-white/75 hover:bg-white/10 hover:text-white" : "text-slate-500 hover:bg-red-50 hover:text-red-700"}`}
      >
        <IconLogout className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      onClick={handleSignOut}
      className={`mt-1 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${nenToi ? "text-white/75 hover:bg-white/10 hover:text-white" : "text-slate-500 hover:bg-red-50 hover:text-red-700"}`}
    >
      <IconLogout className="h-4 w-4" />
      Đăng xuất
    </button>
  );
}
