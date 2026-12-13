"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, LogOut, User } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { VeritaLogo } from "@/components/VeritaLogo";

interface NavUser {
  nama: string;
  email: string;
  role: "peserta" | "pengajar" | "admin";
}

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<NavUser | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    async function loadUser() {
      if (!supabase) return;
      const {
        data: { user: sbUser },
      } = await supabase.auth.getUser();
      if (!sbUser) {
        setUser(null);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("nama, role")
        .eq("id", sbUser.id)
        .maybeSingle();

      const role =
        profile?.role === "admin" || profile?.role === "pengajar"
          ? profile.role
          : "peserta";

      setUser({
        nama:
          profile?.nama ||
          (sbUser.user_metadata?.full_name as string) ||
          sbUser.email?.split("@")[0] ||
          "Peserta",
        email: sbUser.email || "",
        role,
      });
    }

    loadUser();

    const sub = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      sub.data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setOpen(false);
    router.push("/");
  }

  const isStaff = user?.role === "admin" || user?.role === "pengajar";

  return (
    <header className="sticky top-0 z-50 border-b border-[#0E1F3A]/12 bg-[#FAF9F6]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center"
          aria-label="Beranda Verita Indonesia"
        >
          <VeritaLogo variant="light" />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 text-sm font-medium text-[#0E1F3A] lg:flex"
        >
          <Link
            href="/bank-soal"
            className="py-2 transition-colors duration-150 hover:text-[#2F5D8C]"
          >
            Try Out &amp; Soal
          </Link>
          <Link
            href="/materi"
            className="py-2 transition-colors duration-150 hover:text-[#2F5D8C]"
          >
            Modul Bacaan
          </Link>
          <Link
            href="/kelas-live"
            className="py-2 transition-colors duration-150 hover:text-[#2F5D8C]"
          >
            Kelas Live
          </Link>
          <Link
            href="/dashboard"
            className="py-2 transition-colors duration-150 hover:text-[#2F5D8C]"
          >
            Dashboard
          </Link>
          <Link
            href="/koreksi"
            className="py-2 transition-colors duration-150 hover:text-[#2F5D8C]"
          >
            Koreksi
          </Link>
          {isStaff && (
            <Link
              href="/admin"
              className="rounded-[2px] border border-[#2F5D8C] bg-[#EEF1F5] px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A] transition-colors duration-150 hover:bg-[#0E1F3A] hover:text-[#FAF9F6]"
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex min-h-[40px] items-center gap-2 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] px-3 py-1.5 text-xs font-semibold text-[#0E1F3A] transition-colors duration-150 hover:border-[#2F5D8C]"
              >
                <User className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                <span>{user.nama}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#0E1F3A]/20 px-3 py-1.5 text-xs font-semibold text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5] active:scale-[0.98]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[40px] items-center rounded px-4 py-2 text-sm font-semibold text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5]"
              >
                Masuk
              </Link>
              <Link
                href="/tryout/mini-gratis"
                className="inline-flex min-h-[40px] items-center rounded bg-[#0E1F3A] px-4 py-2 text-sm font-semibold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#2F5D8C] active:scale-[0.98]"
              >
                Coba Mini TO
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav-drawer"
          aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded border border-[#0E1F3A]/20 bg-[#FAF9F6] px-3 text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5] lg:hidden"
        >
          {open ? (
            <X className="h-5 w-5 text-[#0E1F3A]" strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5 text-[#0E1F3A]" strokeWidth={1.8} aria-hidden="true" />
          )}
          <span>Menu</span>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Menu navigasi mobile"
          className="border-t border-[#0E1F3A]/12 bg-[#FAF9F6] px-5 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1 text-sm font-medium text-[#0E1F3A]">
            <Link
              href="/bank-soal"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-[2px] px-2 hover:bg-[#EEF1F5]"
            >
              Try Out &amp; Bank Soal
            </Link>
            <Link
              href="/materi"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-[2px] px-2 hover:bg-[#EEF1F5]"
            >
              Modul Bacaan (Verita Pustaka)
            </Link>
            <Link
              href="/kelas-live"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-[2px] px-2 hover:bg-[#EEF1F5]"
            >
              Kelas Live (Kelas Pacioli)
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-[2px] px-2 hover:bg-[#EEF1F5]"
            >
              Dashboard Peserta
            </Link>
            <Link
              href="/koreksi"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-[2px] px-2 hover:bg-[#EEF1F5]"
            >
              Halaman Koreksi Terbuka
            </Link>
            {isStaff && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center rounded px-2 font-bold text-[#2F5D8C] hover:bg-[#EEF1F5]"
              >
                Panel Admin
              </Link>
            )}
            <div className="mt-2 flex gap-2 border-t border-[#0E1F3A]/12 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded border border-[#0E1F3A]/25 font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
                >
                  Keluar ({user.nama})
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center rounded border border-[#0E1F3A]/25 font-semibold text-[#0E1F3A]"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/tryout/mini-gratis"
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center rounded bg-[#0E1F3A] font-semibold text-[#FAF9F6]"
                  >
                    Coba Mini TO
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
