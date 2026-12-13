import Link from "next/link";
import {
  Clock,
  BookOpen,
  MonitorPlay,
  ShieldCheck,
  Target,
  ArrowUpRight,
  FileText,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PricingSection } from "@/components/PricingSection";
import { LedgerPatternStrip, SectionHeading } from "@/components/VeritaLogo";
import {
  LAST_CONTENT_UPDATE,
  SYLLABUS_BATCH_1,
  VERITA_ECOSYSTEM,
} from "@/data/mockData";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A]">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* HERO NAVY VERITA + POLA GARIS BUKU BESAR */}
        <section className="verita-ledger-dark text-[#FAF9F6]">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C9A227]">
                Mengejar yang benar, setiap hari.
              </p>

              <h1 className="mt-3 font-serif text-3xl font-bold leading-[1.16] text-[#FAF9F6] sm:text-5xl">
                Berat di latihan, ringan di ujian.
              </h1>

              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#EEF1F5]/90 sm:text-lg">
                Verita Akademi menyiapkan praktisi dan staf pajak menghadapi{" "}
                <strong className="font-semibold text-[#FAF9F6]">
                  Uji Kompetensi Perpajakan (UKP) PMK Nomor 55 Tahun 2026
                </strong>{" "}
                melalui 8 sesi kelas daring, modul Verita Pustaka, dan simulasi CAT/CBT
                berstandar regulasi publik.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/tryout/mini-gratis"
                  className="inline-flex min-h-[48px] items-center justify-center rounded bg-[#C9A227] px-6 py-3 text-sm font-bold text-[#0E1F3A] transition-[transform,background-color] duration-150 hover:bg-[#FAF9F6] active:scale-[0.98]"
                >
                  Mulai Mini Try Out Gratis
                </Link>
                <Link
                  href="#paket"
                  className="inline-flex min-h-[48px] items-center justify-center rounded border border-[#EEF1F5]/35 bg-[#0E1F3A]/40 px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
                >
                  Lihat Program Batch 1
                </Link>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-[#EEF1F5]/18 pt-6 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EEF1F5]/75">
                    Format Resmi
                  </dt>
                  <dd className="verita-tabular mt-1 text-lg font-bold text-[#FAF9F6]">
                    100 Soal PG
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EEF1F5]/75">
                    Durasi CAT
                  </dt>
                  <dd className="verita-tabular mt-1 text-lg font-bold text-[#FAF9F6]">
                    180 Menit
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EEF1F5]/75">
                    Passing Grade
                  </dt>
                  <dd className="verita-tabular mt-1 text-lg font-bold text-[#FAF9F6]">
                    Skor 60
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#EEF1F5]/75">
                    Biaya Ujian BPPK
                  </dt>
                  <dd className="verita-tabular mt-1 text-lg font-bold text-[#FAF9F6]">
                    Gratis (Rp0)
                  </dd>
                </div>
              </dl>
            </div>

            {/* PRATINJAU ANTARMUKA CAT VERITA AKADEMI */}
            <div className="lg:col-span-5">
              <div className="rounded border border-[#EEF1F5]/20 bg-[#FAF9F6] p-5 text-[#0E1F3A]">
                <div className="flex items-center justify-between border-b border-[#0E1F3A]/12 pb-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                      Verita Akademi · Simulasi CAT
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#0E1F3A]">
                      UKP Tingkat B · PPh Pasal 21 (TER)
                    </p>
                  </div>
                  <span className="verita-tabular inline-flex items-center gap-1.5 rounded bg-[#0E1F3A] px-2.5 py-1 text-xs font-bold text-[#C9A227]">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                    02:58:14
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#0E1F3A] sm:text-sm">
                  Berdasarkan PP Nomor 58 Tahun 2023 tentang Tarif Efektif Rata-rata (TER)
                  PPh Pasal 21, status PTKP manakah yang termasuk Kategori B?
                </p>

                <div className="mt-3.5 space-y-2 text-xs">
                  <div className="rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] px-3 py-2 text-[#0E1F3A]">
                    <strong className="verita-tabular mr-2 text-[#2F5D8C]">A</strong>
                    TK/0, TK/1, dan K/0
                  </div>
                  <div className="rounded border-2 border-[#0E1F3A] bg-[#FAF9F6] px-3 py-2 font-semibold text-[#0E1F3A]">
                    <strong className="verita-tabular mr-2 text-[#2F5D8C]">B</strong>
                    TK/2, TK/3, K/1, dan K/2
                  </div>
                  <div className="rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] px-3 py-2 text-[#0E1F3A]">
                    <strong className="verita-tabular mr-2 text-[#2F5D8C]">C</strong>
                    K/3 saja
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#0E1F3A]/12 pt-3">
                  <div className="verita-tabular flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#2F5D8C] text-[#FAF9F6]">
                      1
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#2F5D8C] text-[#FAF9F6]">
                      2
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#C9A227] text-[#0E1F3A]">
                      3
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded border-2 border-[#0E1F3A] bg-[#FAF9F6] text-[#0E1F3A]">
                      4
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#EEF1F5] text-[#4A5568]">
                      5
                    </span>
                  </div>
                  <Link
                    href="/tryout/mini-gratis"
                    className="text-xs font-bold text-[#2F5D8C] underline underline-offset-2 hover:text-[#0E1F3A]"
                  >
                    Coba langsung
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <LedgerPatternStrip />
        </section>

        {/* ARSITEKTUR EKOSISTEM VERITA */}
        <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <SectionHeading
            label="Ekosistem Verita"
            title="Satu standar mutu untuk media, akademi, dan pustaka"
            description="Verita dibangun bertahap sebagai rujukan independen di bidang perpajakan, akuntansi, dan ekonomi. Setiap produk tunduk pada standar verifikasi sumber yang sama."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
            {VERITA_ECOSYSTEM.map((item, idx) => {
              const spanClass = idx < 2 ? "lg:col-span-6" : "lg:col-span-4";
              const isActive = item.status === "Aktif" && item.href;

              return (
                <div
                  key={item.nama}
                  className={`flex flex-col justify-between rounded border p-6 ${spanClass} ${
                    isActive
                      ? "border-[#0E1F3A]/20 bg-[#EEF1F5]"
                      : "border-[#0E1F3A]/12 bg-[#FAF9F6]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-lg font-bold text-[#0E1F3A]">
                        {item.nama}
                      </h3>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] ${
                          isActive
                            ? "bg-[#2F5D8C] text-[#FAF9F6]"
                            : "bg-[#EEF1F5] text-[#4A5568]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4A5568]">
                      {item.peran}
                    </p>
                  </div>

                  {isActive && item.href && (
                    <Link
                      href={item.href}
                      className="mt-5 inline-flex min-h-[44px] w-fit items-center gap-1 text-xs font-bold uppercase tracking-[0.1em] text-[#2F5D8C] hover:text-[#0E1F3A]"
                    >
                      Buka {item.nama}
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-5">
          <div className="verita-ledger-divider" />
        </div>

        {/* STANDAR & PENDAMPINGAN */}
        <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-7 lg:col-span-5">
              <span className="verita-gold-rule" aria-hidden="true" />
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                Prinsip Pendampingan
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold leading-snug text-[#0E1F3A]">
                Standar yang menuntut. Pendampingan yang menuntun.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">
                Uji Kompetensi Perpajakan menuntut ketelitian membaca pasal sekaligus
                kecepatan berhitung 1,8 menit per soal. Kami melatih kebiasaan analisis
                terstruktur agar peserta terbiasa menghadapi soal kasus secara tenang.
              </p>
              <Link
                href="/tryout/mini-gratis"
                className="mt-6 inline-flex min-h-[44px] items-center rounded bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
              >
                Uji Tempo di Mini TO
              </Link>
            </div>

            <div className="divide-y divide-[#0E1F3A]/12 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] px-6 lg:col-span-7">
              {[
                {
                  icon: Target,
                  title: "Presisi: Soal Disusun Mengacu Regulasi Berlaku",
                  desc: "Setiap butir soal dan modul menyertakan dasar hukum eksplisit (UU HPP, PP 58/2023, PMK 168/2023, PMK 131/2024, PMK 55/2026) serta tanggal pembaruan.",
                },
                {
                  icon: MonitorPlay,
                  title: "Pendampingan: 8 Sesi Live di Luar Jam Kerja",
                  desc: "Dirancang bagi staf pajak dan akuntan swasta. Seluruh rekaman kelas dan modul Verita Pustaka tetap dapat diakses ulang sesuai masa keanggotaan.",
                },
                {
                  icon: ShieldCheck,
                  title: "Keterbukaan: Ranking Anonim & Koreksi Terbuka",
                  desc: "Ranking angkatan ditampilkan secara anonim. Pembahasan dibuka setelah periode Try Out ditutup agar evaluasi berjalan adil bagi seluruh peserta.",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 py-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#2F5D8C]">
                    <item.icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#0E1F3A]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A5568]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SILABUS 8 SESI VERITA AKADEMI */}
        <section id="akademi" className="border-y border-[#0E1F3A]/12 bg-[#EEF1F5] py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeading
                label="Kurikulum Verita Akademi · UKP Tingkat B"
                title="8 sesi kelas daring dan 2x Full Try Out CBT"
              />
              <div className="text-xs font-medium text-[#4A5568]">
                <p className="inline-flex items-center gap-1.5 font-semibold text-[#0E1F3A]">
                  <Clock className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                  4 Minggu · 2 Sesi/Minggu · 2 Jam/Sesi
                </p>
                <p className="mt-1">Diperbarui: {LAST_CONTENT_UPDATE}</p>
              </div>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {SYLLABUS_BATCH_1.map((s) => (
                <article
                  key={s.sesi}
                  className="flex gap-4 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5"
                >
                  <div className="verita-tabular flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#0E1F3A] text-sm font-bold text-[#FAF9F6]">
                    {String(s.sesi).padStart(2, "0")}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-base font-bold text-[#0E1F3A]">
                        {s.judul}
                      </h3>
                      <span className="rounded bg-[#EEF1F5] px-2 py-0.5 text-[11px] font-bold text-[#2F5D8C]">
                        Tingkat {s.tingkat}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A5568]">
                      {s.subMateri}
                    </p>
                    <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#2F5D8C]">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                      Sumber: {s.sumberUtama}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PAKET VERITA AKADEMI */}
        <PricingSection />

        {/* JANJI VERITA */}
        <section className="border-t border-[#0E1F3A]/12 bg-[#EEF1F5] py-14">
          <div className="mx-auto max-w-6xl px-5">
            <SectionHeading
              label="Janji Verita"
              title="Menjaga ketelitian dan kerendahan hati ilmiah"
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                  01 · Sumber Terbuka
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1F3A]">
                  Setiap materi mencantumkan rujukan regulasi publik (UU, PP, PMK, PER)
                  dan literatur akademis.
                </p>
              </div>
              <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                  02 · Tanggal Pembaruan
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1F3A]">
                  Setiap modul memuat tanggal pembaruan terakhir agar peserta tahu posisi
                  berlakunya ketentuan.
                </p>
              </div>
              <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                  03 · Koreksi Terbuka
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1F3A]">
                  Kekeliruan yang ditemukan dicatat dan diperbaiki secara terbuka di{" "}
                  <Link
                    href="/koreksi"
                    className="font-semibold text-[#2F5D8C] underline underline-offset-2"
                  >
                    Halaman Koreksi
                  </Link>
                  .
                </p>
              </div>
              <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                  04 · Independensi
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1F3A]">
                  Tidak pernah mengklaim akses, bocoran, atau informasi internal DJP
                  maupun Kementerian Keuangan.
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs text-[#4A5568]">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                Pembaruan terakhir: {LAST_CONTENT_UPDATE}
              </span>
              <Link
                href="/koreksi"
                className="font-semibold text-[#2F5D8C] underline underline-offset-2 hover:text-[#0E1F3A]"
              >
                Laporkan koreksi materi
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
