"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GraduationCap, Mail, Lock, User } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      setLoading(false);
      setStatusMsg("Layanan autentikasi belum terkonfigurasi.");
      return;
    }

    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: nama } },
        });
        if (error) throw error;
        router.push("/dashboard");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : "Terjadi kesalahan saat masuk.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStatusMsg("Layanan autentikasi belum terkonfigurasi.");
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
  }

  return (
    <main
      id="main-content"
      className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-10"
    >
      <Link href="/" className="mb-6 flex min-h-[44px] items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="text-xl font-bold text-[#0B1F3A]">KFD Tax Education</span>
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <h1 className="text-xl font-bold text-[#0B1F3A]">
          {mode === "login" ? "Masuk ke Akun Anda" : "Buat Akun Peserta"}
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Akses Mini Try Out CBT, jadwal kelas live, dan riwayat nilai Anda.
        </p>

        <div
          role="tablist"
          aria-label="Pilih masuk atau daftar"
          className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setStatusMsg(null);
            }}
            className={`min-h-[44px] rounded-lg transition-colors duration-150 ${
              mode === "login"
                ? "bg-white text-[#0B1F3A] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => {
              setMode("register");
              setStatusMsg(null);
            }}
            className={`min-h-[44px] rounded-lg transition-colors duration-150 ${
              mode === "register"
                ? "bg-white text-[#0B1F3A] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Daftar Akun
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div>
              <label
                htmlFor="login-nama"
                className="block text-xs font-semibold text-slate-700"
              >
                Nama Lengkap
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="login-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-[#0B1F3A]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-700"
            >
              Email
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@perusahaan.com"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-[#0B1F3A]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-[#0B1F3A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] w-full rounded-xl bg-[#0B1F3A] py-2.5 text-sm font-bold text-white transition-[transform,background-color] duration-150 hover:bg-[#13325C] active:scale-[0.98] disabled:opacity-60"
          >
            {loading
              ? "Memproses..."
              : mode === "login"
                ? "Masuk dengan Email"
                : "Buat Akun Gratis"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs font-medium text-slate-600">
          <div className="h-px flex-1 bg-slate-200" />
          <span>atau</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-50 active:scale-[0.98]"
        >
          Lanjutkan dengan Google
        </button>

        {statusMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-900"
          >
            {statusMsg}
          </div>
        )}
      </div>
    </main>
  );
}
