"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, Lock, User } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { VeritaLogo } from "@/components/VeritaLogo";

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
      className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center px-5 py-10"
    >
      <Link href="/" className="mb-7 inline-flex min-h-[44px] items-center">
        <VeritaLogo variant="light" />
      </Link>

      <div className="w-full max-w-md rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 shadow-sm sm:p-8">
        <span className="verita-gold-rule" aria-hidden="true" />
        <h1 className="mt-3 font-serif text-2xl font-bold text-[#0E1F3A]">
          {mode === "login"
            ? "Masuk ke Akun Verita Indonesia"
            : "Buat Akun Peserta Verita Indonesia"}
        </h1>
        <p className="mt-1 text-xs text-[#4A5568]">
          Akses Verita Akademi, modul Verita Pustaka, dan riwayat Try Out CBT Anda.
        </p>

        <div
          role="tablist"
          aria-label="Pilih masuk atau daftar"
          className="mt-5 grid grid-cols-2 rounded bg-[#EEF1F5] p-1 text-sm font-semibold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setStatusMsg(null);
            }}
            className={`min-h-[44px] rounded transition-colors duration-150 ${
              mode === "login"
                ? "bg-[#0E1F3A] text-[#FAF9F6]"
                : "text-[#4A5568] hover:text-[#0E1F3A]"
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
            className={`min-h-[44px] rounded transition-colors duration-150 ${
              mode === "register"
                ? "bg-[#0E1F3A] text-[#FAF9F6]"
                : "text-[#4A5568] hover:text-[#0E1F3A]"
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
                className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]"
              >
                Nama Lengkap
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2F5D8C]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <input
                  id="login-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="min-h-[44px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] py-2.5 pl-10 pr-3 text-sm text-[#0E1F3A] placeholder:text-[#4A5568]/70 focus:border-[#2F5D8C] focus:bg-[#FAF9F6]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]"
            >
              Email
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2F5D8C]"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.com"
                className="min-h-[44px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] py-2.5 pl-10 pr-3 text-sm text-[#0E1F3A] placeholder:text-[#4A5568]/70 focus:border-[#2F5D8C] focus:bg-[#FAF9F6]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2F5D8C]"
                strokeWidth={1.8}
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
                className="min-h-[44px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] py-2.5 pl-10 pr-3 text-sm text-[#0E1F3A] placeholder:text-[#4A5568]/70 focus:border-[#2F5D8C] focus:bg-[#FAF9F6]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[48px] w-full rounded bg-[#0E1F3A] py-2.5 text-sm font-bold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#2F5D8C] active:scale-[0.98] disabled:opacity-60"
          >
            {loading
              ? "Memproses..."
              : mode === "login"
                ? "Masuk dengan Email"
                : "Buat Akun Peserta"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs font-medium text-[#4A5568]">
          <div className="h-px flex-1 bg-[#0E1F3A]/15" />
          <span>atau</span>
          <div className="h-px flex-1 bg-[#0E1F3A]/15" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded border border-[#0E1F3A]/25 bg-[#FAF9F6] py-2.5 text-sm font-semibold text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5] active:scale-[0.98]"
        >
          Lanjutkan dengan Google
        </button>

        {statusMsg && (
          <div
            role="alert"
            className="mt-4 rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-3 text-xs font-semibold text-[#0E1F3A]"
          >
            {statusMsg}
          </div>
        )}
      </div>

      <p className="mt-6 text-xs text-[#4A5568]">
        Butuh bantuan? Hubungi{" "}
        <a href="mailto:halo@verita.id" className="font-semibold text-[#2F5D8C] underline">
          halo@verita.id
        </a>
      </p>
    </main>
  );
}
