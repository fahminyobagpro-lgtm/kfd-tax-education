export interface ParsedQuestionRow {
  kode_soal: string;
  tingkat: "A" | "B" | "C";
  topik_kode: string;
  kesulitan: "Mudah" | "Sedang" | "Sulit";
  pertanyaan: string;
  opsi_a: string;
  opsi_b: string;
  opsi_c: string;
  opsi_d: string;
  kunci: "A" | "B" | "C" | "D";
  pembahasan: string;
  dasar_hukum: string;
  is_free: boolean;
}

export const CSV_TEMPLATE_CONTENT = `kode_soal,tingkat,topik_kode,kesulitan,pertanyaan,opsi_a,opsi_b,opsi_c,opsi_d,kunci,pembahasan,dasar_hukum,is_free
KUP-101,B,KUP,Mudah,"Batas waktu penyampaian SPT Tahunan PPh Wajib Pajak Badan adalah paling lama...","3 bulan setelah akhir Tahun Pajak","4 bulan setelah akhir Tahun Pajak","6 bulan setelah akhir Tahun Pajak","12 bulan setelah akhir Tahun Pajak",B,"Batas waktu penyampaian SPT Tahunan PPh WP Badan adalah paling lama 4 bulan setelah akhir Tahun Pajak.","Pasal 3 ayat (3) huruf c UU KUP",true
PPN-101,B,PPN,Sedang,"Pajak Masukan yang belum dikreditkan pada Masa Pajak yang sama masih dapat dikreditkan paling lama pada...","1 Masa Pajak berikutnya","2 Masa Pajak berikutnya","3 Masa Pajak berikutnya","6 Masa Pajak berikutnya",C,"Pajak Masukan dapat dikreditkan pada Masa Pajak tidak sama paling lama 3 Masa Pajak setelah berakhirnya Masa Pajak saat Faktur Pajak dibuat.","Pasal 9 ayat (9) UU PPN",false
`;

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseQuestionsCsv(text: string): {
  rows: ParsedQuestionRow[];
  errors: string[];
} {
  const lines = text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { rows: [], errors: ["File CSV kosong atau tidak memiliki baris data."] };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const required = [
    "kode_soal",
    "tingkat",
    "topik_kode",
    "kesulitan",
    "pertanyaan",
    "opsi_a",
    "opsi_b",
    "opsi_c",
    "opsi_d",
    "kunci",
    "pembahasan",
    "dasar_hukum",
  ];

  const missing = required.filter((col) => !headers.includes(col));
  if (missing.length > 0) {
    return {
      rows: [],
      errors: [`Kolom wajib tidak ditemukan di CSV: ${missing.join(", ")}`],
    };
  }

  const rows: ParsedQuestionRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const get = (name: string) => cols[headers.indexOf(name)] ?? "";

    const kode_soal = get("kode_soal");
    const tingkatRaw = get("tingkat").toUpperCase();
    const topik_kode = get("topik_kode").toUpperCase();
    const kesulitanRaw = get("kesulitan");
    const kunciRaw = get("kunci").toUpperCase();

    if (!kode_soal || !get("pertanyaan")) {
      errors.push(`Baris ${i + 1}: kode_soal atau pertanyaan kosong.`);
      continue;
    }
    if (!["A", "B", "C"].includes(tingkatRaw)) {
      errors.push(`Baris ${i + 1} (${kode_soal}): tingkat harus A, B, atau C.`);
      continue;
    }
    if (!["A", "B", "C", "D"].includes(kunciRaw)) {
      errors.push(`Baris ${i + 1} (${kode_soal}): kunci harus A, B, C, atau D.`);
      continue;
    }

    const kesulitan = (
      ["Mudah", "Sedang", "Sulit"].includes(kesulitanRaw) ? kesulitanRaw : "Sedang"
    ) as "Mudah" | "Sedang" | "Sulit";

    rows.push({
      kode_soal,
      tingkat: tingkatRaw as "A" | "B" | "C",
      topik_kode,
      kesulitan,
      pertanyaan: get("pertanyaan"),
      opsi_a: get("opsi_a"),
      opsi_b: get("opsi_b"),
      opsi_c: get("opsi_c"),
      opsi_d: get("opsi_d"),
      kunci: kunciRaw as "A" | "B" | "C" | "D",
      pembahasan: get("pembahasan"),
      dasar_hukum: get("dasar_hukum"),
      is_free: get("is_free").toLowerCase() === "true",
    });
  }

  return { rows, errors };
}
