"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import { PACKAGES } from "@/data/mockData";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { SectionHeading, VeritaVCheck } from "@/components/VeritaLogo";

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
      <section id="paket" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
        <div className="flex flex-col justify-between gap-6 border border-[#0E1F3A]/20 border-l-4 border-l-[#C9A227] bg-[#EEF1F5] p-7 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
              Keanggotaan Verita Akademi Aktif
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E1F3A]">
              Anda terdaftar di {activePackageName}
            </h2>
            <p className="mt-1.5 max-w-[60ch] text-sm text-[#4A5568]">
              Akses sesuai tingkat keanggotaan Anda sudah aktif. Kelola jadwal, latihan,
              dan modul dari Dashboard Peserta.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] bg-[#0E1F3A] px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
            >
              Buka Dashboard
            </Link>
            <Link
              href="/materi"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] border border-[#0E1F3A] bg-[#FAF9F6] px-6 py-3 text-sm font-semibold text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5]"
            >
              Modul Bacaan
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="paket" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
      <SectionHeading
        label="Verita Akademi · Program UKP Tingkat B"
        title="Tiga jalur persiapan bertingkat sesuai kebutuhan Anda"
        description="Ujian UKP BPPK tidak dipungut biaya (Rp0). Pilih ruang latihan, belajar mandiri bersama Kelas Smith, atau pendampingan penuh bersama Kelas Pacioli."
      />

      {/* Hairline Ledger Grid — tajam, tanpa kotak SaaS membulat & tanpa badge kapsul */}
      <div className="mt-10 grid border border-[#0E1F3A]/20 divide-y divide-[#0E1F3A]/20 lg:grid-cols-3 lg:divide-y-0 lg:divide-x">
        {paidPackages.map((pkg) => (
          <div
            key={pkg.slug}
            className={`flex flex-col p-7 ${
              pkg.highlight
                ? "verita-ledger-dark text-[#FAF9F6]"
                : "bg-[#FAF9F6] text-[#0E1F3A]"
            }`}
          >
            <div>
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.14em] ${
                  pkg.highlight ? "text-[#C9A227]" : "text-[#2F5D8C]"
                }`}
              >
                {pkg.subBrand}
                {pkg.badge ? (
                  <span className="whitespace-nowrap"> · {pkg.badge}</span>
                ) : null}
              </p>
              <h3 className="mt-2 font-serif text-xl font-bold leading-snug">
                {pkg.nama}
              </h3>
            </div>

            <p
              className={`mt-3 text-sm leading-relaxed ${
                pkg.highlight ? "text-[#EEF1F5]/85" : "text-[#4A5568]"
              }`}
            >
              {pkg.deskripsi}
            </p>

            {/* Pemisah Ledger + Penanda Emas Pendek pada Harga */}
            <div className="relative mt-6 border-y border-current/20 py-4">
              <span
                aria-hidden="true"
                className="absolute left-0 top-[-1px] h-[2px] w-10 bg-[#C9A227]"
              />
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="verita-tabular text-3xl font-bold">
                  {pkg.hargaLabel}
                </span>
                <span
                  className={`text-xs ${
                    pkg.highlight ? "text-[#EEF1F5]/80" : "text-[#4A5568]"
                  }`}
                >
                  / {pkg.durasi}
                </span>
              </div>
              <p
                className={`mt-1 text-[11px] ${
                  pkg.highlight ? "text-[#EEF1F5]/70" : "text-[#4A5568]"
                }`}
              >
                Tarif sementara (dapat disesuaikan sebelum peluncuran resmi)
              </p>
            </div>

            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {pkg.fitur.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <VeritaVCheck
                    tone={pkg.highlight ? "gold" : "steel"}
                    className="mt-0.5 h-4 w-4"
                  />
                  <span className={pkg.highlight ? "text-[#EEF1F5]" : "text-[#0E1F3A]"}>
                    {f}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href={pkg.ctaHref}
              className={`mt-8 inline-flex min-h-[48px] items-center justify-center rounded-[2px] py-3 text-sm font-bold transition-[transform,background-color] duration-150 active:scale-[0.98] ${
                pkg.highlight
                  ? "bg-[#C9A227] text-[#0E1F3A] hover:bg-[#FAF9F6]"
                  : "bg-[#0E1F3A] text-[#FAF9F6] hover:bg-[#2F5D8C]"
              }`}
            >
              {pkg.ctaText}
            </Link>
          </div>
        ))}
      </div>

      {/* JALUR UJI COBA GRATIS */}
      <div className="mt-6 flex flex-col justify-between gap-5 border border-[#0E1F3A]/20 bg-[#EEF1F5] p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
            Evaluasi Awal Tanpa Biaya
          </p>
          <h3 className="mt-1 font-serif text-lg font-bold text-[#0E1F3A]">
            Mini Try Out CBT Gratis (10 Soal Contoh UKP Tingkat B)
          </h3>
          <p className="mt-1 max-w-[65ch] text-sm text-[#4A5568]">
            Uji kesiapan Anda pada sistem CAT 18 menit dengan analisis per topik dan
            ranking anonim sebelum memilih kelas.
          </p>
        </div>
        <Link
          href="/tryout/mini-gratis"
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-[2px] bg-[#2F5D8C] px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#0E1F3A] active:scale-[0.98]"
        >
          <FileCheck2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          Mulai Mini TO Gratis
        </Link>
      </div>
    </section>
  );
}
