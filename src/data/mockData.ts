export interface SyllabusSession {
  sesi: number;
  judul: string;
  subMateri: string;
  tingkat: string;
}

export interface PackagePlan {
  slug: string;
  nama: string;
  badge?: string;
  harga: number;
  hargaLabel: string;
  durasi: string;
  deskripsi: string;
  fitur: string[];
  ctaText: string;
  ctaHref: string;
  highlight?: boolean;
}

export interface QuestionItem {
  id: string;
  kode: string;
  topik: string;
  kesulitan: "Mudah" | "Sedang" | "Sulit";
  pertanyaan: string;
  opsi: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  kunci: "A" | "B" | "C" | "D";
  pembahasan: string;
  dasarHukum: string;
}

export const SYLLABUS_BATCH_1: SyllabusSession[] = [
  {
    sesi: 1,
    judul: "KUP, PPSP & Peradilan Pajak",
    subMateri:
      "NPWP/PKP, batas setor/lapor SPT, sanksi bunga/denda (UU HPP), pemeriksaan, SKP, keberatan, banding, PPSP, dan alur Coretax.",
    tingkat: "A & B",
  },
  {
    sesi: 2,
    judul: "PPh Orang Pribadi & SPT OP",
    subMateri:
      "Subjek & objek PPh, natura/kenikmatan, PTKP, tarif progresif Ps 17, NPPN vs pembukuan, angsuran Ps 25, dan pengisian SPT Tahunan OP.",
    tingkat: "A & B",
  },
  {
    sesi: 3,
    judul: "PPh Pot/Put 1: PPh Pasal 21/26",
    subMateri:
      "Pegawai tetap, tidak tetap, bukan pegawai, skema TER (PP 58/2023 & PMK 168/2023), serta penghitungan Masa Pajak Terakhir.",
    tingkat: "A & B",
  },
  {
    sesi: 4,
    judul: "PPh Pot/Put 2: Ps 22, 23, 26 & 4(2)",
    subMateri:
      "Tarif, DPP, saat terutang, pengecualian SKB, objek PPh Final (sewa, konstruksi, UMKM PP 55), dan pemotongan WPLN Pasal 26.",
    tingkat: "B",
  },
  {
    sesi: 5,
    judul: "PPN, PPnBM & SPT Masa PPN",
    subMateri:
      "BKP/JKP, Faktur Pajak, mekanisme PK-PM, pengkreditan Pajak Masukan, DPP Nilai Lain & Besaran Tertentu, restitusi, dan nota retur.",
    tingkat: "A & B",
  },
  {
    sesi: 6,
    judul: "PPh Badan & Rekonsiliasi Fiskal",
    subMateri:
      "Koreksi fiskal positif & negatif, penyusutan/amortisasi, kompensasi kerugian, fasilitas Pasal 31E, kredit pajak Ps 24, dan SPT Badan.",
    tingkat: "B",
  },
  {
    sesi: 7,
    judul: "Akuntansi Pajak, PBB-P5L & Bea Meterai",
    subMateri:
      "Jurnal potong-pungut & PPN, jurnal akhir tahun PPh Badan, pajak tangguhan dasar, objek/hitungan PBB-P5L, serta Bea Meterai.",
    tingkat: "A & B",
  },
  {
    sesi: 8,
    judul: "Bedah Full TO CBT & Strategi Lulus",
    subMateri:
      "Evaluasi hasil Full TO #1 & #2, bedah 20 soal jebakan tersulit, manajemen waktu 1,8 menit/soal, dan strategi aman tembus skor ≥ 60.",
    tingkat: "A & B",
  },
];

export const PACKAGES: PackagePlan[] = [
  {
    slug: "gratis",
    nama: "Akun Gratis",
    harga: 0,
    hargaLabel: "Rp0",
    durasi: "Selamanya",
    deskripsi: "Coba dulu sistem CBT kami dan ukur kesiapan awal Anda menghadapi UKP.",
    fitur: [
      "Akses 1x Mini Try Out CBT (format CAT)",
      "Skor otomatis & analisis kelemahan per topik",
      "Akses webinar gratis bulanan",
      "Ringkasan silabus UKP PMK 55/2026",
    ],
    ctaText: "Coba Mini TO Gratis",
    ctaHref: "/tryout/mini-gratis",
  },
  {
    slug: "bank-soal-to",
    nama: "Bank Soal + Try Out",
    badge: "Belajar Mandiri",
    harga: 199000,
    hargaLabel: "Rp199.000",
    durasi: "Akses 3 Bulan",
    deskripsi: "Cocok bagi staf pajak yang sudah paham teori dan fokus latihan soal CBT.",
    fitur: [
      "Target 350 soal UKP Tingkat B per topik (bertahap)",
      "2x Full Try Out CBT (100 soal / 180 menit)",
      "Pembahasan lengkap dan dasar hukum UU/PMK",
      "Ranking anonim dan riwayat perkembangan skor",
    ],
    ctaText: "Pilih Paket Mandiri",
    ctaHref: "/paket?pilih=bank-soal-to",
  },
  {
    slug: "kelas-intensif",
    nama: "Kelas Intensif Batch 1",
    badge: "Paling Diminati",
    harga: 750000,
    hargaLabel: "Rp750.000",
    durasi: "4 Minggu + Akses 4 Bulan",
    deskripsi: "Bimbingan lengkap live + asinkron sampai siap menembus passing grade 60.",
    fitur: [
      "Semua fasilitas Paket Bank Soal + Try Out",
      "8 Sesi Live Class via Zoom (2 jam/sesi)",
      "Video rekaman kelas & modul PDF per sesi",
      "Grup WhatsApp diskusi langsung bersama pengajar",
      "Invoice resmi & sertifikat keikutsertaan",
    ],
    ctaText: "Daftar Batch 1",
    ctaHref: "/paket?pilih=kelas-intensif",
    highlight: true,
  },
];

// 10 Soal Contoh Mini TO UKP Tingkat B (100% dari regulasi perpajakan publik)
export const MINI_TO_QUESTIONS: QuestionItem[] = [
  {
    id: "q1",
    kode: "KUP-001",
    topik: "KUP & Peradilan Pajak",
    kesulitan: "Mudah",
    pertanyaan:
      "PT Nusantara Jaya (Wajib Pajak Badan dengan tahun buku Januari–Desember) menyampaikan SPT Tahunan PPh Tahun Pajak 2025 pada tanggal 18 Mei 2026 tanpa mengajukan pemberitahuan perpanjangan jangka waktu penyampaian SPT. Berapakah sanksi administrasi berupa denda atas keterlambatan tersebut?",
    opsi: {
      A: "Rp100.000",
      B: "Rp500.000",
      C: "Rp1.000.000",
      D: "Rp2.000.000",
    },
    kunci: "C",
    pembahasan:
      "Batas waktu penyampaian SPT Tahunan PPh Wajib Pajak Badan adalah paling lama 4 bulan setelah akhir Tahun Pajak (30 April). Keterlambatan penyampaian SPT Tahunan PPh Badan dikenai sanksi administrasi berupa denda sebesar Rp1.000.000.",
    dasarHukum: "Pasal 3 ayat (3) huruf c dan Pasal 7 ayat (1) UU KUP",
  },
  {
    id: "q2",
    kode: "KUP-002",
    topik: "KUP & Peradilan Pajak",
    kesulitan: "Sedang",
    pertanyaan:
      "Wajib Pajak menerima Surat Ketetapan Pajak Kurang Bayar (SKPKB) tertanggal 10 Februari 2026 dan tidak menyetujui sebagian koreksi pemeriksa. Apabila Wajib Pajak ingin mengajukan permohonan keberatan, paling lama kapan surat keberatan harus disampaikan?",
    opsi: {
      A: "1 bulan sejak tanggal dikirim SKPKB",
      B: "3 bulan sejak tanggal dikirim SKPKB",
      C: "6 bulan sejak tanggal dikirim SKPKB",
      D: "12 bulan sejak tanggal dikirim SKPKB",
    },
    kunci: "B",
    pembahasan:
      "Permohonan keberatan harus diajukan dalam jangka waktu 3 bulan sejak tanggal dikirim Surat Ketetapan Pajak atau sejak tanggal pemotongan atau pemungutan pajak, kecuali apabila Wajib Pajak dapat menunjukkan bahwa jangka waktu tersebut tidak dapat dipenuhi karena keadaan di luar kekuasaannya.",
    dasarHukum: "Pasal 25 ayat (3) UU KUP",
  },
  {
    id: "q3",
    kode: "PPH21-001",
    topik: "PPh Pasal 21/26 (TER)",
    kesulitan: "Mudah",
    pertanyaan:
      "Berdasarkan skema Tarif Efektif Rata-rata (TER) PPh Pasal 21 dalam PP Nomor 58 Tahun 2023, status PTKP manakah yang termasuk ke dalam Kategori B?",
    opsi: {
      A: "TK/0, TK/1, dan K/0",
      B: "TK/2, TK/3, K/1, dan K/2",
      C: "K/3 saja",
      D: "Semua status kawin (K/0, K/1, K/2, K/3)",
    },
    kunci: "B",
    pembahasan:
      "Pengelompokan TER Bulanan: Kategori A (TK/0, TK/1, K/0), Kategori B (TK/2, TK/3, K/1, K/2), dan Kategori C (K/3).",
    dasarHukum: "Pasal 2 PP Nomor 58 Tahun 2023 dan PMK Nomor 168 Tahun 2023",
  },
  {
    id: "q4",
    kode: "PPH21-002",
    topik: "PPh Pasal 21/26 (TER)",
    kesulitan: "Sedang",
    pertanyaan:
      "Pada Masa Pajak Desember (Masa Pajak Terakhir), bagaimana mekanisme penghitungan PPh Pasal 21 bagi pegawai tetap yang bekerja sepanjang tahun?",
    opsi: {
      A: "Tetap dikalikan dengan Tarif Efektif Bulanan (TER) saja",
      B: "PPh Pasal 21 terutang setahun (tarif Pasal 17 UU PPh) dikurangi total PPh Pasal 21 yang telah dipotong pada Masa Januari–November",
      C: "Dikenakan tarif flat 5% dari penghasilan bruto bulan Desember",
      D: "Tidak dilakukan penghitungan ulang apabila penghasilan setiap bulan sama",
    },
    kunci: "B",
    pembahasan:
      "Pada Masa Pajak Terakhir, pemotong menghitung kembali PPh Pasal 21 setahun menggunakan tarif Pasal 17 ayat (1) huruf a UU PPh atas Penghasilan Kena Pajak setahun, lalu menguranginya dengan PPh Pasal 21 yang sudah dipotong di masa-masa sebelumnya (Januari–November).",
    dasarHukum: "PMK Nomor 168 Tahun 2023",
  },
  {
    id: "q5",
    kode: "POTPUT-001",
    topik: "PPh Ps 22, 23, 26 & 4(2)",
    kesulitan: "Mudah",
    pertanyaan:
      "PT Karya Mandiri menyewa sebuah ruko milik Tuan Budi (Wajib Pajak Orang Pribadi Dalam Negeri) untuk kantor cabang selama 1 tahun dengan nilai sewa Rp120.000.000 (tidak termasuk PPN). PPh apa yang wajib dipotong oleh PT Karya Mandiri?",
    opsi: {
      A: "PPh Pasal 23 sebesar 2% (Rp2.400.000)",
      B: "PPh Pasal 4 ayat (2) Final sebesar 10% (Rp12.000.000)",
      C: "PPh Pasal 21 sebesar 5% (Rp6.000.000)",
      D: "Tidak terutang pemotongan PPh karena pemilik adalah Orang Pribadi",
    },
    kunci: "B",
    pembahasan:
      "Penghasilan dari persewaan tanah dan/atau bangunan dikenai PPh Final Pasal 4 ayat (2) dengan tarif 10% dari jumlah bruto nilai persewaan. Karena penyewa adalah badan (PT), penyewa wajib memotong PPh Final tersebut.",
    dasarHukum: "Pasal 4 ayat (2) huruf d UU PPh dan PP Nomor 34 Tahun 2017",
  },
  {
    id: "q6",
    kode: "PPN-001",
    topik: "PPN & SPT Masa PPN",
    kesulitan: "Sedang",
    pertanyaan:
      "PKP PT Sinar Abadi menyerahkan Barang Kena Pajak (BKP) non-mewah dengan Harga Jual Rp100.000.000 pada tahun 2026. Dengan berlakunya PMK tentang DPP Nilai Lain 11/12 dari Harga Jual untuk barang non-mewah (tarif 12%), berapakah PPN yang terutang?",
    opsi: {
      A: "Rp10.000.000",
      B: "Rp11.000.000",
      C: "Rp12.000.000",
      D: "Rp11.500.000",
    },
    kunci: "B",
    pembahasan:
      "DPP Nilai Lain = 11/12 × Rp100.000.000 = Rp91.666.667. PPN terutang = 12% × (11/12 × Rp100.000.000) = 11% × Rp100.000.000 = Rp11.000.000.",
    dasarHukum: "UU HPP (Pasal 7 UU PPN) dan PMK Nomor 131 Tahun 2024",
  },
  {
    id: "q7",
    kode: "PPN-002",
    topik: "PPN & SPT Masa PPN",
    kesulitan: "Sedang",
    pertanyaan:
      "Pajak Masukan yang tercantum dalam Faktur Pajak tanggal 15 Maret 2026 masih dapat dikreditkan pada Masa Pajak yang tidak sama paling lama pada Masa Pajak...",
    opsi: {
      A: "April 2026 (1 bulan setelah berakhirnya masa pajak)",
      B: "Mei 2026 (2 bulan setelah berakhirnya masa pajak)",
      C: "Juni 2026 (3 masa pajak setelah berakhirnya masa pajak)",
      D: "Desember 2026 (akhir tahun buku)",
    },
    kunci: "C",
    pembahasan:
      "Pajak Masukan yang belum dikreditkan pada Masa Pajak yang sama dapat dikreditkan pada Masa Pajak berikutnya paling lama 3 (tiga) Masa Pajak setelah berakhirnya Masa Pajak saat Faktur Pajak dibuat (April, Mei, Juni 2026).",
    dasarHukum: "Pasal 9 ayat (9) UU PPN",
  },
  {
    id: "q8",
    kode: "BADAN-001",
    topik: "PPh Badan & Rekonsiliasi Fiskal",
    kesulitan: "Sedang",
    pertanyaan:
      "Manakah di antara pengeluaran berikut yang merupakan koreksi fiskal positif (tidak dapat dibebankan sebagai biaya / non-deductible expense) dalam menghitung Penghasilan Kena Pajak WP Badan?",
    opsi: {
      A: "Biaya gaji karyawan dan tunjangan transportasi yang dibayarkan tunai",
      B: "Biaya penyusutan aset tetap operasional sesuai ketentuan fiskal",
      C: "Sanksi administrasi berupa bunga dan denda pajak dari STP",
      D: "Biaya promosi yang dibuatkan daftar nominatif sesuai ketentuan",
    },
    kunci: "C",
    pembahasan:
      "Sanksi administrasi berupa bunga, denda, dan kenaikan serta sanksi pidana berupa denda yang berkenaan dengan pelaksanaan perundang-undangan di bidang perpajakan tidak boleh dikurangkan dari penghasilan bruto.",
    dasarHukum: "Pasal 9 ayat (1) huruf k UU PPh",
  },
  {
    id: "q9",
    kode: "BADAN-002",
    topik: "PPh Badan & Rekonsiliasi Fiskal",
    kesulitan: "Sulit",
    pertanyaan:
      "PT Maju Bersama (WP Badan dalam negeri non-UMKM) memiliki peredaran bruto tahun 2025 sebesar Rp4.000.000.000 dan Penghasilan Kena Pajak sebesar Rp500.000.000. Berapakah PPh Badan terutang dengan memanfaatkan fasilitas Pasal 31E UU PPh?",
    opsi: {
      A: "Rp55.000.000",
      B: "Rp110.000.000",
      C: "Rp62.500.000",
      D: "Rp125.000.000",
    },
    kunci: "A",
    pembahasan:
      "Karena peredaran bruto tidak melebihi Rp4,8 miliar, seluruh Penghasilan Kena Pajak mendapat pengurangan tarif 50% dari tarif normal 22% (efektif 11%). PPh Badan terutang = 50% × 22% × Rp500.000.000 = Rp55.000.000.",
    dasarHukum: "Pasal 17 ayat (1) huruf b dan Pasal 31E ayat (1) UU PPh",
  },
  {
    id: "q10",
    kode: "PBB-001",
    topik: "PBB-P5L & Bea Meterai",
    kesulitan: "Mudah",
    pertanyaan:
      "Berapakah tarif Bea Meterai yang berlaku atas dokumen perjanjian atau dokumen yang menyatakan jumlah uang dengan nilai nominal lebih dari Rp5.000.000?",
    opsi: {
      A: "Rp3.000",
      B: "Rp6.000",
      C: "Rp10.000",
      D: "Rp12.000",
    },
    kunci: "C",
    pembahasan:
      "Berdasarkan UU Nomor 10 Tahun 2020 tentang Bea Meterai, tarif tunggal Bea Meterai adalah Rp10.000, berlaku antara lain untuk dokumen yang menyatakan jumlah uang lebih dari Rp5.000.000.",
    dasarHukum: "Pasal 3 ayat (2) dan Pasal 5 UU Nomor 10 Tahun 2020 tentang Bea Meterai",
  },
];

export const ANON_LEADERBOARD = [
  { code: "Peserta #K82M", skor: 90, durasiMenit: 11 },
  { code: "Peserta #B41P", skor: 80, durasiMenit: 13 },
  { code: "Peserta #R19X", skor: 80, durasiMenit: 14 },
  { code: "Peserta #D55Q", skor: 70, durasiMenit: 12 },
  { code: "Peserta #M07V", skor: 60, durasiMenit: 15 },
  { code: "Peserta #T63N", skor: 50, durasiMenit: 14 },
];
