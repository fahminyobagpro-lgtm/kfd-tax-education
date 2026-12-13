"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Calculator } from "lucide-react";
import { LAST_CONTENT_UPDATE } from "@/data/mockData";
import { SectionHeading, VeritaQualityStamp } from "@/components/VeritaLogo";

interface LedgerRow {
  kode: string;
  uraian: string;
  dasar: string;
  nilai: string;
  highlight?: boolean;
}

const PPH21_TER_ROWS: LedgerRow[] = [
  {
    kode: "01",
    uraian: "Penghasilan Bruto Bulanan (Pegawai Tetap, Status K/1)",
    dasar: "PMK 168/2023",
    nilai: "Rp12.500.000",
  },
  {
    kode: "02",
    uraian: "Kelompok Tarif Efektif Bulanan (TER Kategori B)",
    dasar: "PP 58/2023 Pasal 2",
    nilai: "4,00%",
  },
  {
    kode: "03",
    uraian: "PPh Pasal 21 Dipotong per Masa (Januari s.d. November)",
    dasar: "Bruto × TER B",
    nilai: "Rp500.000",
    highlight: true,
  },
  {
    kode: "04",
    uraian: "Penghitungan Ulang Masa Pajak Terakhir (Desember)",
    dasar: "Tarif Ps 17 − Dipotong Jan–Nov",
    nilai: "Selisih Aktual",
  },
];

const PPH_BADAN_ROWS: LedgerRow[] = [
  {
    kode: "01",
    uraian: "Laba Bersih Komersial (Peredaran Bruto Rp4.000.000.000)",
    dasar: "Laporan Laba Rugi",
    nilai: "Rp465.000.000",
  },
  {
    kode: "02",
    uraian: "Koreksi Fiskal Positif (Sanksi Administrasi Pajak STP)",
    dasar: "Pasal 9 ayat (1) huruf k UU PPh",
    nilai: "+ Rp35.000.000",
  },
  {
    kode: "03",
    uraian: "Penghasilan Kena Pajak (PKP)",
    dasar: "Laba Komersial + Koreksi Fiskal",
    nilai: "Rp500.000.000",
  },
  {
    kode: "04",
    uraian: "PPh Badan Terutang (Fasilitas 50% × 22% = 11%)",
    dasar: "Pasal 17 & Pasal 31E UU PPh",
    nilai: "Rp55.000.000",
    highlight: true,
  },
];

export function TaxCalculationLedger() {
  const [activeTab, setActiveTab] = useState<"pph21" | "badan">("pph21");
  const rows = activeTab === "pph21" ? PPH21_TER_ROWS : PPH_BADAN_ROWS;

  return (
    <section className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <SectionHeading
            label="Presisi Hitung · Meja Kerja Verita"
            title="Setiap angka merujuk langsung pada pasal regulasi"
            description="Di Verita Indonesia, setiap ilustrasi soal dan modul menyajikan alur penghitungan bertahap dengan angka tabular yang mudah diaudit ulang."
          />

          <div
            role="tablist"
            aria-label="Pilih contoh alur hitung perpajakan"
            className="mt-6 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pph21"}
              onClick={() => setActiveTab("pph21")}
              className={`min-h-[44px] rounded px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] transition-colors duration-150 ${
                activeTab === "pph21"
                  ? "bg-[#0E1F3A] text-[#FAF9F6]"
                  : "border border-[#0E1F3A]/20 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
              }`}
            >
              PPh Pasal 21 (TER)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "badan"}
              onClick={() => setActiveTab("badan")}
              className={`min-h-[44px] rounded px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] transition-colors duration-150 ${
                activeTab === "badan"
                  ? "bg-[#0E1F3A] text-[#FAF9F6]"
                  : "border border-[#0E1F3A]/20 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
              }`}
            >
              Rekonsiliasi PPh Badan
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#4A5568]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
              Diperbarui: {LAST_CONTENT_UPDATE}
            </span>
            <Link
              href="/koreksi"
              className="font-semibold text-[#2F5D8C] underline underline-offset-2 hover:text-[#0E1F3A]"
            >
              Halaman koreksi terbuka
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden border border-[#0E1F3A]/20 bg-[#FAF9F6]">
            <div className="flex items-center justify-between border-b border-[#0E1F3A]/15 bg-[#0E1F3A] px-5 py-3.5 text-[#FAF9F6]">
              <div className="flex items-center gap-2">
                <Calculator
                  className="h-4 w-4 text-[#C9A227]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold uppercase tracking-[0.12em]">
                  {activeTab === "pph21"
                    ? "Kertas Kerja · PPh Pasal 21 Skema TER"
                    : "Kertas Kerja · Rekonsiliasi Fiskal Ps 31E"}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#C9A227]">
                Ilustrasi Edukasi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#0E1F3A]/15 bg-[#EEF1F5] text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A5568]">
                  <tr>
                    <th className="px-4 py-3">Pos</th>
                    <th className="px-4 py-3">Uraian &amp; Rujukan Pasal</th>
                    <th className="px-4 py-3 text-right">Nilai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0E1F3A]/12">
                  {rows.map((row) => (
                    <tr
                      key={row.kode}
                      className={
                        row.highlight
                          ? "border-t-2 border-t-[#C9A227] bg-[#EEF1F5] font-semibold text-[#0E1F3A]"
                          : "bg-[#FAF9F6] text-[#0E1F3A]"
                      }
                    >
                      <td className="verita-tabular whitespace-nowrap px-4 py-3.5 font-bold text-[#2F5D8C]">
                        {row.kode}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#0E1F3A]">{row.uraian}</p>
                        <p className="mt-0.5 text-[11px] font-semibold text-[#2F5D8C]">
                          Dasar: {row.dasar}
                        </p>
                      </td>
                      <td className="verita-tabular whitespace-nowrap px-4 py-3.5 text-right font-bold text-[#0E1F3A]">
                        {row.nilai}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#0E1F3A]/15 bg-[#FAF9F6] px-4 py-3">
              <VeritaQualityStamp
                dasar={
                  activeTab === "pph21"
                    ? "PP 58/2023 & PMK 168/2023"
                    : "UU PPh Ps 9, 17 & 31E"
                }
                pembaruan={LAST_CONTENT_UPDATE}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
