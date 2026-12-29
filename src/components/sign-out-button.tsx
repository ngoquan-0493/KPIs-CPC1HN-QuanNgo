"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { IconLogout } from "@/components/icons";

/** `day` = co chu, dung ngoai thanh menu. */
export default function SignOutButton({ day = false }: { day?: boolean }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleSignOut}
      aria-label="Đăng xuất"
      title="Đăng xuất"
      className="inline-flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700"
    >
      <IconLogout className="h-[18px] w-[18px]" />
      {day && "Đăng xuất"}
    </button>
  );
}
