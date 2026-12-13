import Link from "next/link";
import Image from "next/image";
import { Clock, ArrowUpRight, FileText } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PricingSection } from "@/components/PricingSection";
import {
  LedgerPatternStrip,
  SectionHeading,
  VeritaQualityStamp,
} from "@/components/VeritaLogo";
import { HorizontalCardRail } from "@/components/HorizontalCardRail";
import { TaxCalculationLedger } from "@/components/TaxCalculationLedger";
import { SyllabusAccordion } from "@/components/SyllabusAccordion";
import { RevealSection } from "@/components/RevealSection";
import {
  CORRECTION_LOG,
  LAST_CONTENT_UPDATE,
  SYLLABUS_BATCH_1,
  VERITA_ECOSYSTEM,
  VERITA_PHOTOS,
} from "@/data/mockData";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A] overflow-x-clip">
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
                <strong className="font-semibold text-[#FAF9F6]">Verita Indonesia</strong>{" "}
                menyiapkan praktisi dan staf pajak menghadapi{" "}
                <strong className="font-semibold text-[#FAF9F6]">
                  Uji Kompetensi Perpajakan (UKP) PMK Nomor 55 Tahun 2026
                </strong>{" "}
                melalui simulasi CAT/CBT, modul Verita Pustaka, dan kelas daring Verita
                Akademi.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/tryout/mini-gratis"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] bg-[#C9A227] px-6 py-3 text-sm font-bold text-[#0E1F3A] transition-[transform,background-color] duration-150 hover:bg-[#FAF9F6] active:scale-[0.98]"
                >
                  Mulai Mini Try Out Gratis
                </Link>
                <Link
                  href="#paket"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] border border-[#EEF1F5]/35 bg-[#0E1F3A]/40 px-6 py-3 text-sm font-semibold text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
                >
                  Lihat Tiga Jalur Program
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
              <div className="border border-[#EEF1F5]/20 bg-[#FAF9F6] p-5 text-[#0E1F3A]">
                <div className="flex items-center justify-between border-b border-[#0E1F3A]/15 pb-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                      Verita Akademi · Simulasi CAT
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#0E1F3A]">
                      UKP Tingkat B · PPh Pasal 21 (TER)
                    </p>
                  </div>
                  <span className="verita-tabular inline-flex items-center gap-1.5 bg-[#0E1F3A] px-2.5 py-1 text-xs font-bold text-[#C9A227]">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                    02:58:14
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#0E1F3A] sm:text-sm">
                  Berdasarkan PP Nomor 58 Tahun 2023 tentang Tarif Efektif Rata-rata (TER)
                  PPh Pasal 21, status PTKP manakah yang termasuk Kategori B?
                </p>

                <div className="mt-3.5 space-y-2 text-xs">
                  <div className="border border-[#0E1F3A]/15 bg-[#EEF1F5] px-3 py-2 text-[#0E1F3A]">
                    <strong className="verita-tabular mr-2 text-[#2F5D8C]">A</strong>
                    TK/0, TK/1, dan K/0
                  </div>
                  <div className="border-2 border-[#0E1F3A] bg-[#FAF9F6] px-3 py-2 font-semibold text-[#0E1F3A]">
                    <strong className="verita-tabular mr-2 text-[#2F5D8C]">B</strong>
                    TK/2, TK/3, K/1, dan K/2
                  </div>
                  <div className="border border-[#0E1F3A]/15 bg-[#EEF1F5] px-3 py-2 text-[#0E1F3A]">
                    <strong className="verita-tabular mr-2 text-[#2F5D8C]">C</strong>
                    K/3 saja
                  </div>
                </div>

                <div className="mt-4 border-t border-[#0E1F3A]/12 pt-3">
                  <VeritaQualityStamp
                    dasar="PP 58/2023 · PMK 168/2023"
                    pembaruan={LAST_CONTENT_UPDATE}
                    className="w-full"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between pt-2">
                  <div className="verita-tabular flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="flex h-6 w-6 items-center justify-center bg-[#2F5D8C] text-[#FAF9F6]">
                      1
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center bg-[#2F5D8C] text-[#FAF9F6]">
                      2
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center bg-[#C9A227] text-[#0E1F3A]">
                      3
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center border-2 border-[#0E1F3A] bg-[#FAF9F6] text-[#0E1F3A]">
                      4
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center bg-[#EEF1F5] text-[#4A5568]">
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

        {/* EKOSISTEM VERITA INDONESIA (HORIZONTAL RAIL DENGAN DUOTONE NAVY) */}
        <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <RevealSection>
            <HorizontalCardRail
              ariaLabel="Ekosistem Layanan Verita Indonesia"
              itemCount={VERITA_ECOSYSTEM.length}
              headerSlot={
                <SectionHeading
                  label="Ekosistem Verita Indonesia"
                  title="Satu standar mutu untuk media, akademi, dan pustaka"
                  description="Geser kiri atau kanan untuk menelusuri seluruh pilar Verita Indonesia. Setiap layanan tunduk pada disiplin sumber regulasi publik yang sama."
                />
              }
            >
              {VERITA_ECOSYSTEM.map((item) => {
                const isActive = item.status === "Aktif" && item.href;
                const cardInner = (
                  <>
                    <div className="verita-duotone-frame aspect-[16/10] w-full">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        placeholder="blur"
                        sizes="(max-width: 640px) 78vw, 340px"
                        className={`verita-duotone-img object-cover ${item.imagePosition} transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                            {item.tag}
                          </span>
                          {isActive && (
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 text-[#0E1F3A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <h3 className="mt-2 font-serif text-xl font-bold text-[#0E1F3A]">
                          {item.nama}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4A5568]">
                          {item.peran}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#0E1F3A]/15 pt-3 text-xs">
                        <span className="font-semibold text-[#2F5D8C]">
                          {isActive ? "Buka layanan" : "Dalam pengembangan"}
                        </span>
                        <span className="font-bold uppercase tracking-[0.1em] text-[#4A5568]">
                          {item.status}
                        </span>
                      </div>
                    </div>
                  </>
                );

                if (isActive && item.href) {
                  return (
                    <Link
                      key={item.nama}
                      href={item.href}
                      className="group flex w-[76vw] max-w-[330px] shrink-0 snap-start flex-col overflow-hidden rounded-[2px] border border-[#0E1F3A]/20 bg-[#FAF9F6] transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#2F5D8C]"
                    >
                      {cardInner}
                    </Link>
                  );
                }

                return (
                  <article
                    key={item.nama}
                    className="group flex w-[76vw] max-w-[330px] shrink-0 snap-start flex-col overflow-hidden rounded-[2px] border border-[#0E1F3A]/15 bg-[#FAF9F6] transition-transform duration-200 ease-out hover:-translate-y-0.5"
                  >
                    {cardInner}
                  </article>
                );
              })}
            </HorizontalCardRail>
          </RevealSection>
        </section>

        {/* STANDAR & PENDAMPINGAN (EDITORIAL HAIRLINE LEDGER + FOTO DUOTONE INDONESIA) */}
        <section className="border-t border-[#0E1F3A]/15 bg-[#EEF1F5]/50 py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <RevealSection>
              <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                <div className="border border-[#0E1F3A]/20 bg-[#FAF9F6] lg:col-span-5">
                  <div className="verita-duotone-frame aspect-[16/10] w-full">
                    <Image
                      src={VERITA_PHOTOS.pendampingan}
                      alt="Sesi pendampingan dan diskusi tim Indonesia membahas studi kasus perpajakan"
                      fill
                      placeholder="blur"
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="verita-duotone-img object-cover object-[50%_25%]"
                    />
                  </div>
                  <div className="p-6">
                    <span className="verita-gold-rule" aria-hidden="true" />
                    <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                      Prinsip Pendampingan
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-bold leading-snug text-[#0E1F3A]">
                      Standar yang menuntut. Pendampingan yang menuntun.
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">
                      Uji Kompetensi Perpajakan menuntut ketelitian membaca pasal sekaligus
                      tempo 1,8 menit per soal. Kami melatih kebiasaan analisis terstruktur
                      bersama pengajar dan sesama praktisi.
                    </p>
                    <Link
                      href="/tryout/mini-gratis"
                      className="mt-5 inline-flex min-h-[44px] items-center rounded-[2px] bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
                    >
                      Uji Tempo di Mini TO
                    </Link>
                  </div>
                </div>

                <div className="divide-y divide-[#0E1F3A]/15 border-y border-[#0E1F3A]/20 lg:col-span-7">
                  {[
                    {
                      kode: "01",
                      label: "Presisi",
                      title: "Soal Disusun Mengacu Regulasi Berlaku",
                      desc: "Setiap butir soal dan modul menyertakan dasar hukum eksplisit (UU HPP, PP 58/2023, PMK 168/2023, PMK 131/2024, PMK 55/2026) serta stempel tanggal pembaruan.",
                    },
                    {
                      kode: "02",
                      label: "Pendampingan",
                      title: "8 Sesi Live Teaching di Luar Jam Kerja",
                      desc: "Dirancang bagi staf pajak dan akuntan swasta pada Kelas Pacioli. Seluruh rekaman kelas dan modul Verita Pustaka tetap dapat diakses ulang sesuai masa keanggotaan.",
                    },
                    {
                      kode: "03",
                      label: "Keterbukaan",
                      title: "Ranking Anonim & Log Koreksi Terbuka",
                      desc: "Ranking angkatan ditampilkan secara anonim. Pembahasan dibuka setelah periode Try Out ditutup agar evaluasi berjalan adil bagi seluruh peserta.",
                    },
                  ].map((item) => (
                    <div key={item.kode} className="grid gap-3 py-6 sm:grid-cols-12">
                      <div className="sm:col-span-3">
                        <span className="verita-tabular text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                          {item.kode} · {item.label}
                        </span>
                      </div>
                      <div className="sm:col-span-9">
                        <h3 className="font-serif text-lg font-bold text-[#0E1F3A]">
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
            </RevealSection>
          </div>
        </section>

        {/* ELEMEN AKUNTANSI & PERPAJAKAN (TABEL TABULAR-NUMS + STEMPEL MUTU) */}
        <RevealSection>
          <TaxCalculationLedger />
        </RevealSection>

        {/* KURIKULUM 8 SESI: DAFTAR VERTIKAL SILABUS / ACCORDION JURNAL */}
        <section id="akademi" className="border-y border-[#0E1F3A]/15 bg-[#EEF1F5] py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <RevealSection>
              <SectionHeading
                label="Silabus Verita Akademi · UKP Tingkat B"
                title="Kurikulum 8 sesi terstruktur dan 2x Full Try Out CBT"
                description="4 Minggu · 2 Sesi/Minggu · 2 Jam/Sesi. Klik tiap sesi untuk memeriksa cakupan materi dan rujukan pasal regulasi."
              />
              <div className="mt-8">
                <SyllabusAccordion sessions={SYLLABUS_BATCH_1} />
              </div>
            </RevealSection>
          </div>
        </section>

        {/* 3 TINGKAT PAKET BERBASIS TOKOH */}
        <PricingSection />

        {/* STRIP LOG KOREKSI TERBUKA NYATA DI BERANDA */}
        <section className="border-t border-[#0E1F3A]/20 bg-[#EEF1F5] py-12">
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0E1F3A]/15 pb-4">
              <div>
                <span className="verita-gold-rule" aria-hidden="true" />
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                  Janji Verita · Keterbukaan Ilmiah
                </p>
                <h2 className="mt-1 font-serif text-xl font-bold text-[#0E1F3A] sm:text-2xl">
                  Catatan Koreksi &amp; Pembaruan Terakhir
                </h2>
              </div>
              <Link
                href="/koreksi"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#2F5D8C] underline underline-offset-4 hover:text-[#0E1F3A]"
              >
                <FileText className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Lihat Log Lengkap &amp; Laporkan Koreksi
              </Link>
            </div>

            <div className="divide-y divide-[#0E1F3A]/15">
              {CORRECTION_LOG.slice(0, 2).map((entry) => (
                <div
                  key={`${entry.tanggal}-${entry.bagian}`}
                  className="grid gap-2 py-4 text-sm sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="verita-tabular text-xs font-bold uppercase tracking-[0.08em] text-[#2F5D8C] sm:col-span-2">
                    {entry.tanggal}
                  </span>
                  <div className="sm:col-span-7">
                    <p className="font-semibold text-[#0E1F3A]">{entry.bagian}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#4A5568]">
                      {entry.ringkasan}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#2F5D8C] sm:col-span-3 sm:text-right">
                    {entry.rujukan}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
