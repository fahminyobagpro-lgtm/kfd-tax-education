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
import { LedgerPatternStrip } from "@/components/VeritaLogo";
import { LAST_CONTENT_UPDATE, SYLLABUS_BATCH_1 } from "@/data/mockData";
import { createSupabaseBrowserClient } from "@/lib/supabase";

interface DashboardUser {
  nama: string;
  email: string;
  role: "peserta" | "pengajar" | "admin";
  paket: string;
  anonCode: string;
}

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
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasTryoutAccess, setHasTryoutAccess] = useState(false);
  const [hasModulAccess, setHasModulAccess] = useState(false);
  const [hasLiveAccess, setHasLiveAccess] = useState(false);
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
              .select("status, berakhir, packages(slug, nama)")
              .eq("user_id", sbUser.id)
              .eq("status", "aktif")
              .gt("berakhir", new Date().toISOString())
              .order("berakhir", { ascending: false })
              .limit(1)
              .maybeSingle(),
          ]);

          const pkgData = enrollment?.packages as unknown as {
            slug?: string;
            nama?: string;
          } | null;
          const activePkgName = pkgData?.nama;
          const activePkgSlug = pkgData?.slug || "";
          const isStaff = profile?.role === "admin" || profile?.role === "pengajar";
          const canTryout = Boolean(activePkgName) || isStaff;
          const canModul =
            isStaff ||
            ["kelas-smith", "kelas-pacioli", "kelas-intensif", "bank-soal-to"].includes(
              activePkgSlug
            );
          const canLive =
            isStaff || ["kelas-pacioli", "kelas-intensif"].includes(activePkgSlug);

          setHasTryoutAccess(canTryout);
          setHasModulAccess(canModul);
          setHasLiveAccess(canLive);
          setUser({
            nama:
              profile?.nama ||
              (sbUser.user_metadata?.full_name as string) ||
              sbUser.email?.split("@")[0] ||
              "Peserta",
            email: sbUser.email || "",
            role: isStaff ? (profile?.role as "admin" | "pengajar") : "peserta",
            paket: activePkgName
              ? `${activePkgName} (Aktif)`
              : isStaff
                ? "Akses Staf Verita"
                : "Akun Gratis",
            anonCode: profile?.anon_code || "Peserta #VRT",
          });
          setLoading(false);
          return;
        }
      }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A]">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-6xl px-5 py-8 flex-1 w-full">
        {/* HEADER NAVY VERITA */}
        <section className="overflow-hidden rounded bg-[#0E1F3A] text-[#FAF9F6]">
          <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9A227]">
                {loading
                  ? "Memuat status akun..."
                  : user
                    ? `Verita Akademi · ${user.paket}`
                    : "Verita Akademi · Pratinjau"}
              </p>
              <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                {loading
                  ? "Dashboard Belajar"
                  : user
                    ? `Halo, ${user.nama}`
                    : "Dashboard Belajar Verita Akademi"}
              </h1>
              <p className="mt-1.5 text-sm text-[#EEF1F5]/85">
                {user
                  ? `${user.email} · ID Anonim Ranking: ${user.anonCode}`
                  : "Berat di latihan, ringan di ujian. Target Uji Kompetensi Perpajakan (UKP) Tingkat B: skor minimal 60."}
              </p>
            </div>
            {user ? (
              hasLiveAccess ? (
                <Link
                  href="/kelas-live"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[2px] bg-[#C9A227] px-5 py-3 text-sm font-bold text-[#0E1F3A] transition-[transform,background-color] duration-150 hover:bg-[#FAF9F6] active:scale-[0.98]"
                >
                  Buka Kelas Live
                </Link>
              ) : hasModulAccess ? (
                <Link
                  href="/materi"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[2px] bg-[#C9A227] px-5 py-3 text-sm font-bold text-[#0E1F3A] transition-[transform,background-color] duration-150 hover:bg-[#FAF9F6] active:scale-[0.98]"
                >
                  Buka Modul Bacaan
                </Link>
              ) : (
                <Link
                  href="/paket?pilih=kelas-pacioli"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[2px] bg-[#C9A227] px-5 py-3 text-sm font-bold text-[#0E1F3A] transition-[transform,background-color] duration-150 hover:bg-[#FAF9F6] active:scale-[0.98]"
                >
                  Daftar Kelas Pacioli
                </Link>
              )
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded bg-[#C9A227] px-5 py-3 text-sm font-bold text-[#0E1F3A] transition-[transform,background-color] duration-150 hover:bg-[#FAF9F6] active:scale-[0.98]"
              >
                <LogIn className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Masuk / Daftar Akun
              </Link>
            )}
          </div>
          <LedgerPatternStrip />
        </section>

        {/* QUICK CARDS */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Link
            href="/tryout/mini-gratis"
            className="group rounded border border-[#2F5D8C] bg-[#EEF1F5] p-5 transition-colors duration-150 hover:border-[#0E1F3A]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-[#0E1F3A] text-[#FAF9F6]">
                <FileCheck2 className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <span className="rounded bg-[#2F5D8C] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FAF9F6]">
                Terbuka
              </span>
            </div>
            <h2 className="mt-4 font-serif text-base font-bold text-[#0E1F3A]">
              Mini Try Out CBT Gratis
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
              10 soal pilihan ganda UKP Tingkat B · 18 menit · Passing grade 60
            </p>
            <span className="mt-3 inline-block text-xs font-bold uppercase tracking-[0.08em] text-[#2F5D8C] group-hover:text-[#0E1F3A]">
              Mulai Simulasi
            </span>
          </Link>

          <Link
            href={hasTryoutAccess ? "/tryout/simulasi" : "/paket?pilih=tryout-only"}
            className="group border border-[#0E1F3A]/20 bg-[#FAF9F6] p-5 transition-colors duration-150 hover:border-[#2F5D8C]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center bg-[#EEF1F5] text-[#2F5D8C]">
                <Trophy className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </div>
              {hasTryoutAccess ? (
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#2F5D8C]">
                  Kapan Saja
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4A5568]">
                  <Lock className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" /> Tingkat
                  01+
                </span>
              )}
            </div>
            <h2 className="mt-4 font-serif text-base font-bold text-[#0E1F3A]">
              Try Out CAT On-Demand
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
              25 / 50 / 100 soal acak · Ruang CAT 3-panel dengan Kalkulator, Note, Sheet &amp; Referensi
            </p>
            <span className="mt-3 inline-block text-xs font-bold uppercase tracking-[0.08em] text-[#2F5D8C] group-hover:text-[#0E1F3A]">
              {hasTryoutAccess ? "Mulai Simulasi Sekarang" : "Aktifkan Ruang Latih"}
            </span>
          </Link>

          <Link
            href="/bank-soal"
            className="group rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5 transition-colors duration-150 hover:border-[#2F5D8C]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded bg-[#EEF1F5] text-[#2F5D8C]">
                <BookOpen className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <span className="rounded bg-[#EEF1F5] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#2F5D8C]">
                Latihan
              </span>
            </div>
            <h2 className="mt-4 font-serif text-base font-bold text-[#0E1F3A]">
              Bank Soal per Topik
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
              Latihan terfokus per bab (KUP, PPh 21 TER, PPN, PPh Badan) beserta dasar
              hukum
            </p>
            <span className="mt-3 inline-block text-xs font-bold uppercase tracking-[0.08em] text-[#2F5D8C] group-hover:text-[#0E1F3A]">
              Buka Bank Soal
            </span>
          </Link>
        </div>

        {/* DAFTAR TRY OUT DARI SUPABASE */}
        {remoteTryouts.length > 0 && (
          <section className="mt-8 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-6">
            <span className="verita-gold-rule" aria-hidden="true" />
            <h2 className="mt-2.5 font-serif text-lg font-bold text-[#0E1F3A]">
              Try Out CBT Tersedia
            </h2>
            <p className="mt-1 text-xs text-[#4A5568]">
              Timer dicatat di server dan skor akhir tercatat pada ranking anonim angkatan.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {remoteTryouts.map((to) => (
                <Link
                  key={to.id}
                  href={`/tryout/${to.slug}`}
                  className="flex items-center justify-between gap-3 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-4 transition-colors duration-150 hover:border-[#2F5D8C]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0E1F3A]">{to.judul}</p>
                    <p className="verita-tabular mt-0.5 text-xs text-[#4A5568]">
                      {to.durasi_menit} menit · Passing grade {to.passing_grade} ·{" "}
                      {to.is_free ? "Gratis" : "Paket Akademi"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-[#0E1F3A] px-3 py-1.5 text-xs font-bold text-[#FAF9F6]">
                    Kerjakan
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* JADWAL LIVE & VERITA PUSTAKA */}
        <section className="mt-8 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-[#0E1F3A]/12 pb-4 sm:flex-row sm:items-center">
            <div>
              <span className="verita-gold-rule" aria-hidden="true" />
              <h2 className="mt-2.5 font-serif text-lg font-bold text-[#0E1F3A]">
                Jadwal Kelas Live &amp; Modul Verita Pustaka (Batch 1)
              </h2>
              <p className="mt-0.5 text-xs text-[#4A5568]">
                Diperbarui: {LAST_CONTENT_UPDATE} · Sumber regulasi publik tercantum pada
                setiap modul.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E1F3A]">
                <Calendar
                  className="h-4 w-4 text-[#2F5D8C]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                8 Sesi · 4 Minggu
              </span>
              <Link
                href="/materi"
                className="inline-flex min-h-[40px] items-center rounded bg-[#0E1F3A] px-4 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
              >
                Buka Verita Pustaka
              </Link>
            </div>
          </div>

          <div className="mt-2 divide-y divide-[#0E1F3A]/10">
            {SYLLABUS_BATCH_1.map((s) => (
              <div
                key={s.sesi}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <span className="verita-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#EEF1F5] text-xs font-bold text-[#2F5D8C]">
                    S{s.sesi}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0E1F3A]">{s.judul}</p>
                    <p className="text-xs text-[#4A5568] line-clamp-1">{s.subMateri}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {hasLiveAccess ? (
                    <Link
                      href="/kelas-live"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] bg-[#2F5D8C] px-3 py-1.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#0E1F3A]"
                    >
                      <PlayCircle className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                      Buka Kelas Live
                    </Link>
                  ) : hasModulAccess ? (
                    <Link
                      href="/materi"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 py-1.5 text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
                    >
                      Buka Modul Saja
                    </Link>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 border border-[#0E1F3A]/15 px-3 py-1.5 text-xs font-medium text-[#4A5568]">
                        <PlayCircle className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                        Kelas Pacioli
                      </span>
                      <span className="inline-flex items-center gap-1 bg-[#EEF1F5] px-3 py-1.5 text-xs font-semibold text-[#4A5568]">
                        <Lock className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                        Terkunci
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
