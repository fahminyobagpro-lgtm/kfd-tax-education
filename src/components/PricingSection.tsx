"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileCheck2 } from "lucide-react";
import { PACKAGES } from "@/data/mockData";
import { createSupabaseBrowserClient } from "@/lib/supabase";

export function PricingSection() {
  const paidPackages = PACKAGES.filter((p) => p.harga > 0);
  const [activePackageName, setActivePackageName] = useState<string | null>(null);

  useEffect(() => {
    async function checkEnrollment() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("packages(nama)")
        .eq("user_id", user.id)
        .eq("status", "aktif")
        .gt("berakhir", new Date().toISOString())
        .limit(1)
        .maybeSingle();

      const pkg = enrollment?.packages as unknown as { nama?: string } | null;
      if (pkg?.nama) {
        setActivePackageName(pkg.nama);
      }
    }
    checkEnrollment();
  }, []);

  if (activePackageName) {
    return (
      <section id="paket" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-7 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Paket Aktif
            </span>
            <h2 className="mt-3 text-2xl font-bold text-[#0B1F3A]">
              Anda Terdaftar di {activePackageName}
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Seluruh akses materi pembelajaran, bank soal, dan Try Out CBT sudah terbuka
              untuk akun Anda.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-bold text-white hover:bg-[#13325C]"
            >
              Ke Dashboard Belajar
            </Link>
            <Link
              href="/materi"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Buka Materi &amp; Rekaman
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="paket" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Investasi Belajar
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
          Pilih Jalur Persiapan Batch 1
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Ujian UKP BPPK tidak dipungut biaya (Rp0). Alokasikan anggaran pelatihan Anda
          pada persiapan yang terstruktur.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {paidPackages.map((pkg) => (
          <div
            key={pkg.slug}
            className={`flex flex-col rounded-2xl border p-7 ${
              pkg.highlight
                ? "border-[#0B1F3A] bg-[#0B1F3A] text-white shadow-lg"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xl font-bold">{pkg.nama}</h3>
              {pkg.badge && (
                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                    pkg.highlight
                      ? "bg-emerald-500 text-[#0B1F3A]"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {pkg.badge}
                </span>
              )}
            </div>
            <p
              className={`mt-2 text-sm ${
                pkg.highlight ? "text-slate-300" : "text-slate-600"
              }`}
            >
              {pkg.deskripsi}
            </p>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold">{pkg.hargaLabel}</span>
              <span
                className={`text-xs ${
                  pkg.highlight ? "text-slate-300" : "text-slate-600"
                }`}
              >
                / {pkg.durasi}
              </span>
            </div>

            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {pkg.fitur.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      pkg.highlight ? "text-emerald-400" : "text-emerald-700"
                    }`}
                    aria-hidden="true"
                  />
                  <span className={pkg.highlight ? "text-slate-200" : "text-slate-700"}>
                    {f}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href={pkg.ctaHref}
              className={`mt-7 inline-flex min-h-[48px] items-center justify-center rounded-xl py-3 text-sm font-bold transition-[transform,background-color] duration-150 active:scale-[0.98] ${
                pkg.highlight
                  ? "bg-emerald-500 text-[#0B1F3A] hover:bg-emerald-400"
                  : "bg-[#0B1F3A] text-white hover:bg-[#13325C]"
              }`}
            >
              {pkg.ctaText}
            </Link>
          </div>
        ))}
      </div>

      {/* JALUR GRATIS SEBAGAI BANNER RINGKAS */}
      <div className="mt-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Belum Siap Mendaftar?
          </p>
          <h3 className="mt-1 text-lg font-bold text-[#0B1F3A]">
            Coba Mini Try Out CBT Gratis (10 Soal Contoh UKP Tingkat B)
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Uji langsung tampilan CBT, timer 18 menit, analisis per topik, dan ranking
            anonim tanpa biaya.
          </p>
        </div>
        <Link
          href="/tryout/mini-gratis"
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition-[transform,background-color] duration-150 hover:bg-emerald-800 active:scale-[0.98]"
        >
          <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          Mulai Mini TO Gratis
        </Link>
      </div>
    </section>
  );
}
