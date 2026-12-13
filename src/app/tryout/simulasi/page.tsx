"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  Lock,
  MonitorCheck,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Save,
  Send,
  StickyNote,
  Table2,
  Wifi,
  X,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VeritaQualityStamp } from "@/components/VeritaLogo";
import {
  CatCalculatorPanel,
  CatNotePanel,
  CatReferenceModal,
  CatSpreadsheetModal,
} from "@/components/CatExamTools";
import { CAT_REFERENCES, type CatReferenceDoc } from "@/data/catReferences";
import { LAST_CONTENT_UPDATE } from "@/data/mockData";
import { createSupabaseBrowserClient } from "@/lib/supabase";

type Choice = "A" | "B" | "C" | "D";

interface CatQuestion {
  id: string;
  kode: string;
  topik: string;
  topik_kode: string;
  kesulitan: string;
  pertanyaan: string;
  opsi: Record<Choice, string>;
}

interface ReviewItem {
  id: string;
  kode: string;
  topik: string;
  pertanyaan: string;
  opsi: Record<Choice, string>;
  pilihan_user: Choice | null;
  kunci: Choice;
  pembahasan: string;
  dasar_hukum: string;
}

interface GradeResult {
  total: number;
  benar: number;
  skor: number;
  lulus: boolean;
  by_topic: { topik: string; total: number; benar: number }[];
  review: ReviewItem[];
}

interface TopicOption {
  kode: string;
  nama: string;
}

interface SavedCatSession {
  questions: CatQuestion[];
  answers: Record<string, Choice>;
  flagged: string[];
  startedAt: number;
  durationSec: number;
  topicLabel: string;
  noteText: string;
}

const PRESETS = [
  { count: 25, minutes: 45, label: "25 Soal · 45 Menit", desc: "Latihan fokus cepat" },
  { count: 50, minutes: 90, label: "50 Soal · 90 Menit", desc: "Simulasi tempo menengah" },
  {
    count: 100,
    minutes: 180,
    label: "100 Soal · 180 Menit",
    desc: "Format Penuh PMK 55/2026",
  },
];

const STORAGE_KEY = "verita_cat_ondemand_v1";

export default function SimulasiCatPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [topics, setTopics] = useState<TopicOption[]>([]);

  const [phase, setPhase] = useState<"setup" | "exam" | "result">("setup");
  const [selectedCount, setSelectedCount] = useState<number>(25);
  const [selectedTopic, setSelectedTopic] = useState<string>("ALL");
  const [deviceCheckMsg, setDeviceCheckMsg] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Exam state
  const [questions, setQuestions] = useState<CatQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Choice>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [durationSec, setDurationSec] = useState<number>(45 * 60);
  const [remainingSec, setRemainingSec] = useState<number>(45 * 60);
  const [topicLabel, setTopicLabel] = useState("Semua Topik UKP");
  const [lastSavedLabel, setLastSavedLabel] = useState<string>("Tersimpan otomatis");
  const [savedResume, setSavedResume] = useState<SavedCatSession | null>(null);

  // Panels & tools
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState<"none" | "ref" | "nav">("none");
  const [showCalc, setShowCalc] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [showSheet, setShowSheet] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [sheetCells, setSheetCells] = useState<Record<string, string>>({});
  const [activeRef, setActiveRef] = useState<CatReferenceDoc | null>(null);
  const [showConfirmFinish, setShowConfirmFinish] = useState(false);

  // Result state
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);

  useEffect(() => {
    async function init() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setAuthLoading(false);
        return;
      }

      const [userRes, topicsRes] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("topics").select("kode, nama").order("urutan"),
      ]);

      if (topicsRes.data) setTopics(topicsRes.data);

      const sbUser = userRes.data.user;
      if (sbUser) {
        setIsLoggedIn(true);
        const [{ data: profile }, { data: enrollment }] = await Promise.all([
          supabase.from("profiles").select("role").eq("id", sbUser.id).maybeSingle(),
          supabase
            .from("enrollments")
            .select("id")
            .eq("user_id", sbUser.id)
            .eq("status", "aktif")
            .gt("berakhir", new Date().toISOString())
            .limit(1)
            .maybeSingle(),
        ]);

        const isStaff = profile?.role === "admin" || profile?.role === "pengajar";
        setHasAccess(Boolean(enrollment) || isStaff);
      }

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedCatSession;
          if (parsed?.questions?.length > 0 && parsed.startedAt) {
            const elapsed = Math.floor((Date.now() - parsed.startedAt) / 1000);
            if (parsed.durationSec - elapsed > 0) {
              setSavedResume(parsed);
            } else {
              localStorage.removeItem(STORAGE_KEY);
            }
          }
        }
      } catch {
        // Abaikan storage korup
      }

      setAuthLoading(false);
    }
    init();
  }, []);

  const persistLocal = useCallback(
    (
      nextAnswers: Record<string, Choice>,
      nextFlagged: Set<string>,
      nextNote: string,
      qs = questions,
      sAt = startedAt,
      dSec = durationSec,
      tLabel = topicLabel
    ) => {
      if (!sAt || qs.length === 0) return;
      try {
        const payload: SavedCatSession = {
          questions: qs,
          answers: nextAnswers,
          flagged: Array.from(nextFlagged),
          startedAt: sAt,
          durationSec: dSec,
          topicLabel: tLabel,
          noteText: nextNote,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        const now = new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        });
        setLastSavedLabel(`Tersimpan ${now}`);
      } catch {
        // Abaikan
      }
    },
    [durationSec, questions, startedAt, topicLabel]
  );

  const handleGradeExam = useCallback(async () => {
    if (submitting || questions.length === 0) return;
    setSubmitting(true);
    setShowConfirmFinish(false);
    setErrorMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setSubmitting(false);
      setErrorMsg("Koneksi database belum aktif.");
      return;
    }

    const { data, error } = await supabase.rpc("grade_ondemand_tryout", {
      p_question_ids: questions.map((q) => q.id),
      p_answers: answers,
    });

    setSubmitting(false);

    if (error || data?.error) {
      setErrorMsg(
        error?.message ||
          data?.error ||
          "Gagal menilai jawaban. Pastikan RPC ondemand_rpc.sql sudah dijalankan di Supabase."
      );
      return;
    }

    localStorage.removeItem(STORAGE_KEY);
    setSavedResume(null);
    setGradeResult(data as GradeResult);
    setShowCalc(false);
    setShowNote(false);
    setShowSheet(false);
    setActiveRef(null);
    setMobileDrawer("none");
    setPhase("result");
  }, [answers, questions, submitting]);

  useEffect(() => {
    if (phase !== "exam" || !startedAt) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const left = Math.max(0, durationSec - elapsed);
      setRemainingSec(left);
      if (left <= 0) {
        clearInterval(interval);
        handleGradeExam();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [durationSec, handleGradeExam, phase, startedAt]);

  function handleDeviceCheck() {
    const online = typeof navigator !== "undefined" ? navigator.onLine : true;
    const width = typeof window !== "undefined" ? window.innerWidth : 0;
    setDeviceCheckMsg(
      online
        ? `Perangkat siap: koneksi aktif, layar terdeteksi ${width}px, penyimpanan lokal siap.`
        : "Perhatian: koneksi internet sedang tidak terdeteksi."
    );
  }

  function handleResumeSaved() {
    if (!savedResume) return;
    const elapsed = Math.floor((Date.now() - savedResume.startedAt) / 1000);
    const left = Math.max(1, savedResume.durationSec - elapsed);
    setQuestions(savedResume.questions);
    setAnswers(savedResume.answers || {});
    setFlagged(new Set(savedResume.flagged || []));
    setStartedAt(savedResume.startedAt);
    setDurationSec(savedResume.durationSec);
    setRemainingSec(left);
    setTopicLabel(savedResume.topicLabel || "Semua Topik UKP");
    setNoteText(savedResume.noteText || "");
    setCurrentIdx(0);
    setPhase("exam");
  }

  async function handleStartNew() {
    setErrorMsg(null);
    setStarting(true);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setStarting(false);
      setErrorMsg("Koneksi Supabase belum aktif.");
      return;
    }

    const { data, error } = await supabase.rpc("start_ondemand_tryout", {
      p_count: selectedCount,
      p_topic_kode: selectedTopic,
    });

    setStarting(false);

    if (error) {
      setErrorMsg(
        `Gagal memulai simulasi (${error.message}). Pastikan skrip supabase/ondemand_rpc.sql sudah dijalankan di Supabase SQL Editor.`
      );
      return;
    }

    if (data?.error) {
      setErrorMsg(data.error);
      return;
    }

    const qs = (data?.questions as CatQuestion[]) || [];
    if (qs.length === 0) {
      setErrorMsg("Belum ada soal tersedia pada topik yang dipilih.");
      return;
    }

    const preset = PRESETS.find((p) => p.count === selectedCount) ?? PRESETS[0];
    const computedDurationSec = Math.max(5, Math.round((qs.length / preset.count) * preset.minutes)) * 60;
    const now = Date.now();
    const tName =
      selectedTopic === "ALL"
        ? "Semua Topik UKP"
        : topics.find((t) => t.kode === selectedTopic)?.nama || selectedTopic;

    setQuestions(qs);
    setAnswers({});
    setFlagged(new Set());
    setCurrentIdx(0);
    setStartedAt(now);
    setDurationSec(computedDurationSec);
    setRemainingSec(computedDurationSec);
    setTopicLabel(tName);
    setNoteText("");
    setSheetCells({});
    setGradeResult(null);
    setSavedResume(null);
    persistLocal({}, new Set(), "", qs, now, computedDurationSec, tName);
    setPhase("exam");
  }

  function handleSelectAnswer(qId: string, choice: Choice) {
    const next = { ...answers, [qId]: choice };
    setAnswers(next);
    persistLocal(next, flagged, noteText);
  }

  function handleToggleFlag(qId: string) {
    const next = new Set(flagged);
    if (next.has(qId)) next.delete(qId);
    else next.add(qId);
    setFlagged(next);
    persistLocal(answers, next, noteText);
  }

  function formatTimer(sec: number) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = Math.max(0, questions.length - answeredCount);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A] overflow-x-clip">
      {phase !== "exam" && <Navbar />}

      {/* ==================== LOADING & ACCESS GUARD ==================== */}
      {phase === "setup" && authLoading && (
        <main id="main-content" className="mx-auto max-w-4xl px-5 py-14 flex-1 w-full">
          <div className="border border-[#0E1F3A]/20 bg-[#EEF1F5] p-8 text-center text-sm text-[#4A5568]">
            Memeriksa status akses Try Out CAT On-Demand...
          </div>
        </main>
      )}

      {phase === "setup" && !authLoading && !hasAccess && (
        <main id="main-content" className="mx-auto max-w-3xl px-5 py-12 flex-1 w-full">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2F5D8C] hover:text-[#0E1F3A]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            Kembali ke Dashboard
          </Link>

          <div className="mt-4 border border-[#0E1F3A]/20 border-l-4 border-l-[#C9A227] bg-[#EEF1F5] p-7 sm:p-9">
            <Lock className="h-8 w-8 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
              Tingkat 01+ · Ruang Latih Verita Akademi
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-[#0E1F3A] sm:text-3xl">
              Try Out CAT On-Demand Khusus Anggota Aktif
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#4A5568]">
              Simulasi CAT 3-panel dengan variasi soal acak kapan saja, kalkulator,
              catatan cepat, mini spreadsheet, dan referensi peraturan terbuka mulai dari
              paket <strong className="text-[#0E1F3A]">Ruang Latih (Tingkat 01)</strong>.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!isLoggedIn ? (
                <Link
                  href="/login"
                  className="inline-flex min-h-[46px] items-center rounded-[2px] bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#FAF9F6] hover:bg-[#2F5D8C]"
                >
                  Masuk Akun Verita
                </Link>
              ) : (
                <Link
                  href="/paket?pilih=tryout-only"
                  className="inline-flex min-h-[46px] items-center rounded-[2px] bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#FAF9F6] hover:bg-[#2F5D8C]"
                >
                  Aktifkan Ruang Latih
                </Link>
              )}
              <Link
                href="/tryout/mini-gratis"
                className="inline-flex min-h-[46px] items-center rounded-[2px] border border-[#0E1F3A]/25 bg-[#FAF9F6] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#0E1F3A] hover:bg-[#EEF1F5]"
              >
                Coba Mini TO Gratis
              </Link>
            </div>
          </div>
        </main>
      )}

      {/* ==================== LAYAR 1: PRA-UJIAN & KONFIGURASI ==================== */}
      {phase === "setup" && !authLoading && hasAccess && (
        <main id="main-content" className="mx-auto max-w-5xl px-5 py-8 flex-1 w-full">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2F5D8C] hover:text-[#0E1F3A]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              Kembali ke Dashboard
            </Link>
            <button
              type="button"
              onClick={handleDeviceCheck}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[#0E1F3A]/20 bg-[#EEF1F5] px-4 py-2 text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
            >
              <MonitorCheck className="h-4 w-4 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
              Cek Perangkat
            </button>
          </div>

          {deviceCheckMsg && (
            <div
              role="status"
              className="mt-3 border border-[#0E1F3A]/15 border-l-4 border-l-[#2F5D8C] bg-[#EEF1F5] px-4 py-3 text-xs font-semibold text-[#0E1F3A]"
            >
              {deviceCheckMsg}
            </div>
          )}

          {savedResume && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#0E1F3A]/20 border-l-4 border-l-[#C9A227] bg-[#EEF1F5] p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#2F5D8C]">
                  Sesi Tersimpan Ditemukan
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#0E1F3A]">
                  {savedResume.questions.length} Soal · {savedResume.topicLabel} (Terjawab{" "}
                  {Object.keys(savedResume.answers || {}).length})
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleResumeSaved}
                  className="min-h-[42px] rounded-[2px] bg-[#0E1F3A] px-4 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                >
                  Lanjutkan Sesi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(STORAGE_KEY);
                    setSavedResume(null);
                  }}
                  className="min-h-[42px] rounded-[2px] border border-[#0E1F3A]/25 bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
                >
                  Buang Sesi
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            {/* KOLOM KIRI: TATA TERTIB & INTEGRITAS */}
            <section className="border border-[#0E1F3A]/20 bg-[#FAF9F6] p-6 lg:col-span-5">
              <span className="verita-gold-rule" aria-hidden="true" />
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
                Ruang Latih · CAT On-Demand
              </p>
              <h1 className="mt-1.5 font-serif text-2xl font-bold text-[#0E1F3A]">
                Persetujuan Integritas &amp; Tata Tertib
              </h1>
              <ol className="mt-4 list-decimal space-y-2.5 pl-4 text-xs leading-relaxed text-[#4A5568]">
                <li>
                  Kerjakan simulasi secara mandiri tanpa bantuan pihak lain agar hasil
                  pemetaan penguasaan materi mencerminkan kesiapan aktual.
                </li>
                <li>
                  Manfaatkan alat bantu resmi di dalam ruang ujian:{" "}
                  <strong className="text-[#0E1F3A]">
                    Kalkulator, Catatan Cepat, Mini Spreadsheet, dan Referensi Peraturan
                  </strong>
                  .
                </li>
                <li>
                  Soal ditarik secara acak dari bank soal Verita setiap kali sesi baru
                  dimulai; kunci jawaban dan pembahasan hanya tampil setelah Anda menekan{" "}
                  <strong className="text-[#0E1F3A]">Kirim &amp; Selesai</strong>.
                </li>
                <li>
                  Dilarang menyebarluaskan tangkapan layar soal atau pembahasan di luar
                  keanggotaan Verita Indonesia.
                </li>
              </ol>
              <div className="mt-5 border-t border-[#0E1F3A]/12 pt-4">
                <VeritaQualityStamp
                  dasar="PMK Nomor 55 Tahun 2026"
                  pembaruan={LAST_CONTENT_UPDATE}
                />
              </div>
            </section>

            {/* KOLOM KANAN: KONFIGURASI SIMULASI */}
            <section className="border border-[#0E1F3A]/20 bg-[#EEF1F5] p-6 lg:col-span-7">
              <h2 className="font-serif text-xl font-bold text-[#0E1F3A]">
                Konfigurasi Simulasi Kapan Saja
              </h2>
              <p className="mt-1 text-xs text-[#4A5568]">
                Pilih jumlah soal dan cakupan topik yang ingin Anda latih hari ini.
              </p>

              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#0E1F3A]">
                  1. Pilih Skala Soal &amp; Durasi
                </p>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {PRESETS.map((p) => {
                    const active = selectedCount === p.count;
                    return (
                      <button
                        key={p.count}
                        type="button"
                        onClick={() => setSelectedCount(p.count)}
                        className={`min-h-[78px] rounded-[2px] border p-3.5 text-left transition-colors duration-150 ${
                          active
                            ? "border-2 border-[#0E1F3A] bg-[#0E1F3A] text-[#FAF9F6]"
                            : "border-[#0E1F3A]/20 bg-[#FAF9F6] text-[#0E1F3A] hover:border-[#2F5D8C]"
                        }`}
                      >
                        <p className="verita-tabular text-sm font-bold">{p.label}</p>
                        <p
                          className={`mt-1 text-[11px] ${
                            active ? "text-[#C9A227]" : "text-[#4A5568]"
                          }`}
                        >
                          {p.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="simulasi-topik"
                  className="block text-xs font-bold uppercase tracking-[0.1em] text-[#0E1F3A]"
                >
                  2. Cakupan Topik Soal
                </label>
                <select
                  id="simulasi-topik"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="mt-2 min-h-[46px] w-full rounded-[2px] border border-[#0E1F3A]/25 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#0E1F3A] focus:border-[#2F5D8C]"
                >
                  <option value="ALL">Semua Topik UKP (Campuran Acak Proporsional)</option>
                  {topics.map((t) => (
                    <option key={t.kode} value={t.kode}>
                      Fokus {t.kode} — {t.nama}
                    </option>
                  ))}
                </select>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-4 border border-[#0E1F3A]/20 border-l-4 border-l-[#C9A227] bg-[#FAF9F6] p-3.5 text-xs font-semibold text-[#0E1F3A]"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={starting}
                onClick={handleStartNew}
                className="mt-6 min-h-[50px] w-full rounded-[2px] bg-[#0E1F3A] py-3.5 text-sm font-bold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#2F5D8C] active:scale-[0.98] disabled:opacity-60"
              >
                {starting
                  ? "Menyiapkan Soal Acak dari Server..."
                  : "Mulai Simulasi CAT Sekarang"}
              </button>
            </section>
          </div>
        </main>
      )}

      {/* ==================== LAYAR 2: RUANG UJIAN CAT 3-PANEL ==================== */}
      {phase === "exam" && currentQ && (
        <div className="flex min-h-screen flex-col bg-[#EEF1F5]">
          {/* TOPBAR UJIAN NAVY VERITA */}
          <header className="sticky top-0 z-40 border-b border-[#EEF1F5]/15 bg-[#0E1F3A] px-4 py-2.5 text-[#FAF9F6]">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9A227]">
                  Verita Akademi · Simulasi CAT On-Demand
                </p>
                <p className="truncate font-serif text-sm font-bold sm:text-base">
                  {topicLabel} ({questions.length} Soal)
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Mobile drawer buttons */}
                <button
                  type="button"
                  onClick={() =>
                    setMobileDrawer((d) => (d === "ref" ? "none" : "ref"))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-[#EEF1F5]/25 px-2.5 py-1.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#2F5D8C] lg:hidden"
                >
                  <BookOpen className="h-4 w-4 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
                  <span>Ref</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMobileDrawer((d) => (d === "nav" ? "none" : "nav"))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] border border-[#EEF1F5]/25 px-2.5 py-1.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#2F5D8C] lg:hidden"
                >
                  <LayoutGrid className="h-4 w-4 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
                  <span className="verita-tabular">
                    {answeredCount}/{questions.length}
                  </span>
                </button>

                <div
                  aria-label={`Sisa waktu ${formatTimer(remainingSec)}`}
                  className={`verita-tabular inline-flex min-h-[40px] items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-xs font-bold sm:text-sm ${
                    remainingSec <= 300
                      ? "bg-[#C9A227] text-[#0E1F3A]"
                      : "border border-[#EEF1F5]/25 bg-[#0E1F3A] text-[#FAF9F6]"
                  }`}
                >
                  <Clock className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  {formatTimer(remainingSec)}
                </div>

                <span
                  title="Koneksi stabil"
                  className="hidden items-center gap-1 text-[11px] text-[#EEF1F5]/80 sm:inline-flex"
                >
                  <Wifi className="h-3.5 w-3.5 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
                  {lastSavedLabel}
                </span>
              </div>
            </div>
          </header>

          {/* WORKSPACE 3-PANEL */}
          <div className="mx-auto grid w-full max-w-[1440px] flex-1 gap-4 p-4 lg:grid-cols-12">
            {/* PANEL KIRI: REFERENSI PERATURAN (DESKTOP) */}
            {showLeftPanel && (
              <aside className="hidden border border-[#0E1F3A]/20 bg-[#FAF9F6] lg:col-span-3 lg:flex lg:flex-col">
                <div className="border-b border-[#0E1F3A]/15 bg-[#EEF1F5] px-4 py-3">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0E1F3A]">
                    Referensi Peraturan
                  </p>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-xs leading-relaxed text-[#4A5568]">
                    Klik rujukan di bawah ini untuk membuka ringkasan pasal resmi tanpa
                    menghentikan waktu ujian.
                  </p>
                  <ul className="divide-y divide-[#0E1F3A]/12 border-y border-[#0E1F3A]/15">
                    {CAT_REFERENCES.map((ref) => (
                      <li key={ref.id}>
                        <button
                          type="button"
                          onClick={() => setActiveRef(ref)}
                          className="flex min-h-[48px] w-full items-start gap-2.5 py-2.5 text-left text-xs font-semibold text-[#0E1F3A] hover:text-[#2F5D8C]"
                        >
                          <BookOpen
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D8C]"
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                          <span>
                            <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#2F5D8C]">
                              {ref.kode}
                            </span>
                            {ref.judul}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}

            {/* PANEL TENGAH: SOAL & TOOLBAR ALAT BANTU */}
            <main
              id="main-content"
              className={`flex flex-col justify-between border border-[#0E1F3A]/20 bg-[#FAF9F6] ${
                showLeftPanel ? "lg:col-span-6" : "lg:col-span-9"
              }`}
            >
              <div>
                {/* TOOLBAR SOAL + ALAT BANTU */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E1F3A]/15 bg-[#EEF1F5] px-4 py-2.5 sm:px-5">
                  <div className="flex items-center gap-2">
                    <span className="verita-tabular bg-[#0E1F3A] px-2.5 py-1 text-xs font-bold text-[#FAF9F6]">
                      Soal {currentIdx + 1} / {questions.length}
                    </span>
                    <span className="text-xs font-semibold text-[#2F5D8C]">
                      {currentQ.topik}
                    </span>
                  </div>

                  <div
                    role="toolbar"
                    aria-label="Alat bantu ruang ujian CAT"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => setShowSheet(true)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[#0E1F3A]/20 bg-[#FAF9F6] px-2.5 py-1 text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
                    >
                      <Table2 className="h-3.5 w-3.5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                      <span>Sheet</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNote((v) => !v)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-xs font-bold ${
                        showNote
                          ? "border-[#0E1F3A] bg-[#0E1F3A] text-[#FAF9F6]"
                          : "border-[#0E1F3A]/20 bg-[#FAF9F6] text-[#0E1F3A] hover:border-[#2F5D8C]"
                      }`}
                    >
                      <StickyNote className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                      <span>Note</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCalc((v) => !v)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-xs font-bold ${
                        showCalc
                          ? "border-[#0E1F3A] bg-[#0E1F3A] text-[#FAF9F6]"
                          : "border-[#0E1F3A]/20 bg-[#FAF9F6] text-[#0E1F3A] hover:border-[#2F5D8C]"
                      }`}
                    >
                      <Calculator className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                      <span>Calc</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLeftPanel((v) => !v)}
                      aria-label={showLeftPanel ? "Sembunyikan panel referensi" : "Tampilkan panel referensi"}
                      className="hidden min-h-[38px] items-center justify-center rounded-[2px] border border-[#0E1F3A]/20 bg-[#FAF9F6] px-2.5 text-[#0E1F3A] hover:border-[#2F5D8C] lg:inline-flex"
                    >
                      {showLeftPanel ? (
                        <PanelLeftClose className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                      ) : (
                        <PanelLeftOpen className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {/* ISI SOAL */}
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between text-xs text-[#4A5568]">
                    <span className="verita-tabular font-bold text-[#2F5D8C]">
                      Kode: {currentQ.kode}
                    </span>
                    <span>Tingkat: {currentQ.kesulitan}</span>
                  </div>

                  <p className="mt-4 max-w-[70ch] text-base font-medium leading-relaxed text-[#0E1F3A]">
                    {currentQ.pertanyaan}
                  </p>

                  <div className="mt-6 space-y-2.5" role="radiogroup" aria-label="Pilihan jawaban">
                    {(["A", "B", "C", "D"] as Choice[]).map((key) => {
                      const selected = answers[currentQ.id] === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => handleSelectAnswer(currentQ.id, key)}
                          className={`flex min-h-[52px] w-full items-start gap-3.5 rounded-[2px] border p-3.5 text-left text-sm transition-colors duration-150 ${
                            selected
                              ? "border-2 border-[#0E1F3A] bg-[#EEF1F5]"
                              : "border-[#0E1F3A]/15 bg-[#FAF9F6] hover:border-[#2F5D8C] hover:bg-[#EEF1F5]/50"
                          }`}
                        >
                          <span
                            className={`verita-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-xs font-bold ${
                              selected
                                ? "bg-[#0E1F3A] text-[#FAF9F6]"
                                : "bg-[#EEF1F5] text-[#2F5D8C]"
                            }`}
                          >
                            {key}
                          </span>
                          <span className="pt-0.5 leading-relaxed text-[#0E1F3A]">
                            {currentQ.opsi[key]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="mt-4 border-l-4 border-[#C9A227] bg-[#EEF1F5] p-3 text-xs font-semibold text-[#0E1F3A]"
                    >
                      {errorMsg}
                    </div>
                  )}
                </div>
              </div>

              {/* FOOTER NAVIGASI SOAL */}
              <div className="grid grid-cols-2 gap-2.5 border-t border-[#0E1F3A]/15 bg-[#EEF1F5]/50 p-4 sm:flex sm:items-center sm:justify-between sm:px-6">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[#0E1F3A]/25 bg-[#FAF9F6] px-4 py-2 text-xs font-bold text-[#0E1F3A] hover:bg-[#EEF1F5] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  Sebelumnya
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (currentIdx < questions.length - 1) {
                      setCurrentIdx((i) => i + 1);
                    } else {
                      setShowConfirmFinish(true);
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] bg-[#0E1F3A] px-4 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C] sm:order-3"
                >
                  {currentIdx === questions.length - 1 ? "Kirim & Selesai" : "Selanjutnya"}
                  <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleFlag(currentQ.id)}
                  className={`col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] border px-4 py-2 text-xs font-bold sm:order-2 sm:col-span-1 ${
                    flagged.has(currentQ.id)
                      ? "border-[#C9A227] bg-[#C9A227] text-[#0E1F3A]"
                      : "border-[#0E1F3A]/25 bg-[#FAF9F6] text-[#0E1F3A] hover:bg-[#EEF1F5]"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  {flagged.has(currentQ.id) ? "Ditandai Ragu-Ragu" : "Tandai Ragu-Ragu"}
                </button>
              </div>
            </main>

            {/* PANEL KANAN: NAVIGASI NOMOR & STATISTIK (DESKTOP) */}
            <aside className="hidden border border-[#0E1F3A]/20 bg-[#FAF9F6] lg:col-span-3 lg:flex lg:flex-col">
              <div className="border-b border-[#0E1F3A]/15 bg-[#EEF1F5] px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0E1F3A]">
                  Navigasi Nomor Soal
                </p>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="grid max-h-[340px] grid-cols-5 gap-1.5 overflow-y-auto pr-1">
                    {questions.map((q, idx) => {
                      const isAns = Boolean(answers[q.id]);
                      const isFlag = flagged.has(q.id);
                      const isCur = idx === currentIdx;
                      let cls = "border-[#0E1F3A]/20 bg-[#FAF9F6] text-[#0E1F3A]";
                      if (isFlag) cls = "border-[#C9A227] bg-[#C9A227] text-[#0E1F3A]";
                      else if (isAns) cls = "border-[#2F5D8C] bg-[#2F5D8C] text-[#FAF9F6]";

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIdx(idx)}
                          className={`verita-tabular flex h-10 items-center justify-center rounded-[2px] border text-xs font-bold ${cls} ${
                            isCur ? "ring-2 ring-[#0E1F3A] ring-offset-1" : ""
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <dl className="mt-5 grid grid-cols-3 gap-2 border-y border-[#0E1F3A]/15 py-3 text-center text-xs">
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-[#4A5568]">Terjawab</dt>
                      <dd className="verita-tabular mt-0.5 text-base font-bold text-[#2F5D8C]">
                        {answeredCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-[#4A5568]">Belum</dt>
                      <dd className="verita-tabular mt-0.5 text-base font-bold text-[#0E1F3A]">
                        {unansweredCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-[#4A5568]">Ditandai</dt>
                      <dd className="verita-tabular mt-0.5 text-base font-bold text-[#0E1F3A]">
                        {flagged.size}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 space-y-2">
                  <button
                    type="button"
                    onClick={() => persistLocal(answers, flagged, noteText)}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-[2px] border border-[#0E1F3A]/25 bg-[#EEF1F5] px-4 py-2 text-xs font-bold text-[#0E1F3A] hover:border-[#2F5D8C]"
                  >
                    <Save className="h-3.5 w-3.5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                    Simpan Sementara
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfirmFinish(true)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#0E1F3A] px-4 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                  >
                    <Send className="h-3.5 w-3.5 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
                    Kirim &amp; Selesai
                  </button>
                </div>
              </div>
            </aside>
          </div>

          {/* MOBILE DRAWERS (REFERENSI / NAVIGASI) */}
          {mobileDrawer !== "none" && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 flex bg-[#0E1F3A]/60 lg:hidden"
            >
              <div
                className={`flex h-full w-[86vw] max-w-[340px] flex-col bg-[#FAF9F6] ${
                  mobileDrawer === "nav" ? "ml-auto" : ""
                }`}
              >
                <div className="flex items-center justify-between bg-[#0E1F3A] px-4 py-3 text-[#FAF9F6]">
                  <span className="text-xs font-bold uppercase tracking-[0.12em]">
                    {mobileDrawer === "ref" ? "Referensi Peraturan" : "Navigasi Nomor Soal"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawer("none")}
                    aria-label="Tutup panel"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] hover:bg-[#2F5D8C]"
                  >
                    <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>

                {mobileDrawer === "ref" ? (
                  <div className="overflow-y-auto p-4 space-y-2">
                    {CAT_REFERENCES.map((ref) => (
                      <button
                        key={ref.id}
                        type="button"
                        onClick={() => {
                          setMobileDrawer("none");
                          setActiveRef(ref);
                        }}
                        className="flex min-h-[48px] w-full items-start gap-2.5 border border-[#0E1F3A]/15 bg-[#EEF1F5] p-3 text-left text-xs font-semibold text-[#0E1F3A]"
                      >
                        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                        <span>{ref.judul}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4">
                    <div className="grid grid-cols-5 gap-1.5">
                      {questions.map((q, idx) => {
                        const isAns = Boolean(answers[q.id]);
                        const isFlag = flagged.has(q.id);
                        const isCur = idx === currentIdx;
                        let cls = "border-[#0E1F3A]/20 bg-[#FAF9F6] text-[#0E1F3A]";
                        if (isFlag) cls = "border-[#C9A227] bg-[#C9A227] text-[#0E1F3A]";
                        else if (isAns) cls = "border-[#2F5D8C] bg-[#2F5D8C] text-[#FAF9F6]";
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              setCurrentIdx(idx);
                              setMobileDrawer("none");
                            }}
                            className={`verita-tabular flex h-11 items-center justify-center rounded-[2px] border text-xs font-bold ${cls} ${
                              isCur ? "ring-2 ring-[#0E1F3A]" : ""
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 space-y-2 border-t border-[#0E1F3A]/15 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          persistLocal(answers, flagged, noteText);
                          setMobileDrawer("none");
                        }}
                        className="min-h-[44px] w-full rounded-[2px] border border-[#0E1F3A]/25 bg-[#EEF1F5] text-xs font-bold text-[#0E1F3A]"
                      >
                        Simpan Sementara
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileDrawer("none");
                          setShowConfirmFinish(true);
                        }}
                        className="min-h-[44px] w-full rounded-[2px] bg-[#0E1F3A] text-xs font-bold text-[#FAF9F6]"
                      >
                        Kirim &amp; Selesai
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ALAT BANTU MENGAMBANG & MODAL */}
          {showCalc && <CatCalculatorPanel onClose={() => setShowCalc(false)} />}
          {showNote && (
            <CatNotePanel
              value={noteText}
              onChange={(val) => {
                setNoteText(val);
                persistLocal(answers, flagged, val);
              }}
              onClose={() => setShowNote(false)}
            />
          )}
          {showSheet && (
            <CatSpreadsheetModal
              cells={sheetCells}
              onChangeCells={setSheetCells}
              onClose={() => setShowSheet(false)}
            />
          )}
          {activeRef && (
            <CatReferenceModal doc={activeRef} onClose={() => setActiveRef(null)} />
          )}

          {/* MODAL KONFIRMASI SELESAI */}
          {showConfirmFinish && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Konfirmasi Kirim Jawaban"
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1F3A]/60 p-4"
            >
              <div className="w-full max-w-md border border-[#0E1F3A] bg-[#FAF9F6] p-6">
                <h2 className="font-serif text-xl font-bold text-[#0E1F3A]">
                  Kirim &amp; Akhiri Simulasi?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
                  Anda telah menjawab{" "}
                  <strong className="verita-tabular text-[#0E1F3A]">
                    {answeredCount} dari {questions.length} soal
                  </strong>
                  {unansweredCount > 0
                    ? ` (masih ada ${unansweredCount} soal kosong).`
                    : "."}{" "}
                  Setelah dikirim, skor dihitung di server dan pembahasan lengkap akan
                  terbuka.
                </p>
                <div className="mt-6 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowConfirmFinish(false)}
                    className="min-h-[44px] rounded-[2px] border border-[#0E1F3A]/25 px-4 py-2 text-xs font-bold text-[#0E1F3A] hover:bg-[#EEF1F5]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleGradeExam}
                    className="min-h-[44px] rounded-[2px] bg-[#0E1F3A] px-5 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C] disabled:opacity-60"
                  >
                    {submitting ? "Menilai..." : "Ya, Kirim Jawaban"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== LAYAR 3: HASIL & PEMBAHASAN ==================== */}
      {phase === "result" && gradeResult && (
        <main id="main-content" className="mx-auto max-w-5xl px-5 py-10 flex-1 w-full space-y-6">
          <div className="verita-ledger-dark p-7 text-[#FAF9F6]">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-5">
                <div className="bg-[#C9A227] px-5 py-4 text-center text-[#0E1F3A]">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em]">
                    Skor Akhir
                  </span>
                  <span className="verita-tabular mt-0.5 block font-serif text-3xl font-bold">
                    {gradeResult.skor}
                  </span>
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#C9A227]">
                    {gradeResult.lulus ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        Lulus Passing Grade (≥ 60)
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        Belum Mencapai Passing Grade (60)
                      </>
                    )}
                  </p>
                  <h1 className="mt-1 font-serif text-2xl font-bold">
                    Hasil Simulasi CAT On-Demand
                  </h1>
                  <p className="mt-1 text-sm text-[#EEF1F5]/85">
                    Benar{" "}
                    <strong className="verita-tabular text-[#FAF9F6]">
                      {gradeResult.benar} dari {gradeResult.total} soal
                    </strong>{" "}
                    · {topicLabel}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPhase("setup");
                    setGradeResult(null);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[#C9A227] px-5 py-2.5 text-xs font-bold text-[#0E1F3A] hover:bg-[#FAF9F6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  Mulai Simulasi Baru (Soal Acak)
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[44px] items-center rounded-[2px] border border-[#EEF1F5]/30 px-4 py-2.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
                >
                  Dashboard
                </Link>
              </div>
            </div>
          </div>

          {/* ANALISIS PER TOPIK */}
          <section className="border border-[#0E1F3A]/20 bg-[#FAF9F6] p-6">
            <h2 className="font-serif text-lg font-bold text-[#0E1F3A]">
              Analisis Penguasaan per Topik
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {gradeResult.by_topic.map((t) => {
                const pct = t.total > 0 ? Math.round((t.benar / t.total) * 100) : 0;
                const weak = pct < 60;
                return (
                  <div key={t.topik} className="border border-[#0E1F3A]/12 bg-[#EEF1F5]/60 p-3.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="flex items-center gap-1.5 text-[#0E1F3A]">
                        {t.topik}
                        {weak && (
                          <AlertTriangle className="h-3.5 w-3.5 text-[#0E1F3A]" strokeWidth={1.8} aria-hidden="true" />
                        )}
                      </span>
                      <span className="verita-tabular text-[#2F5D8C]">
                        {t.benar}/{t.total} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full bg-[#FAF9F6]">
                      <div
                        className={`h-full ${weak ? "bg-[#C9A227]" : "bg-[#2F5D8C]"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* PEMBAHASAN LENGKAP */}
          <section className="border border-[#0E1F3A]/20 bg-[#FAF9F6] p-6">
            <h2 className="font-serif text-lg font-bold text-[#0E1F3A]">
              Pembahasan Lengkap &amp; Rujukan Regulasi
            </h2>
            <div className="mt-5 divide-y divide-[#0E1F3A]/15">
              {gradeResult.review.map((r, idx) => {
                const isRight = r.pilihan_user === r.kunci;
                return (
                  <article key={r.id} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="verita-tabular text-xs font-bold text-[#2F5D8C]">
                        #{idx + 1} · {r.kode} ({r.topik})
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-xs font-bold ${
                          isRight
                            ? "bg-[#2F5D8C] text-[#FAF9F6]"
                            : "bg-[#C9A227] text-[#0E1F3A]"
                        }`}
                      >
                        {isRight
                          ? `Benar (${r.kunci})`
                          : `Jawaban Anda: ${r.pilihan_user ?? "Kosong"} · Kunci: ${r.kunci}`}
                      </span>
                    </div>
                    <p className="mt-2.5 max-w-[70ch] text-sm font-medium leading-relaxed text-[#0E1F3A]">
                      {r.pertanyaan}
                    </p>
                    <div className="mt-3 border-l-4 border-[#2F5D8C] bg-[#EEF1F5] p-4 space-y-2.5">
                      <p className="max-w-[70ch] text-xs leading-relaxed text-[#0E1F3A] sm:text-sm">
                        <strong className="font-semibold">Pembahasan:</strong> {r.pembahasan}
                      </p>
                      <VeritaQualityStamp
                        dasar={r.dasar_hukum || "Regulasi Perpajakan Publik"}
                        pembaruan={LAST_CONTENT_UPDATE}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      )}

      {phase !== "exam" && <Footer />}
    </div>
  );
}
