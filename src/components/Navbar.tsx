"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, GraduationCap, LogOut, UserCircle2 } from "lucide-react";
import { clearDemoUser, DemoUser, getDemoUser } from "@/lib/demoAuth";
import { createSupabaseBrowserClient } from "@/lib/supabase";

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<DemoUser | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    async function loadUser() {
      if (supabase) {
        const {
          data: { user: sbUser },
        } = await supabase.auth.getUser();
        if (sbUser) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("nama, role, anon_code")
            .eq("id", sbUser.id)
            .maybeSingle();

          setUser({
            nama:
              profile?.nama ||
              (sbUser.user_metadata?.full_name as string) ||
              sbUser.email?.split("@")[0] ||
              "Peserta",
            email: sbUser.email || "",
            role: profile?.role === "admin" ? "admin" : "peserta",
            paket: "Akun Gratis",
            anonCode: profile?.anon_code || "Peserta #KFD",
          });
          return;
        }
      }
      setUser(getDemoUser());
    }

    loadUser();

    const sub = supabase?.auth.onAuthStateChange(() => {
      loadUser();
    });

    const syncDemo = () => loadUser();
    window.addEventListener("kfd-auth-change", syncDemo);
    window.addEventListener("storage", syncDemo);
    return () => {
      sub?.data.subscription.unsubscribe();
      window.removeEventListener("kfd-auth-change", syncDemo);
      window.removeEventListener("storage", syncDemo);
    };
  }, []);

  // Tutup drawer mobile saat tekan Escape (R-32)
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
    clearDemoUser();
    setUser(null);
    setOpen(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex min-h-[44px] items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-[#0B1F3A]">
              KFD Tax Education
            </span>
            <span className="block text-[11px] font-medium text-slate-600">
              Persiapan UKP BPPK (PMK 55/2026)
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex"
        >
          <Link
            href="/#silabus"
            className="py-2 transition-colors duration-150 hover:text-[#0B1F3A]"
          >
            Silabus
          </Link>
          <Link
            href="/#paket"
            className="py-2 transition-colors duration-150 hover:text-[#0B1F3A]"
          >
            Paket &amp; Harga
          </Link>
          <Link
            href="/tryout/mini-gratis"
            className="py-2 transition-colors duration-150 hover:text-[#0B1F3A]"
          >
            Mini TO Gratis
          </Link>
          <Link
            href="/materi"
            className="py-2 transition-colors duration-150 hover:text-[#0B1F3A]"
          >
            Materi
          </Link>
          <Link
            href="/dashboard"
            className="py-2 transition-colors duration-150 hover:text-[#0B1F3A]"
          >
            Dashboard
          </Link>
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="rounded-md bg-emerald-100 px-2.5 py-1.5 text-xs font-bold text-emerald-900 transition-colors duration-150 hover:bg-emerald-200"
            >
              Admin Panel
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors duration-150 hover:bg-slate-200"
              >
                <UserCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>{user.nama}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 active:scale-[0.98]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100"
              >
                Masuk
              </Link>
              <Link
                href="/tryout/mini-gratis"
                className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-[#13325C] active:scale-[0.98]"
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
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 md:hidden"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
          <span>Menu</span>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Menu navigasi mobile"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1 text-sm font-medium text-slate-800">
            <Link
              href="/#silabus"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-2 hover:bg-slate-50"
            >
              Silabus Batch 1
            </Link>
            <Link
              href="/#paket"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-2 hover:bg-slate-50"
            >
              Paket &amp; Harga
            </Link>
            <Link
              href="/tryout/mini-gratis"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-2 hover:bg-slate-50"
            >
              Mini TO Gratis
            </Link>
            <Link
              href="/materi"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-2 hover:bg-slate-50"
            >
              Materi &amp; Video
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-2 hover:bg-slate-50"
            >
              Dashboard Peserta
            </Link>
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-2 font-bold text-emerald-800 hover:bg-emerald-50"
              >
                Admin Panel
              </Link>
            )}
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-slate-300 font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Keluar ({user.nama})
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-slate-300 font-semibold text-slate-800"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/tryout/mini-gratis"
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#0B1F3A] font-semibold text-white"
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
