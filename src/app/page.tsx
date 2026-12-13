import Link from "next/link";
import Image from "next/image";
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
import { HorizontalCardRail } from "@/components/HorizontalCardRail";
import { TaxCalculationLedger } from "@/components/TaxCalculationLedger";
import { RevealSection } from "@/components/RevealSection";
import {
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
                melalui kelas daring Verita Akademi, modul Verita Pustaka, dan simulasi
                CAT/CBT berstandar regulasi publik.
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

        {/* RAIL 1 (KIRI-KANAN ALA DDTC): EKOSISTEM VERITA INDONESIA */}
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
                    <div className="verita-photo-frame aspect-[16/10] w-full bg-[#EEF1F5]">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        placeholder="blur"
                        sizes="(max-width: 640px) 78vw, 340px"
                        className={`verita-photo object-cover ${item.imagePosition} transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                            {item.tag}
                          </span>
                          {isActive ? (
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 text-[#0E1F3A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          ) : (
                            <span className="rounded bg-[#EEF1F5] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#4A5568]">
                              Segera Hadir
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 font-serif text-xl font-bold text-[#0E1F3A]">
                          {item.nama}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4A5568]">
                          {item.peran}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#0E1F3A]/10 pt-3">
                        <span className="text-xs font-semibold text-[#2F5D8C]">
                          {isActive ? "Buka layanan" : "Dalam pengembangan"}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                            isActive
                              ? "bg-[#2F5D8C] text-[#FAF9F6]"
                              : "bg-[#EEF1F5] text-[#4A5568]"
                          }`}
                        >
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
                      className="group flex w-[76vw] max-w-[330px] shrink-0 snap-start flex-col overflow-hidden rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#2F5D8C]"
                    >
                      {cardInner}
                    </Link>
                  );
                }

                return (
                  <article
                    key={item.nama}
                    className="group flex w-[76vw] max-w-[330px] shrink-0 snap-start flex-col overflow-hidden rounded border border-[#0E1F3A]/12 bg-[#FAF9F6] transition-transform duration-200 ease-out hover:-translate-y-0.5"
                  >
                    {cardInner}
                  </article>
                );
              })}
            </HorizontalCardRail>
          </RevealSection>
        </section>

        <div className="mx-auto max-w-6xl px-5">
          <div className="verita-ledger-divider" />
        </div>

        {/* STANDAR & PENDAMPINGAN (DENGAN FOTO EDITORIAL DISKUSI) */}
        <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <RevealSection>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="overflow-hidden rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] lg:col-span-5">
                <div className="verita-photo-frame aspect-[16/10] w-full bg-[#EEF1F5]">
                  <Image
                    src={VERITA_PHOTOS.diskusi}
                    alt="Kelompok praktisi berdiskusi menelaah dokumen cetak dan studi kasus perpajakan di ruang rapat Verita Indonesia"
                    fill
                    placeholder="blur"
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="verita-photo object-cover object-[50%_20%]"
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
                    className="mt-5 inline-flex min-h-[44px] items-center rounded bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
                  >
                    Uji Tempo di Mini TO
                  </Link>
                </div>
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
          </RevealSection>
        </section>

        <div className="mx-auto max-w-6xl px-5">
          <div className="verita-ledger-divider" />
        </div>

        {/* ELEMEN AKUNTANSI & PERPAJAKAN (TABEL TABULAR-NUMS INTERAKTIF) */}
        <RevealSection>
          <TaxCalculationLedger />
        </RevealSection>

        {/* RAIL 2 (KIRI-KANAN): KURIKULUM 8 SESI VERITA AKADEMI */}
        <section id="akademi" className="border-y border-[#0E1F3A]/12 bg-[#EEF1F5] py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <RevealSection>
              <HorizontalCardRail
                ariaLabel="Kurikulum 8 Sesi Verita Akademi UKP Tingkat B"
                itemCount={SYLLABUS_BATCH_1.length}
                headerSlot={
                  <SectionHeading
                    label="Kurikulum Verita Akademi · UKP Tingkat B"
                    title="8 sesi kelas daring dan 2x Full Try Out CBT"
                    description={`4 Minggu · 2 Sesi/Minggu · 2 Jam/Sesi. Diperbarui ${LAST_CONTENT_UPDATE}. Geser kartu untuk melihat cakupan dan rujukan pasal tiap sesi.`}
                  />
                }
              >
                {SYLLABUS_BATCH_1.map((s) => (
                  <article
                    key={s.sesi}
                    className="flex w-[76vw] max-w-[330px] shrink-0 snap-start flex-col justify-between rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#2F5D8C]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="verita-tabular inline-flex h-9 w-9 items-center justify-center rounded bg-[#0E1F3A] text-xs font-bold text-[#FAF9F6]">
                          {String(s.sesi).padStart(2, "0")}
                        </span>
                        <span className="rounded bg-[#EEF1F5] px-2.5 py-1 text-[11px] font-bold text-[#2F5D8C]">
                          Tingkat {s.tingkat}
                        </span>
                      </div>
                      <h3 className="mt-4 font-serif text-lg font-bold leading-snug text-[#0E1F3A]">
                        {s.judul}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#4A5568]">
                        {s.subMateri}
                      </p>
                    </div>
                    <p className="mt-5 flex items-start gap-1.5 border-t border-[#0E1F3A]/10 pt-3 text-[11px] font-semibold text-[#2F5D8C]">
                      <BookOpen
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span>{s.sumberUtama}</span>
                    </p>
                  </article>
                ))}
              </HorizontalCardRail>
            </RevealSection>
          </div>
        </section>

        {/* PAKET VERITA AKADEMI */}
        <PricingSection />

        {/* JANJI VERITA */}
        <section className="border-t border-[#0E1F3A]/12 bg-[#EEF1F5] py-14">
          <div className="mx-auto max-w-6xl px-5">
            <SectionHeading
              label="Janji Verita Indonesia"
              title="Menjaga ketelitian dan kerendahan hati ilmiah"
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5">
                <p className="verita-tabular text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                  01 · Sumber Terbuka
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1F3A]">
                  Setiap materi mencantumkan rujukan regulasi publik (UU, PP, PMK, PER)
                  dan literatur akademis.
                </p>
              </div>
              <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5">
                <p className="verita-tabular text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                  02 · Tanggal Pembaruan
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1F3A]">
                  Setiap modul memuat tanggal pembaruan terakhir agar peserta tahu posisi
                  berlakunya ketentuan.
                </p>
              </div>
              <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5">
                <p className="verita-tabular text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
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
                <p className="verita-tabular text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                  04 · Independensi
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1F3A]">
                  Tidak pernah mengklaim akses, bocoran, atau informasi internal DJP
                  maupun Kementerian Keuangan.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5568]">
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
