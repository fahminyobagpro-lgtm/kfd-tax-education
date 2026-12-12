import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  MonitorPlay,
  ShieldCheck,
  Target,
  BookOpen,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PACKAGES, SYLLABUS_BATCH_1 } from "@/data/mockData";

export default function HomePage() {
  const paidPackages = PACKAGES.filter((p) => p.harga > 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* HERO SPLIT 2 KOLOM: KIRI COPY + KANAN PRATINJAU NYATA CBT */}
        <section className="bg-[#0B1F3A] text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.14]">
                Persiapan Terarah untuk Lulus Uji Kompetensi Perpajakan (UKP) BPPK
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Disusun mengikuti skema resmi <strong className="text-white">PMK Nomor 55 Tahun 2026</strong>:
                8 sesi kelas live di luar jam kerja dan simulasi CAT/CBT 100 soal pilihan
                ganda berdurasi 180 menit dengan target skor minimal 60.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/tryout/mini-gratis"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-[#0B1F3A] transition-[transform,background-color] duration-150 hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Mulai Mini Try Out Gratis
                </Link>
                <Link
                  href="#paket"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-white/10 active:scale-[0.98]"
                >
                  Lihat Paket Batch 1
                </Link>
              </div>

              {/* FAKTA RESMI FORMAT UKP BPPK (Bukan angka buatan) */}
              <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-slate-300">Format Ujian BPPK</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-emerald-400">
                    100 Soal PG
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-300">Durasi Resmi</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-emerald-400">
                    180 Menit
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-300">Batas Lulus SKK</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-emerald-400">
                    Skor 60
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-300">Biaya Ujian BPPK</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-emerald-400">
                    Gratis (Rp0)
                  </dd>
                </div>
              </dl>
            </div>

            {/* PRATINJAU ANTARMUKA CBT NYATA */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white p-5 text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                      Pratinjau Simulasi CBT
                    </p>
                    <p className="text-xs font-bold text-[#0B1F3A]">
                      UKP Tingkat B · PPh Pasal 21 (TER)
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-2.5 py-1 font-mono text-xs font-bold text-emerald-400">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    02:58:14
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-slate-800 sm:text-sm">
                  Berdasarkan PP Nomor 58 Tahun 2023 tentang Tarif Efektif Rata-rata (TER)
                  PPh Pasal 21, status PTKP manakah yang termasuk Kategori B?
                </p>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="rounded-lg border border-slate-200 px-3 py-2 text-slate-700">
                    <strong className="mr-2 font-mono">A</strong> TK/0, TK/1, dan K/0
                  </div>
                  <div className="rounded-lg border-2 border-[#0B1F3A] bg-slate-50 px-3 py-2 font-semibold text-[#0B1F3A]">
                    <strong className="mr-2 font-mono">B</strong> TK/2, TK/3, K/1, dan K/2
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3 py-2 text-slate-700">
                    <strong className="mr-2 font-mono">C</strong> K/3 saja
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-emerald-700 text-white">
                      1
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-emerald-700 text-white">
                      2
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-amber-400 text-amber-950">
                      3
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded border border-[#0B1F3A] bg-slate-100 text-[#0B1F3A]">
                      4
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-slate-100 text-slate-600">
                      5
                    </span>
                  </div>
                  <Link
                    href="/tryout/mini-gratis"
                    className="text-xs font-bold text-emerald-700 underline-offset-2 hover:underline"
                  >
                    Coba langsung
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* KOMPOSISI ASIMETRIS: FITUR UTAMA + 3 PILAR */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 lg:col-span-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1F3A] text-emerald-400">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#0B1F3A]">
                Simulasi CAT/CBT yang Meniru Ujian Asli
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Banyak peserta paham teori tetapi kehabisan waktu saat menghadapi 100 soal
                hitungan dan pasal dalam 180 menit. Sistem Try Out kami melatih tempo
                1,8 menit per soal lengkap dengan penyimpanan otomatis, tanda ragu-ragu,
                serta peta topik yang masih lemah.
              </p>
              <Link
                href="/tryout/mini-gratis"
                className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white transition-[transform,background-color] duration-150 hover:bg-emerald-800 active:scale-[0.98]"
              >
                Tes Tempo Anda di Mini TO
              </Link>
            </div>

            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6 lg:col-span-7">
              {[
                {
                  icon: MonitorPlay,
                  title: "8 Sesi Kelas Live di Luar Jam Kantor",
                  desc: "Jadwal malam hari atau akhir pekan via Zoom agar cocok untuk staf pajak swasta. Seluruh rekaman dan modul PDF dapat diakses ulang kapan saja.",
                },
                {
                  icon: BookOpen,
                  title: "Materi Mengikuti Regulasi Aktif",
                  desc: "Mencakup UU HPP, skema PPh Pasal 21 TER (PP 58/2023 dan PMK 168/2023), DPP Nilai Lain PPN, hingga alur Coretax. Setiap pembahasan menyertakan dasar hukum.",
                },
                {
                  icon: ShieldCheck,
                  title: "Ranking Anonim dan Pembahasan Terjaga",
                  desc: "Posisi Anda ditampilkan dengan kode anonim demi privasi. Pembahasan dibuka setelah periode Try Out selesai agar evaluasi tetap adil bagi seluruh peserta.",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 py-6 first:pt-6 last:pb-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0B1F3A]">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0B1F3A]">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SILABUS 8 SESI */}
        <section id="silabus" className="border-y border-slate-200 bg-white py-14 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Kurikulum Batch 1 · UKP Tingkat B
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
                  8 Sesi Live dan 2x Full Try Out CBT
                </h2>
              </div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                <Clock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                4 Minggu · 2 Sesi/Minggu · 2 Jam/Sesi
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {SYLLABUS_BATCH_1.map((s) => (
                <div
                  key={s.sesi}
                  className="flex gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] font-mono text-sm font-bold text-white">
                    {String(s.sesi).padStart(2, "0")}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-[#0B1F3A] sm:text-base">
                        {s.judul}
                      </h3>
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                        Tingkat {s.tingkat}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {s.subMateri}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PAKET & HARGA: 2 PAKET BERBAYAR UTAMA + BANNER MINI TO GRATIS */}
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
                  <span className="font-mono text-3xl font-extrabold">
                    {pkg.hargaLabel}
                  </span>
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
      </main>

      <Footer />
    </div>
  );
}
