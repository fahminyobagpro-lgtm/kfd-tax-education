export interface CatReferenceDoc {
  id: string;
  kode: string;
  judul: string;
  dasar: string;
  poin: { subJudul: string; isi: string[] }[];
}

export const CAT_REFERENCES: CatReferenceDoc[] = [
  {
    id: "uu-kup-hpp",
    kode: "KUP",
    judul: "Ringkasan UU KUP s.t.d.t.d. UU HPP",
    dasar: "UU Nomor 6 Tahun 1983 s.t.d.t.d. UU Nomor 7 Tahun 2021 (HPP)",
    poin: [
      {
        subJudul: "Batas Penyampaian SPT Tahunan (Pasal 3 ayat 3)",
        isi: [
          "Wajib Pajak Orang Pribadi: paling lama 3 bulan setelah akhir Tahun Pajak (31 Maret).",
          "Wajib Pajak Badan: paling lama 4 bulan setelah akhir Tahun Pajak (30 April).",
          "Perpanjangan SPT Tahunan: paling lama 2 bulan melalui pemberitahuan tertulis/elektronik.",
        ],
      },
      {
        subJudul: "Sanksi Denda Terlambat Lapor (Pasal 7 ayat 1)",
        isi: [
          "SPT Masa PPN: Rp500.000 · SPT Masa lainnya: Rp100.000.",
          "SPT Tahunan PPh OP: Rp100.000 · SPT Tahunan PPh Badan: Rp1.000.000.",
        ],
      },
      {
        subJudul: "Upaya Hukum (Pasal 25 & 27)",
        isi: [
          "Keberatan diajukan paling lama 3 bulan sejak tanggal dikirim SKP.",
          "Banding ke Pengadilan Pajak diajukan paling lama 3 bulan sejak Surat Keputusan Keberatan diterima.",
        ],
      },
    ],
  },
  {
    id: "pph21-ter",
    kode: "PPh 21",
    judul: "PTKP & Tarif Efektif Rata-rata (TER)",
    dasar: "UU PPh · PP Nomor 58 Tahun 2023 · PMK Nomor 168 Tahun 2023",
    poin: [
      {
        subJudul: "Besaran PTKP Setahun",
        isi: [
          "Wajib Pajak Orang Pribadi (TK/0): Rp54.000.000.",
          "Tambahan Wajib Pajak Kawin: Rp4.500.000.",
          "Tambahan setiap tanggungan sedarah/semenda lurus & anak angkat (maks. 3): Rp4.500.000.",
        ],
      },
      {
        subJudul: "Pengelompokan Kategori TER Bulanan",
        isi: [
          "Kategori A: TK/0, TK/1, K/0.",
          "Kategori B: TK/2, TK/3, K/1, K/2.",
          "Kategori C: K/3.",
          "Masa Pajak Terakhir (Desember): dihitung ulang setahun memakai tarif progresif Pasal 17 dikurangi total PPh 21 Jan–Nov.",
        ],
      },
    ],
  },
  {
    id: "pph-badan-31e",
    kode: "PPh Badan",
    judul: "Tarif PPh Badan & Fasilitas Pasal 31E",
    dasar: "Pasal 6, 9, 17, dan 31E UU PPh s.t.d.t.d. UU HPP",
    poin: [
      {
        subJudul: "Tarif Umum & Fasilitas Pengurangan 50%",
        isi: [
          "Tarif umum PPh Badan: 22% dari Penghasilan Kena Pajak (PKP).",
          "Peredaran bruto s.d. Rp4,8 miliar: seluruh PKP dikenai tarif efektif 11% (50% × 22%).",
          "Peredaran bruto > Rp4,8 miliar s.d. Rp50 miliar: bagian PKP proporsional (Rp4,8M / Peredaran Bruto × PKP) mendapat fasilitas 11%, sisanya 22%.",
        ],
      },
      {
        subJudul: "Contoh Koreksi Fiskal Positif (Pasal 9 ayat 1)",
        isi: [
          "Sanksi administrasi perpajakan (bunga, denda, kenaikan dari STP/SKP) tidak dapat dibebankan.",
          "Biaya untuk kepentingan pribadi pemegang saham/sekutu dan cadangan di luar ketentuan.",
        ],
      },
    ],
  },
  {
    id: "ppn-pmk131",
    kode: "PPN",
    judul: "PPN, DPP Nilai Lain & Pengkreditan PM",
    dasar: "UU PPN s.t.d.t.d. UU HPP · PMK Nomor 131 Tahun 2024",
    poin: [
      {
        subJudul: "Tarif & DPP Nilai Lain 11/12",
        isi: [
          "Tarif PPN sesuai UU HPP adalah 12% mulai 2025.",
          "Untuk BKP/JKP non-mewah (PMK 131/2024), DPP Nilai Lain sebesar 11/12 dari Harga Jual/Penggantian → tarif efektif 11%.",
        ],
      },
      {
        subJudul: "Batas Pengkreditan Pajak Masukan & SPT Masa",
        isi: [
          "Pajak Masukan dapat dikreditkan pada Masa Pajak tidak sama paling lama 3 Masa Pajak setelah berakhirnya Masa Pajak saat Faktur Pajak dibuat (Pasal 9 ayat 9).",
          "SPT Masa PPN disampaikan paling lama akhir bulan berikutnya setelah berakhirnya Masa Pajak.",
        ],
      },
    ],
  },
  {
    id: "uu-ppsp",
    kode: "PPSP",
    judul: "Alur Penagihan Pajak Aktif (UU PPSP)",
    dasar: "UU Nomor 19 Tahun 1997 s.t.d.t.d. UU Nomor 19 Tahun 2000",
    poin: [
      {
        subJudul: "Tahapan & Tenggat Waktu Penagihan",
        isi: [
          "Jatuh tempo SKP/STP: 1 bulan sejak tanggal diterbitkan.",
          "Surat Teguran: diterbitkan setelah lewat 7 hari sejak saat jatuh tempo pembayaran.",
          "Surat Paksa: diterbitkan setelah lewat 21 hari sejak tanggal Surat Teguran apabila utang pajak belum dilunasi.",
          "Surat Perintah Melaksanakan Penyitaan (SPMP): diterbitkan setelah lewat 2×24 jam sejak Surat Paksa diberitahukan.",
          "Pengumuman Lelang: dilakukan paling singkat 14 hari setelah penyitaan, dan pelaksanaan lelang paling singkat 14 hari setelah pengumuman.",
        ],
      },
    ],
  },
];
