"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/logo";
import TranhOng from "@/components/tranh-ong";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("Email hoặc mật khẩu không đúng.");
      return;
    }
    router.push("/sales");
    router.refresh();
  }

  const inputClass =
    "mb-4 w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base outline-none transition-colors focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15";

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <div className="relative flex flex-col justify-between overflow-hidden bg-[var(--nen-dam)] p-6 text-white sm:p-10 lg:p-14">
        <div className="flex items-center gap-3">
          <Logo className="h-11 w-11" />
          <p className="tieu-de text-lg font-bold">CPC1 Hà Nội</p>
        </div>
        <div className="my-8 lg:my-0">
          <p className="tieu-de max-w-[14ch] text-4xl leading-[1.08] font-extrabold sm:text-5xl lg:text-6xl">Bán hàng &amp; KPI</p>
          <p className="mt-4 max-w-[44ch] text-base text-white/80">Doanh số, kế hoạch, cung tuyến và thầu của cả nhóm ở cùng một nơi.</p>
        </div>
        <TranhOng className="hidden w-full max-w-xl lg:block" />
      </div>
      <div className="flex items-start justify-center bg-white p-6 pt-10 lg:items-center lg:p-10">
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <h1 className="tieu-de mb-6 text-3xl font-bold text-slate-900">Đăng nhập</h1>

        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          placeholder="ten@congty.com"
        />

        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Mật khẩu</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          placeholder="••••••••"
        />

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl cursor-pointer bg-blue-700 px-3 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>
      </div>
    </div>
  );
}
