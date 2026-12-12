"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  FileCheck2,
  Lock,
  PlayCircle,
  Trophy,
  LogIn,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SYLLABUS_BATCH_1 } from "@/data/mockData";
import { DemoUser, getDemoUser } from "@/lib/demoAuth";
import { createSupabaseBrowserClient } from "@/lib/supabase";

interface RemoteTryout {
  id: string;
  slug: string;
  judul: string;
  jenis: string;
  durasi_menit: number;
  passing_grade: number;
  is_free: boolean;
}

export default function DashboardPage() {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSupabaseSession, setIsSupabaseSession] = useState(false);
  const [hasPaidPackage, setHasPaidPackage] = useState(false);
  const [remoteTryouts, setRemoteTryouts] = useState<RemoteTryout[]>([]);

  useEffect(() => {
    async function load() {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const { data: toList } = await supabase
          .from("tryouts")
          .select("id, slug, judul, jenis, durasi_menit, passing_grade, is_free")
          .order("created_at", { ascending: false });
        if (toList) setRemoteTryouts(toList);

        const {
          data: { user: sbUser },
        } = await supabase.auth.getUser();
        if (sbUser) {
          const [{ data: profile }, { data: enrollment }] = await Promise.all([
            supabase
              .from("profiles")
              .select("nama, role, anon_code")
              .eq("id", sbUser.id)
              .maybeSingle(),
            supabase
              .from("enrollments")
              .select("status, berakhir, packages(nama)")
              .eq("user_id", sbUser.id)
              .eq("status", "aktif")
              .gt("berakhir", new Date().toISOString())
              .order("berakhir", { ascending: false })
              .limit(1)
              .maybeSingle(),
          ]);

          const pkgData = enrollment?.packages as unknown as { nama?: string } | null;
          const activePkgName = pkgData?.nama;
          const isAdmin = profile?.role === "admin";
          const isPaid = Boolean(activePkgName) || isAdmin;

          setHasPaidPackage(isPaid);
          setIsSupabaseSession(true);
          setUser({
            nama:
              profile?.nama ||
              (sbUser.user_metadata?.full_name as string) ||
              sbUser.email?.split("@")[0] ||
              "Peserta",
            email: sbUser.email || "",
            role: isAdmin ? "admin" : "peserta",
            paket: activePkgName
              ? `${activePkgName} (Aktif)`
              : isAdmin
                ? "Akses Penuh (Admin)"
                : "Akun Gratis",
            anonCode: profile?.anon_code || "Peserta #KFD",
          });
          setLoading(false);
          return;
        }
      }
      setUser(getDemoUser());
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 flex-1 w-full">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              {loading
                ? "Memuat status akun..."
                : user
                  ? `${user.paket}${isSupabaseSession ? " · Supabase Aktif" : ""}`
                  : "Belum Login (Tampilan Pratinjau)"}
            </span>
            <h1 className="mt-2 text-2xl font-bold">
              {loading
                ? "Dashboard Belajar"
                : user
                  ? `Halo, ${user.nama}`
                  : "Selamat Datang di Dashboard Belajar"}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {user
                ? `${user.email} · ID Anonim Ranking: ${user.anonCode}`
                : "Target Anda: Lulus Uji Kompetensi Perpajakan (UKP) Tingkat B dengan skor minimal 60."}
            </p>
          </div>
          {user ? (
            hasPaidPackage ? (
              <Link
                href="/materi"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#0B1F3A] transition-[transform,background-color] duration-150 hover:bg-emerald-400 active:scale-[0.98]"
              >
                Buka Materi &amp; Rekaman
              </Link>
            ) : (
              <Link
                href="/paket?pilih=kelas-intensif"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#0B1F3A] transition-[transform,background-color] duration-150 hover:bg-emerald-400 active:scale-[0.98]"
              >
                Upgrade ke Kelas Intensif
              </Link>
            )
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#0B1F3A] transition-[transform,background-color] duration-150 hover:bg-emerald-400 active:scale-[0.98]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Masuk / Daftar Akun
            </Link>
          )}
        </div>

        {/* QUICK CARDS */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Link
            href="/tryout/mini-gratis"
            className="group rounded-2xl border border-emerald-300 bg-emerald-50/70 p-5 transition-colors duration-150 hover:border-emerald-500"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <FileCheck2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                TERBUKA
              </span>
            </div>
            <h2 className="mt-4 text-base font-bold text-[#0B1F3A]">
              Mini Try Out CBT Gratis
            </h2>
            <p className="mt-1 text-xs text-slate-700">
              10 soal pilihan ganda UKP Tingkat B · 18 menit · Passing Grade 60
            </p>
            <span className="mt-3 inline-block text-xs font-bold text-emerald-800 group-hover:underline">
              Mulai Simulasi Sekarang
            </span>
          </Link>

          <Link
            href={hasPaidPackage ? "/materi" : "/paket?pilih=bank-soal-to"}
            className="group rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-[#0B1F3A]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </div>
              {hasPaidPackage ? (
                <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  TERBUKA
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  <Lock className="h-3 w-3" aria-hidden="true" /> Paket Berbayar
                </span>
              )}
            </div>
            <h2 className="mt-4 text-base font-bold text-[#0B1F3A]">
              Full Try Out CBT #1 &amp; #2
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              100 soal pilihan ganda · 180 menit · Simulasi CAT 1:1 ujian resmi BPPK
            </p>
            <span className="mt-3 inline-block text-xs font-bold text-[#0B1F3A] group-hover:underline">
              {hasPaidPackage ? "Akses terbuka untuk paket Anda" : "Aktifkan paket untuk membuka"}
            </span>
          </Link>

          <Link
            href="/bank-soal"
            className="group rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-[#0B1F3A]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                LATIHAN
              </span>
            </div>
            <h2 className="mt-4 text-base font-bold text-[#0B1F3A]">
              Bank Soal per Topik
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Latihan terfokus per bab (KUP, PPh 21 TER, PPN, PPh Badan) beserta dasar hukum
            </p>
            <span className="mt-3 inline-block text-xs font-bold text-emerald-800 group-hover:underline">
              Buka Bank Soal Sekarang
            </span>
          </Link>
        </div>

        {/* DAFTAR TRY OUT DARI SUPABASE */}
        {remoteTryouts.length > 0 && (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              Try Out CBT Tersedia (Supabase)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Timer berjalan di server dan hasil langsung masuk ke ranking anonim angkatan.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {remoteTryouts.map((to) => (
                <Link
                  key={to.id}
                  href={`/tryout/${to.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition-colors duration-150 hover:border-[#0B1F3A] hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0B1F3A]">{to.judul}</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {to.durasi_menit} menit · Passing Grade {to.passing_grade} ·{" "}
                      {to.is_free ? "Gratis" : "Paket Berbayar"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-bold text-white">
                    Kerjakan
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* JADWAL LIVE & MODUL */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Jadwal Kelas Live &amp; Modul Batch 1 (UKP Tingkat B)
              </h2>
              <p className="text-xs text-slate-600">
                Tautan Zoom dan video rekaman otomatis aktif setelah paket Kelas Intensif
                disetujui admin.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Calendar className="h-4 w-4 text-emerald-700" aria-hidden="true" />8 Sesi · 4
                Minggu
              </span>
              <Link
                href="/materi"
                className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0B1F3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#13325C]"
              >
                Buka Materi &amp; Rekaman
              </Link>
            </div>
          </div>

          <div className="mt-5 divide-y divide-slate-100">
            {SYLLABUS_BATCH_1.map((s) => (
              <div
                key={s.sesi}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold text-[#0B1F3A]">
                    S{s.sesi}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0B1F3A]">{s.judul}</p>
                    <p className="text-xs text-slate-600 line-clamp-1">{s.subMateri}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {hasPaidPackage ? (
                    <Link
                      href="/materi"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-200"
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" /> Buka Materi
                    </Link>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" /> Rekaman &amp;
                        PDF
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        <Lock className="h-3 w-3" aria-hidden="true" /> Terkunci
                      </span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
