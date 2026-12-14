"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Upload,
  Download,
  Trash2,
  Plus,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Database,
  FileSpreadsheet,
  CreditCard,
  ClipboardList,
  RefreshCw,
  Video,
  FileText,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import {
  CSV_TEMPLATE_CONTENT,
  ParsedQuestionRow,
  parseQuestionsCsv,
} from "@/lib/csvParser";

interface TopicRow {
  id: string;
  kode: string;
  nama: string;
  tingkat: string;
}

interface QuestionDbRow {
  id: string;
  kode_soal: string;
  tingkat: string;
  kesulitan: string;
  pertanyaan: string;
  kunci: string;
  dasar_hukum: string;
  is_free: boolean;
  topics?: { kode: string; nama: string } | null;
}

interface TryoutDbRow {
  id: string;
  slug: string;
  judul: string;
  jenis: string;
  tingkat: string;
  durasi_menit: number;
  passing_grade: number;
  is_free: boolean;
  pembahasan_terbuka: boolean;
}

interface PaymentDbRow {
  id: string;
  user_id: string;
  package_id: string;
  nominal: number;
  bukti_url: string;
  catatan: string | null;
  status: string;
  created_at: string;
  packages?: { nama: string; durasi_hari: number } | null;
}

interface SessionDbRow {
  id: string;
  nomor_sesi: number;
  judul: string;
  tingkat: string;
  jadwal: string | null;
  pengajar: string | null;
  link_zoom: string | null;
  rekaman_url: string | null;
}

interface MaterialDbRow {
  id: string;
  session_id: string;
  judul: string;
  tipe: "pdf" | "video";
  url: string;
  is_free: boolean;
}

export default function AdminPage() {
  const [authState, setAuthState] = useState<
    "loading" | "unauthenticated" | "forbidden" | "authorized"
  >("loading");
  const [userEmail, setUserEmail] = useState<string>("");
  const [activeTab, setActiveTab] = useState<
    "soal" | "tryout" | "materi" | "pembayaran"
  >("soal");

  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [questions, setQuestions] = useState<QuestionDbRow[]>([]);
  const [tryouts, setTryouts] = useState<TryoutDbRow[]>([]);
  const [payments, setPayments] = useState<PaymentDbRow[]>([]);
  const [sessions, setSessions] = useState<SessionDbRow[]>([]);
  const [materials, setMaterials] = useState<MaterialDbRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Create Session State
  const [sesiNomor, setSesiNomor] = useState(1);
  const [sesiJudul, setSesiJudul] = useState("");
  const [sesiPengajar, setSesiPengajar] = useState("");
  const [sesiJadwal, setSesiJadwal] = useState("");
  const [sesiZoom, setSesiZoom] = useState("");

  // Create Material State
  const [matSessionId, setMatSessionId] = useState("");
  const [matJudul, setMatJudul] = useState("");
  const [matTipe, setMatTipe] = useState<"video" | "pdf">("video");
  const [matUrl, setMatUrl] = useState("");
  const [matFile, setMatFile] = useState<File | null>(null);
  const [matUploading, setMatUploading] = useState(false);
  const [matFree, setMatFree] = useState(false);

  // CSV Import State
  const [parsedRows, setParsedRows] = useState<ParsedQuestionRow[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Create Tryout State
  const [toJudul, setToJudul] = useState("");
  const [toJenis, setToJenis] = useState<"mini" | "full" | "latihan">("full");
  const [toDurasi, setToDurasi] = useState(180);
  const [toFree, setToFree] = useState(false);

  const loadAllData = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setLoadingData(true);

    const [topicsRes, questionsRes, tryoutsRes, paymentsRes, sessionsRes, materialsRes] =
      await Promise.all([
        supabase.from("topics").select("id, kode, nama, tingkat").order("urutan"),
        supabase
          .from("questions")
          .select(
            "id, kode_soal, tingkat, kesulitan, pertanyaan, kunci, dasar_hukum, is_free, topics(kode, nama)"
          )
          .order("created_at", { ascending: false })
          .limit(5000),
        supabase
          .from("tryouts")
          .select(
            "id, slug, judul, jenis, tingkat, durasi_menit, passing_grade, is_free, pembahasan_terbuka"
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("payments")
          .select(
            "id, user_id, package_id, nominal, bukti_url, catatan, status, created_at, packages(nama, durasi_hari)"
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("sessions")
          .select("id, nomor_sesi, judul, tingkat, jadwal, pengajar, link_zoom, rekaman_url")
          .order("nomor_sesi"),
        supabase
          .from("materials")
          .select("id, session_id, judul, tipe, url, is_free")
          .order("created_at"),
      ]);

    if (topicsRes.data) setTopics(topicsRes.data);
    if (questionsRes.data) {
      setQuestions(questionsRes.data as unknown as QuestionDbRow[]);
    }
    if (tryoutsRes.data) setTryouts(tryoutsRes.data);
    if (paymentsRes.error) {
      setNotice({ type: "err", text: `Error memuat pembayaran: ${paymentsRes.error.message}` });
    } else if (paymentsRes.data) {
      setPayments(paymentsRes.data as unknown as PaymentDbRow[]);
    }
    if (sessionsRes.data) {
      setSessions(sessionsRes.data);
      if (sessionsRes.data.length > 0 && !matSessionId) {
        setMatSessionId(sessionsRes.data[0].id);
      }
    }
    if (materialsRes.data) {
      setMaterials(materialsRes.data as MaterialDbRow[]);
    }
    setLoadingData(false);
  }, [matSessionId]);

  useEffect(() => {
    async function checkAccess() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setAuthState("unauthenticated");
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setAuthState("unauthenticated");
        return;
      }
      setUserEmail(user.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.role === "admin" || profile?.role === "pengajar") {
        setAuthState("authorized");
        loadAllData();
      } else {
        setAuthState("forbidden");
      }
    }
    checkAccess();
  }, [loadAllData]);

  function handleDownloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE_CONTENT], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_bank_soal_verita.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const { rows, errors } = parseQuestionsCsv(text);
      setParsedRows(rows);
      setCsvErrors(errors);
    };
    reader.readAsText(file, "UTF-8");
  }

  async function handleImportToSupabase() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase || parsedRows.length === 0) return;

    setImporting(true);
    setNotice(null);

    const topicMap = new Map(topics.map((t) => [t.kode.toUpperCase(), t.id]));
    const invalidTopics: string[] = [];

    const payload = parsedRows
      .map((r) => {
        const topic_id = topicMap.get(r.topik_kode.toUpperCase());
        if (!topic_id) {
          invalidTopics.push(`${r.kode_soal} (topik_kode "${r.topik_kode}" tidak ditemukan)`);
          return null;
        }
        return {
          kode_soal: r.kode_soal,
          topic_id,
          tingkat: r.tingkat,
          kesulitan: r.kesulitan,
          pertanyaan: r.pertanyaan,
          opsi_a: r.opsi_a,
          opsi_b: r.opsi_b,
          opsi_c: r.opsi_c,
          opsi_d: r.opsi_d,
          kunci: r.kunci,
          pembahasan: r.pembahasan,
          dasar_hukum: r.dasar_hukum,
          is_free: r.is_free,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (invalidTopics.length > 0) {
      setImporting(false);
      setNotice({
        type: "err",
        text: `Gagal import. Topik tidak valid: ${invalidTopics.join("; ")}. Kode topik yang tersedia: ${topics.map((t) => t.kode).join(", ")}`,
      });
      return;
    }

    const { error } = await supabase
      .from("questions")
      .upsert(payload, { onConflict: "kode_soal" });

    setImporting(false);
    if (error) {
      setNotice({ type: "err", text: `Error Supabase: ${error.message}` });
      return;
    }

    setNotice({
      type: "ok",
      text: `Berhasil mengimpor ${payload.length} soal ke database Verita.`,
    });
    setParsedRows([]);
    setCsvErrors([]);
    loadAllData();
  }

  async function handleDeleteQuestion(id: string) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    if (!window.confirm("Hapus soal ini dari database?")) return;
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (!error) {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    }
  }

  async function handleCreateTryout(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !toJudul.trim()) return;

    const slug =
      toJudul
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      Math.floor(Math.random() * 1000);

    const { error } = await supabase.from("tryouts").insert({
      slug,
      judul: toJudul.trim(),
      jenis: toJenis,
      tingkat: "B",
      durasi_menit: Number(toDurasi),
      passing_grade: 60,
      is_free: toFree,
      pembahasan_terbuka: false,
    });

    if (error) {
      setNotice({ type: "err", text: error.message });
    } else {
      setToJudul("");
      setNotice({
        type: "ok",
        text: "Try Out baru berhasil dibuat (pembahasan default terkunci).",
      });
      loadAllData();
    }
  }

  async function togglePembahasan(tryout: TryoutDbRow) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const nextVal = !tryout.pembahasan_terbuka;
    const { error } = await supabase
      .from("tryouts")
      .update({ pembahasan_terbuka: nextVal })
      .eq("id", tryout.id);

    if (!error) {
      setTryouts((prev) =>
        prev.map((t) => (t.id === tryout.id ? { ...t, pembahasan_terbuka: nextVal } : t))
      );
    }
  }

  async function handleAttachAllQuestions(tryout: TryoutDbRow) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    if (questions.length === 0) {
      setNotice({
        type: "err",
        text: "Belum ada soal di Bank Soal. Import CSV soal terlebih dahulu di Tab 1.",
      });
      return;
    }

    const rows = questions.map((q, idx) => ({
      tryout_id: tryout.id,
      question_id: q.id,
      urutan: idx + 1,
    }));

    const { error } = await supabase
      .from("tryout_questions")
      .upsert(rows, { onConflict: "tryout_id,question_id" });

    if (error) {
      setNotice({ type: "err", text: `Gagal memasang soal: ${error.message}` });
    } else {
      setNotice({
        type: "ok",
        text: `Berhasil memasang ${rows.length} soal ke "${tryout.judul}". Siap dibuka di /tryout/${tryout.slug}`,
      });
    }
  }

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !sesiJudul.trim()) return;

    const { error } = await supabase.from("sessions").insert({
      nomor_sesi: Number(sesiNomor),
      judul: sesiJudul.trim(),
      tingkat: "B",
      pengajar: sesiPengajar.trim() || null,
      jadwal: sesiJadwal ? new Date(sesiJadwal).toISOString() : null,
      link_zoom: sesiZoom.trim() || null,
    });

    if (error) {
      setNotice({ type: "err", text: error.message });
    } else {
      setSesiJudul("");
      setSesiZoom("");
      setSesiNomor((n) => n + 1);
      setNotice({ type: "ok", text: "Sesi live baru berhasil ditambahkan." });
      loadAllData();
    }
  }

  async function handleCreateMaterial(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !matSessionId || !matJudul.trim()) return;

    let finalUrl = matUrl.trim();

    if (matTipe === "pdf" && matFile) {
      setMatUploading(true);
      setNotice(null);
      const safeName = matFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${matSessionId}/${Date.now()}_${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from("materi-pdf")
        .upload(filePath, matFile, { upsert: true });

      if (uploadErr) {
        setMatUploading(false);
        setNotice({
          type: "err",
          text: `Gagal upload PDF: ${uploadErr.message}. Pastikan bucket "materi-pdf" sudah dibuat di Supabase.`,
        });
        return;
      }

      const { data: pubData } = supabase.storage
        .from("materi-pdf")
        .getPublicUrl(filePath);
      finalUrl = pubData.publicUrl;
      setMatUploading(false);
    }

    if (!finalUrl) {
      setNotice({
        type: "err",
        text: "Silakan upload file PDF atau masukkan URL materi terlebih dahulu.",
      });
      return;
    }

    const { error } = await supabase.from("materials").insert({
      session_id: matSessionId,
      judul: matJudul.trim(),
      tipe: matTipe,
      url: finalUrl,
      is_free: matFree,
    });

    if (error) {
      setNotice({ type: "err", text: error.message });
    } else {
      setMatJudul("");
      setMatUrl("");
      setMatFile(null);
      setMatFree(false);
      setNotice({ type: "ok", text: "Materi Verita Pustaka berhasil disimpan." });
      loadAllData();
    }
  }

  async function handleDeleteMaterial(id: string) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    if (!window.confirm("Hapus materi ini?")) return;
    const { error } = await supabase.from("materials").delete().eq("id", id);
    if (!error) {
      setMaterials((prev) => prev.filter((m) => m.id !== id));
    }
  }

  async function handleVerifyPayment(payment: PaymentDbRow, approve: boolean) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error: payErr } = await supabase
      .from("payments")
      .update({
        status: approve ? "disetujui" : "ditolak",
        verified_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    if (payErr) {
      setNotice({ type: "err", text: payErr.message });
      return;
    }

    if (approve) {
      const durasiHari = payment.packages?.durasi_hari ?? 90;
      const berakhir = new Date(Date.now() + durasiHari * 24 * 60 * 60 * 1000).toISOString();
      await supabase.from("enrollments").insert({
        user_id: payment.user_id,
        package_id: payment.package_id,
        berakhir,
        status: "aktif",
      });
    }

    setNotice({
      type: "ok",
      text: approve
        ? "Pembayaran disetujui dan keanggotaan peserta otomatis diaktifkan."
        : "Pembayaran ditolak.",
    });
    loadAllData();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A]">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-6xl px-5 py-8 flex-1 w-full">
        {authState === "loading" && (
          <div className="rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-10 text-center text-sm text-[#4A5568]">
            Memeriksa hak akses admin...
          </div>
        )}

        {authState === "unauthenticated" && (
          <div className="mx-auto max-w-lg rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-8 text-center">
            <ShieldAlert
              className="mx-auto h-10 w-10 text-[#2F5D8C]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <h1 className="mt-3 font-serif text-xl font-bold text-[#0E1F3A]">
              Login Diperlukan untuk Panel Admin
            </h1>
            <p className="mt-2 text-sm text-[#4A5568]">
              Silakan masuk menggunakan akun pengajar atau admin Verita Anda.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex min-h-[44px] items-center rounded bg-[#0E1F3A] px-6 py-2.5 text-sm font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
            >
              Ke Halaman Login
            </Link>
          </div>
        )}

        {authState === "forbidden" && (
          <div className="mx-auto max-w-2xl rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-8">
            <div className="flex items-center gap-2.5 text-[#0E1F3A]">
              <ShieldAlert className="h-6 w-6 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
              <h1 className="font-serif text-lg font-bold">
                Akun Anda Berperan sebagai Peserta
              </h1>
            </div>
            <p className="mt-3 text-sm text-[#4A5568] leading-relaxed">
              Anda login sebagai <strong className="text-[#0E1F3A]">{userEmail}</strong>.
              Halaman ini khusus tim pengajar dan administrator Verita.
            </p>
            <div className="mt-5 flex gap-3">
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center rounded bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          </div>
        )}

        {authState === "authorized" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="verita-gold-rule" aria-hidden="true" />
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                  <Database className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  Database Terhubung
                </p>
                <h1 className="mt-1 font-serif text-2xl font-bold text-[#0E1F3A]">
                  Panel Admin Verita Indonesia
                </h1>
              </div>
              <button
                type="button"
                onClick={loadAllData}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[#0E1F3A]/20 bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#2F5D8C] ${loadingData ? "animate-spin" : ""}`}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                Muat Ulang Data
              </button>
            </div>

            {notice && (
              <div
                role="status"
                className={`mt-5 rounded border-l-4 bg-[#EEF1F5] p-3.5 text-xs font-semibold text-[#0E1F3A] ${
                  notice.type === "ok" ? "border-[#2F5D8C]" : "border-[#C9A227]"
                }`}
              >
                {notice.text}
              </div>
            )}

            {/* TABS */}
            <div className="mt-6 flex flex-wrap gap-2 border-b border-[#0E1F3A]/12 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("soal")}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2.5 text-xs font-bold transition-colors duration-150 ${
                  activeTab === "soal"
                    ? "bg-[#0E1F3A] text-[#FAF9F6]"
                    : "border border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
                }`}
              >
                <FileSpreadsheet className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Bank Soal &amp; CSV ({questions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("tryout")}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2.5 text-xs font-bold transition-colors duration-150 ${
                  activeTab === "tryout"
                    ? "bg-[#0E1F3A] text-[#FAF9F6]"
                    : "border border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
                }`}
              >
                <ClipboardList className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Kelola Try Out ({tryouts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("materi")}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2.5 text-xs font-bold transition-colors duration-150 ${
                  activeTab === "materi"
                    ? "bg-[#0E1F3A] text-[#FAF9F6]"
                    : "border border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
                }`}
              >
                <Video className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Verita Pustaka &amp; Live ({materials.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pembayaran")}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded px-4 py-2.5 text-xs font-bold transition-colors duration-150 ${
                  activeTab === "pembayaran"
                    ? "bg-[#0E1F3A] text-[#FAF9F6]"
                    : "border border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
                }`}
              >
                <CreditCard className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Verifikasi Pembayaran (
                {payments.filter((p) => p.status === "pending").length} pending)
              </button>
            </div>

            {/* TAB 1: BANK SOAL & IMPORT CSV */}
            {activeTab === "soal" && (
              <div className="mt-6 space-y-6">
                <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                        Import Bank Soal dari Google Sheet / CSV
                      </h2>
                      <p className="mt-1 text-xs text-[#4A5568]">
                        Kode topik tersedia:{" "}
                        <span className="font-semibold text-[#2F5D8C]">
                          {topics.map((t) => t.kode).join(", ")}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-4 py-2 text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
                    >
                      <Download className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                      Unduh Template CSV
                    </button>
                  </div>

                  <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-[#0E1F3A]/25 bg-[#EEF1F5] px-4 py-6 text-center hover:border-[#2F5D8C]">
                    <Upload className="h-6 w-6 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                    <span className="mt-2 text-xs font-bold text-[#0E1F3A]">
                      Pilih file .csv dari komputer Anda
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#4A5568]">
                      Dari Google Sheet: File → Download → Comma Separated Values (.csv)
                    </span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvFile}
                      className="hidden"
                    />
                  </label>

                  {csvErrors.length > 0 && (
                    <div className="mt-4 rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-3 text-xs text-[#0E1F3A]">
                      <p className="font-bold">Catatan Validasi CSV:</p>
                      <ul className="mt-1 list-disc pl-4 text-[#4A5568]">
                        {csvErrors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {parsedRows.length > 0 && (
                    <div className="mt-5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#2F5D8C]">
                          Siap diimpor: {parsedRows.length} soal valid
                        </p>
                        <button
                          type="button"
                          disabled={importing}
                          onClick={handleImportToSupabase}
                          className="min-h-[44px] rounded bg-[#0E1F3A] px-5 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C] disabled:opacity-50"
                        >
                          {importing
                            ? "Mengimpor..."
                            : `Import ${parsedRows.length} Soal ke Database`}
                        </button>
                      </div>
                      <div className="mt-3 max-h-60 overflow-auto rounded border border-[#0E1F3A]/15">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#EEF1F5] text-[#0E1F3A]">
                            <tr>
                              <th className="p-2.5">Kode</th>
                              <th className="p-2.5">Topik</th>
                              <th className="p-2.5">Pertanyaan</th>
                              <th className="p-2.5">Kunci</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#0E1F3A]/10">
                            {parsedRows.map((r) => (
                              <tr key={r.kode_soal}>
                                <td className="verita-tabular p-2.5 font-bold">{r.kode_soal}</td>
                                <td className="p-2.5">{r.topik_kode}</td>
                                <td className="p-2.5 line-clamp-1 max-w-md">{r.pertanyaan}</td>
                                <td className="p-2.5 font-bold text-[#2F5D8C]">{r.kunci}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
                  <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                    Soal Tersimpan ({questions.length})
                  </h2>
                  {questions.length === 0 ? (
                    <p className="mt-4 text-xs text-[#4A5568]">
                      Belum ada soal di database. Unduh template CSV di atas lalu unggah
                      untuk memulai import pertama.
                    </p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#0E1F3A]/15 text-[#4A5568]">
                          <tr>
                            <th className="py-2 pr-3">Kode</th>
                            <th className="py-2 pr-3">Topik</th>
                            <th className="py-2 pr-3">Pertanyaan</th>
                            <th className="py-2 pr-3">Kunci</th>
                            <th className="py-2 pr-3">Dasar Hukum</th>
                            <th className="py-2 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#0E1F3A]/10">
                          {questions.map((q) => (
                            <tr key={q.id}>
                              <td className="verita-tabular py-3 pr-3 font-bold text-[#0E1F3A]">
                                {q.kode_soal}
                              </td>
                              <td className="py-3 pr-3">{q.topics?.kode ?? "-"}</td>
                              <td className="py-3 pr-3 max-w-md truncate">{q.pertanyaan}</td>
                              <td className="py-3 pr-3 font-bold text-[#2F5D8C]">{q.kunci}</td>
                              <td className="py-3 pr-3 text-[#4A5568]">{q.dasar_hukum}</td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteQuestion(q.id)}
                                  className="rounded p-1.5 text-[#4A5568] hover:bg-[#EEF1F5] hover:text-[#0E1F3A]"
                                  title="Hapus soal"
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: KELOLA TRY OUT */}
            {activeTab === "tryout" && (
              <div className="mt-6 grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleCreateTryout}
                  className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 lg:col-span-5 space-y-4 h-fit"
                >
                  <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                    Buat Paket Try Out
                  </h2>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]">
                      Judul Try Out
                    </label>
                    <input
                      type="text"
                      required
                      value={toJudul}
                      onChange={(e) => setToJudul(e.target.value)}
                      placeholder="Contoh: Full Try Out #1 UKP Tingkat B"
                      className="mt-1.5 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs focus:border-[#2F5D8C] focus:bg-[#FAF9F6]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]">
                        Jenis
                      </label>
                      <select
                        value={toJenis}
                        onChange={(e) =>
                          setToJenis(e.target.value as "mini" | "full" | "latihan")
                        }
                        className="mt-1.5 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                      >
                        <option value="full">Full TO</option>
                        <option value="mini">Mini TO</option>
                        <option value="latihan">Latihan</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]">
                        Durasi (Menit)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={300}
                        value={toDurasi}
                        onChange={(e) => setToDurasi(Number(e.target.value))}
                        className="verita-tabular mt-1.5 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#0E1F3A]">
                    <input
                      type="checkbox"
                      checked={toFree}
                      onChange={(e) => setToFree(e.target.checked)}
                    />
                    Gratis untuk semua peserta
                  </label>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded bg-[#0E1F3A] py-2.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                    Buat Try Out Baru
                  </button>
                </form>

                <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 lg:col-span-7">
                  <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                    Daftar Try Out &amp; Kontrol Pembahasan
                  </h2>
                  <p className="mt-1 text-xs text-[#4A5568]">
                    Pembahasan terkunci secara default sampai periode Try Out berakhir.
                  </p>
                  {tryouts.length === 0 ? (
                    <p className="mt-4 text-xs text-[#4A5568]">Belum ada Try Out dibuat.</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {tryouts.map((t) => (
                        <div
                          key={t.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-4"
                        >
                          <div>
                            <p className="text-sm font-bold text-[#0E1F3A]">{t.judul}</p>
                            <p className="verita-tabular text-xs text-[#4A5568]">
                              {t.jenis.toUpperCase()} · {t.durasi_menit} menit · Passing
                              grade {t.passing_grade} · {t.is_free ? "Gratis" : "Akademi"}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleAttachAllQuestions(t)}
                              className="min-h-[40px] rounded border border-[#0E1F3A]/20 bg-[#FAF9F6] px-3 py-1.5 text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
                            >
                              Pasang Soal ({questions.length})
                            </button>
                            <Link
                              href={`/tryout/${t.slug}`}
                              className="inline-flex min-h-[40px] items-center rounded bg-[#0E1F3A] px-3 py-1.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                            >
                              Buka TO
                            </Link>
                            <button
                              type="button"
                              onClick={() => togglePembahasan(t)}
                              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                                t.pembahasan_terbuka
                                  ? "bg-[#2F5D8C] text-[#FAF9F6]"
                                  : "bg-[#C9A227] text-[#0E1F3A]"
                              }`}
                            >
                              {t.pembahasan_terbuka ? (
                                <>
                                  <Unlock className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                                  Terbuka
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                                  Terkunci
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: VERITA PUSTAKA & JADWAL LIVE */}
            {activeTab === "materi" && (
              <div className="mt-6 space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <form
                    onSubmit={handleCreateSession}
                    className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 space-y-3.5"
                  >
                    <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                      1. Tambah Sesi Live
                    </h2>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                          Sesi Ke
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={sesiNomor}
                          onChange={(e) => setSesiNomor(Number(e.target.value))}
                          className="verita-tabular mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                          Judul Sesi
                        </label>
                        <input
                          type="text"
                          required
                          value={sesiJudul}
                          onChange={(e) => setSesiJudul(e.target.value)}
                          placeholder="Contoh: KUP, PPSP, dan Peradilan Pajak"
                          className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                          Pengajar
                        </label>
                        <input
                          type="text"
                          value={sesiPengajar}
                          onChange={(e) => setSesiPengajar(e.target.value)}
                          placeholder="Nama pengajar"
                          className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                          Jadwal Live
                        </label>
                        <input
                          type="datetime-local"
                          value={sesiJadwal}
                          onChange={(e) => setSesiJadwal(e.target.value)}
                          className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                        Link Zoom / Teams (Opsional)
                      </label>
                      <input
                        type="url"
                        value={sesiZoom}
                        onChange={(e) => setSesiZoom(e.target.value)}
                        placeholder="https://zoom.us/j/..."
                        className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded bg-[#0E1F3A] py-2.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                      Simpan Sesi Live
                    </button>
                  </form>

                  <form
                    onSubmit={handleCreateMaterial}
                    className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 space-y-3.5"
                  >
                    <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                      2. Tambah Modul PDF / Video
                    </h2>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                        Pilih Sesi
                      </label>
                      <select
                        required
                        value={matSessionId}
                        onChange={(e) => setMatSessionId(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                      >
                        <option value="">-- Pilih sesi terlebih dahulu --</option>
                        {sessions.map((s) => (
                          <option key={s.id} value={s.id}>
                            Sesi {s.nomor_sesi}: {s.judul}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                          Judul Materi
                        </label>
                        <input
                          type="text"
                          required
                          value={matJudul}
                          onChange={(e) => setMatJudul(e.target.value)}
                          placeholder="Contoh: Modul 1 PPh Pasal 21 (PDF)"
                          className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                          Tipe
                        </label>
                        <select
                          value={matTipe}
                          onChange={(e) => setMatTipe(e.target.value as "video" | "pdf")}
                          className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                        >
                          <option value="video">Video (YouTube)</option>
                          <option value="pdf">Modul PDF</option>
                        </select>
                      </div>
                    </div>

                    {matTipe === "pdf" ? (
                      <div className="space-y-2.5">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                            Upload File PDF Langsung (Maks. 20 MB)
                          </label>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={(e) => setMatFile(e.target.files?.[0] ?? null)}
                            className="mt-1 block w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 py-2 text-xs text-[#0E1F3A] file:mr-3 file:rounded file:border-0 file:bg-[#0E1F3A] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#FAF9F6]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#4A5568]">
                            Atau tempel link PDF eksternal (opsional jika sudah upload)
                          </label>
                          <input
                            type="url"
                            value={matUrl}
                            onChange={(e) => setMatUrl(e.target.value)}
                            placeholder="https://..."
                            className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-[#0E1F3A]">
                          URL Video YouTube Unlisted
                        </label>
                        <input
                          type="url"
                          required
                          value={matUrl}
                          onChange={(e) => setMatUrl(e.target.value)}
                          placeholder="https://youtu.be/..."
                          className="mt-1 min-h-[42px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 text-xs"
                        />
                      </div>
                    )}

                    <label className="flex items-center gap-2 text-xs text-[#0E1F3A]">
                      <input
                        type="checkbox"
                        checked={matFree}
                        onChange={(e) => setMatFree(e.target.checked)}
                      />
                      Buka gratis untuk semua peserta (Pratinjau)
                    </label>
                    <button
                      type="submit"
                      disabled={matUploading}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded bg-[#2F5D8C] py-2.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#0E1F3A] disabled:opacity-60"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                      {matUploading ? "Mengunggah PDF..." : "Simpan Materi"}
                    </button>
                  </form>
                </div>

                <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                      Daftar Sesi &amp; Modul Tersimpan ({sessions.length} Sesi)
                    </h2>
                    <Link
                      href="/materi"
                      className="text-xs font-bold text-[#2F5D8C] underline"
                    >
                      Lihat Verita Pustaka (/materi)
                    </Link>
                  </div>
                  {sessions.length === 0 ? (
                    <p className="mt-4 text-xs text-[#4A5568]">
                      Belum ada sesi dibuat. Tambahkan Sesi 1 menggunakan form di atas.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {sessions.map((s) => {
                        const sesiMats = materials.filter((m) => m.session_id === s.id);
                        return (
                          <div
                            key={s.id}
                            className="rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-4 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-bold text-[#0E1F3A]">
                                Sesi {s.nomor_sesi}: {s.judul}
                              </p>
                              <span className="text-[#4A5568]">
                                Pengajar: {s.pengajar || "-"}
                              </span>
                            </div>
                            {sesiMats.length === 0 ? (
                              <p className="mt-2 text-[#4A5568]">
                                Belum ada video/PDF pada sesi ini.
                              </p>
                            ) : (
                              <ul className="mt-3 space-y-1.5">
                                {sesiMats.map((m) => (
                                  <li
                                    key={m.id}
                                    className="flex items-center justify-between rounded bg-[#FAF9F6] px-3 py-2"
                                  >
                                    <span className="inline-flex items-center gap-2 font-medium text-[#0E1F3A]">
                                      {m.tipe === "video" ? (
                                        <Video className="h-3.5 w-3.5 text-[#2F5D8C]" strokeWidth={1.8} />
                                      ) : (
                                        <FileText className="h-3.5 w-3.5 text-[#0E1F3A]" strokeWidth={1.8} />
                                      )}
                                      {m.judul}
                                      {m.is_free && (
                                        <span className="rounded bg-[#EEF1F5] px-1.5 py-0.5 text-[10px] font-bold text-[#2F5D8C]">
                                          GRATIS
                                        </span>
                                      )}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMaterial(m.id)}
                                      className="rounded p-1 text-[#4A5568] hover:bg-[#EEF1F5] hover:text-[#0E1F3A]"
                                      aria-label={`Hapus ${m.judul}`}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: VERIFIKASI PEMBAYARAN */}
            {activeTab === "pembayaran" && (
              <div className="mt-6 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
                <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                  Konfirmasi Pembayaran Peserta
                </h2>
                {payments.length === 0 ? (
                  <p className="mt-4 text-xs text-[#4A5568]">
                    Belum ada konfirmasi pembayaran masuk.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-4 text-xs"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0E1F3A]">
                            {p.packages?.nama || "Paket Verita Akademi"}
                          </p>
                          <p className="verita-tabular mt-0.5 text-[#4A5568]">
                            Nominal: Rp{p.nominal.toLocaleString("id-ID")} · {p.catatan || "-"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {p.status === "pending" ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleVerifyPayment(p, true)}
                                className="inline-flex min-h-[44px] items-center gap-1 rounded bg-[#2F5D8C] px-3 py-1.5 font-bold text-[#FAF9F6] hover:bg-[#0E1F3A]"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                                Setujui &amp; Aktifkan
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVerifyPayment(p, false)}
                                className="inline-flex min-h-[44px] items-center gap-1 rounded border border-[#0E1F3A]/25 bg-[#FAF9F6] px-3 py-1.5 font-bold text-[#0E1F3A] hover:bg-[#EEF1F5]"
                              >
                                <XCircle className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                                Tolak
                              </button>
                            </>
                          ) : (
                            <span
                              className={`rounded px-3 py-1 font-bold uppercase ${
                                p.status === "disetujui"
                                  ? "bg-[#2F5D8C] text-[#FAF9F6]"
                                  : "bg-[#C9A227] text-[#0E1F3A]"
                              }`}
                            >
                              {p.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
