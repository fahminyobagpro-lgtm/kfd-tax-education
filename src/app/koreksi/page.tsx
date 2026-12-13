import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Mail, BookOpen, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SectionHeading } from "@/components/VeritaLogo";
import { LAST_CONTENT_UPDATE, VERITA_PHOTOS } from "@/data/mockData";

const CORRECTION_LOG = [
  {
    tanggal: "13 Desember 2026",
    bagian: "Silabus & Bank Soal UKP Tingkat B",
    ringkasan:
      "Penyelarasan seluruh cakupan ujian dengan PMK Nomor 55 Tahun 2026 (100 soal pilihan ganda, 180 menit, passing grade 60, tanpa materi Kode Etik Profesi di ujian BPPK).",
    rujukan: "PMK Nomor 55 Tahun 2026",
  },
  {
    tanggal: "13 Desember 2026",
    bagian: "Soal PPN & PPh Pasal 21",
    ringkasan:
      "Pencantuman dasar hukum PMK Nomor 131 Tahun 2024 untuk penghitungan DPP Nilai Lain 11/12 PPN serta PP Nomor 58 Tahun 2023 dan PMK Nomor 168 Tahun 2023 untuk TER PPh Pasal 21.",
    rujukan: "PMK 131/2024 · PP 58/2023 · PMK 168/2023",
  },
];

export default function KoreksiPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A]">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-4xl px-5 py-10 flex-1 w-full">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2F5D8C] hover:text-[#0E1F3A]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          Kembali ke Beranda
        </Link>

        <div className="mt-4 grid gap-6 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-5 lg:grid-cols-12 lg:items-center lg:p-6">
          <div className="lg:col-span-7">
            <SectionHeading
              as="h1"
              label="Janji Verita Indonesia · Keterbukaan"
              title="Halaman Koreksi Terbuka"
              description="Kebenaran adalah cita-cita yang dikejar setiap hari. Apabila Anda menemukan kekeliruan pasal, perubahan peraturan terbaru, atau kesalahan hitung pada modul dan soal Verita Indonesia, silakan laporkan agar segera kami perbaiki secara terbuka."
            />
          </div>
          <div className="verita-photo-frame aspect-[16/10] w-full rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] lg:col-span-5">
            <Image
              src={VERITA_PHOTOS.riset}
              alt="Peneliti Verita Indonesia menelaah grafik analisis data, buku referensi, dan catatan regulasi perpajakan"
              fill
              priority
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="verita-photo object-cover object-[50%_18%]"
            />
          </div>
        </div>

        {/* CARA MELAPORKAN KOREKSI */}
        <section className="mt-8 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-6">
          <h2 className="font-serif text-lg font-bold text-[#0E1F3A]">
            Cara Mengirim Laporan Koreksi
          </h2>
          <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#4A5568]">
            Kirimkan email ke{" "}
            <a
              href="mailto:halo@verita.id?subject=Laporan%20Koreksi%20Materi%20Verita"
              className="font-semibold text-[#2F5D8C] underline underline-offset-2"
            >
              halo@verita.id
            </a>{" "}
            dengan menyertakan: (1) judul modul atau kode soal, (2) bagian yang keliru,
            dan (3) rujukan regulasi publik atau literatur terbaru.
          </p>
          <a
            href="mailto:halo@verita.id?subject=Laporan%20Koreksi%20Materi%20Verita"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
          >
            <Mail className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            Kirim Koreksi ke halo@verita.id
          </a>
        </section>

        {/* CATATAN PEMBARUAN & KOREKSI */}
        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3A]">
              Catatan Pembaruan &amp; Koreksi Materi
            </h2>
            <span className="text-xs font-medium text-[#4A5568]">
              Terakhir diperbarui: {LAST_CONTENT_UPDATE}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {CORRECTION_LOG.map((entry, idx) => (
              <article
                key={idx}
                className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E1F3A]/10 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F5D8C]">
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                    {entry.bagian}
                  </span>
                  <span className="verita-tabular text-xs font-medium text-[#4A5568]">
                    {entry.tanggal}
                  </span>
                </div>
                <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-[#0E1F3A]">
                  {entry.ringkasan}
                </p>
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F5D8C]">
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  Rujukan: {entry.rujukan}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
