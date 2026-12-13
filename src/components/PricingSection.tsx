"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, FileCheck2 } from "lucide-react";
import { PACKAGES } from "@/data/mockData";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { SectionHeading } from "@/components/VeritaLogo";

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
        <div className="flex flex-col justify-between gap-6 rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-7 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
              Keanggotaan Verita Akademi Aktif
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E1F3A]">
              Anda terdaftar di {activePackageName}
            </h2>
            <p className="mt-1.5 max-w-[60ch] text-sm text-[#4A5568]">
              Akses penuh ke Verita Pustaka, Bank Soal per topik, dan Try Out CBT sudah
              terbuka untuk akun Anda.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center justify-center rounded bg-[#0E1F3A] px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
            >
              Buka Dashboard
            </Link>
            <Link
              href="/materi"
              className="inline-flex min-h-[48px] items-center justify-center rounded border border-[#0E1F3A] bg-[#FAF9F6] px-6 py-3 text-sm font-semibold text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5]"
            >
              Verita Pustaka
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="paket" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
      <SectionHeading
        label="Verita Akademi · Batch 1"
        title="Pilih jalur persiapan yang sesuai kebutuhan Anda"
        description="Ujian UKP BPPK tidak dipungut biaya (Rp0). Alokasikan waktu dan anggaran pelatihan pada kurikulum terukur dan latihan soal berstandar regulasi."
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        {paidPackages.map((pkg) => (
          <div
            key={pkg.slug}
            className={`flex flex-col rounded border p-7 lg:col-span-6 ${
              pkg.highlight
                ? "border-[#0E1F3A] bg-[#0E1F3A] text-[#FAF9F6]"
                : "border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#0E1F3A]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className={`text-xs font-bold uppercase tracking-[0.14em] ${
                    pkg.highlight ? "text-[#C9A227]" : "text-[#2F5D8C]"
                  }`}
                >
                  {pkg.subBrand}
                </p>
                <h3 className="mt-1 font-serif text-xl font-bold">{pkg.nama}</h3>
              </div>
              {pkg.badge && (
                <span
                  className={`rounded px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${
                    pkg.highlight
                      ? "bg-[#C9A227] text-[#0E1F3A]"
                      : "border border-[#0E1F3A]/20 bg-[#FAF9F6] text-[#0E1F3A]"
                  }`}
                >
                  {pkg.badge}
                </span>
              )}
            </div>

            <p
              className={`mt-3 text-sm leading-relaxed ${
                pkg.highlight ? "text-[#EEF1F5]/85" : "text-[#4A5568]"
              }`}
            >
              {pkg.deskripsi}
            </p>

            <div className="mt-6 flex items-baseline gap-2 border-y border-current/15 py-4">
              <span className="verita-tabular text-3xl font-bold">{pkg.hargaLabel}</span>
              <span
                className={`text-xs ${
                  pkg.highlight ? "text-[#EEF1F5]/80" : "text-[#4A5568]"
                }`}
              >
                / {pkg.durasi}
              </span>
            </div>

            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {pkg.fitur.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      pkg.highlight ? "text-[#C9A227]" : "text-[#2F5D8C]"
                    }`}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className={pkg.highlight ? "text-[#EEF1F5]" : "text-[#0E1F3A]"}>
                    {f}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href={pkg.ctaHref}
              className={`mt-8 inline-flex min-h-[48px] items-center justify-center rounded py-3 text-sm font-bold transition-[transform,background-color] duration-150 active:scale-[0.98] ${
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
      <div className="mt-6 flex flex-col justify-between gap-5 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
            Evaluasi Awal Tanpa Biaya
          </p>
          <h3 className="mt-1 font-serif text-lg font-bold text-[#0E1F3A]">
            Mini Try Out CBT Gratis (10 Soal Contoh UKP Tingkat B)
          </h3>
          <p className="mt-1 max-w-[65ch] text-sm text-[#4A5568]">
            Uji kesiapan Anda pada sistem CAT 18 menit dengan analisis per topik dan
            ranking anonim sebelum mendaftar kelas.
          </p>
        </div>
        <Link
          href="/tryout/mini-gratis"
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded bg-[#2F5D8C] px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#0E1F3A] active:scale-[0.98]"
        >
          <FileCheck2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          Mulai Mini TO Gratis
        </Link>
      </div>
    </section>
  );
}
