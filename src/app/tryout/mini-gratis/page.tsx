"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Trophy,
  RotateCcw,
  AlertTriangle,
  BookOpen,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MINI_TO_QUESTIONS, ANON_LEADERBOARD } from "@/data/mockData";

const DURATION_SECONDS = 18 * 60;
const PASSING_GRADE = 60;
const STORAGE_KEY = "kfd_mini_to_state_v1";

type Choice = "A" | "B" | "C" | "D";

interface SavedState {
  startedAt: number;
  answers: Record<string, Choice>;
  doubtful: Record<string, boolean>;
  submitted: boolean;
  finishedAt?: number;
}

export default function MiniTryOutPage() {
  const [phase, setPhase] = useState<"intro" | "exam" | "result">("intro");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Choice>>({});
  const [doubtful, setDoubtful] = useState<Record<string, boolean>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState(DURATION_SECONDS);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [adminUnlockPembahasan, setAdminUnlockPembahasan] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved: SavedState = JSON.parse(raw);
      setAnswers(saved.answers || {});
      setDoubtful(saved.doubtful || {});
      setStartedAt(saved.startedAt);
      if (saved.submitted) {
        setFinishedAt(saved.finishedAt ?? Date.now());
        setPhase("result");
      } else {
        const elapsed = Math.floor((Date.now() - saved.startedAt) / 1000);
        const left = Math.max(0, DURATION_SECONDS - elapsed);
        setRemainingSec(left);
        setPhase(left > 0 ? "exam" : "result");
      }
    } catch {
      // Abaikan jika storage korup
    }
  }, []);

  const persistState = useCallback((next: SavedState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan
    }
  }, []);

  const handleSubmitExam = useCallback(() => {
    const now = Date.now();
    setFinishedAt(now);
    setPhase("result");
    if (startedAt) {
      persistState({
        startedAt,
        answers,
        doubtful,
        submitted: true,
        finishedAt: now,
      });
    }
  }, [answers, doubtful, persistState, startedAt]);

  useEffect(() => {
    if (phase !== "exam" || !startedAt) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const left = Math.max(0, DURATION_SECONDS - elapsed);
      setRemainingSec(left);
      if (left <= 0) {
        clearInterval(interval);
        handleSubmitExam();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, startedAt, handleSubmitExam]);

  function startExam() {
    const now = Date.now();
    setStartedAt(now);
    setAnswers({});
    setDoubtful({});
    setCurrentIdx(0);
    setRemainingSec(DURATION_SECONDS);
    setAdminUnlockPembahasan(false);
    setPhase("exam");
    persistState({
      startedAt: now,
      answers: {},
      doubtful: {},
      submitted: false,
    });
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    setPhase("intro");
    setAnswers({});
    setDoubtful({});
    setStartedAt(null);
    setFinishedAt(null);
    setRemainingSec(DURATION_SECONDS);
    setAdminUnlockPembahasan(false);
  }

  function selectAnswer(questionId: string, choice: Choice) {
    const updated = { ...answers, [questionId]: choice };
    setAnswers(updated);
    if (startedAt) {
      persistState({
        startedAt,
        answers: updated,
        doubtful,
        submitted: false,
      });
    }
  }

  function toggleDoubtful(questionId: string) {
    const updated = { ...doubtful, [questionId]: !doubtful[questionId] };
    setDoubtful(updated);
    if (startedAt) {
      persistState({
        startedAt,
        answers,
        doubtful: updated,
        submitted: false,
      });
    }
  }

  const resultSummary = useMemo(() => {
    let correct = 0;
    const byTopic: Record<string, { total: number; benar: number }> = {};

    MINI_TO_QUESTIONS.forEach((q) => {
      if (!byTopic[q.topik]) {
        byTopic[q.topik] = { total: 0, benar: 0 };
      }
      byTopic[q.topik].total += 1;
      if (answers[q.id] === q.kunci) {
        correct += 1;
        byTopic[q.topik].benar += 1;
      }
    });

    const skor = Math.round((correct / MINI_TO_QUESTIONS.length) * 100);
    const lulus = skor >= PASSING_GRADE;
    const durasiMenit =
      startedAt && finishedAt
        ? Math.max(1, Math.round((finishedAt - startedAt) / 60000))
        : 1;

    const leaderboard = [
      ...ANON_LEADERBOARD.map((x) => ({ ...x, isYou: false })),
      { code: "Peserta #A7F3 (Kamu)", skor, durasiMenit, isYou: true },
    ].sort((a, b) => b.skor - a.skor || a.durasiMenit - b.durasiMenit);

    return { correct, skor, lulus, byTopic, leaderboard };
  }, [answers, startedAt, finishedAt]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const currentQ = MINI_TO_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* PHASE 1: INTRO */}
      {phase === "intro" && (
        <main id="main-content" className="mx-auto max-w-3xl px-4 py-10 sm:px-6 w-full">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Simulasi CAT/CBT · UKP Tingkat B
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-[#0B1F3A] sm:text-3xl">
              Mini Try Out Gratis KFD Tax Education
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Rasakan pengalaman simulasi ujian berbasis komputer sesuai format resmi{" "}
              <strong>PMK Nomor 55 Tahun 2026</strong>. Jawaban tersimpan otomatis dan
              waktu terus berjalan meski halaman di-refresh.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                <dt className="text-xs text-slate-600">Jumlah Soal</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-[#0B1F3A]">
                  10 Soal PG
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                <dt className="text-xs text-slate-600">Durasi</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-[#0B1F3A]">
                  18 Menit
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                <dt className="text-xs text-slate-600">Passing Grade</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-emerald-700">
                  60 / 100
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                <dt className="text-xs text-slate-600">Penilaian</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-[#0B1F3A]">
                  Salah = 0
                </dd>
              </div>
            </dl>

            <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 space-y-1">
              <p className="font-bold">Ketentuan Try Out:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Tidak ada pengurangan nilai untuk jawaban salah atau kosong.</li>
                <li>Ranking ditampilkan secara anonim.</li>
                <li>
                  Pembahasan tidak langsung muncul setelah selesai (dibuka setelah periode
                  Try Out ditutup oleh admin untuk menjaga kerahasiaan soal).
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={startExam}
                className="min-h-[48px] flex-1 rounded-xl bg-[#0B1F3A] py-3.5 text-sm font-bold text-white transition-[transform,background-color] duration-150 hover:bg-[#13325C] active:scale-[0.98]"
              >
                Mulai Kerjakan Sekarang
              </button>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 px-5 py-3.5 text-center text-sm font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-50"
              >
                Kembali
              </Link>
            </div>
          </div>
        </main>
      )}

      {/* PHASE 2: EXAM CBT */}
      {phase === "exam" && (
        <main id="main-content" className="mx-auto max-w-6xl px-4 py-5 sm:px-6 w-full flex-1">
          {/* STICKY TOP BAR EXAM (selalu terlihat saat scroll di mobile) */}
          <div className="sticky top-[65px] z-30 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:px-5">
            <div>
              <h1 className="text-xs font-bold text-slate-600">
                Mini Try Out UKP Tingkat B
              </h1>
              <p className="text-sm font-bold text-[#0B1F3A]">
                Soal {currentIdx + 1} dari {MINI_TO_QUESTIONS.length} ·{" "}
                <span className="text-emerald-700">{currentQ.topik}</span>
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <div
                aria-label={`Sisa waktu ${formatTime(remainingSec)}`}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-sm font-bold ${
                  remainingSec <= 180
                    ? "bg-red-100 text-red-800"
                    : "bg-[#0B1F3A] text-white"
                }`}
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
                {formatTime(remainingSec)}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `Anda telah menjawab ${answeredCount} dari ${MINI_TO_QUESTIONS.length} soal. Yakin ingin mengumpulkan sekarang?`
                    )
                  ) {
                    handleSubmitExam();
                  }
                }}
                className="min-h-[44px] rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition-[transform,background-color] duration-150 hover:bg-emerald-800 active:scale-[0.98]"
              >
                Kumpulkan
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            {/* QUESTION CARD */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
                    {currentQ.kode}
                  </span>
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                    Tingkat: {currentQ.kesulitan}
                  </span>
                </div>

                <p className="mt-5 text-base leading-relaxed text-slate-900 font-medium">
                  {currentQ.pertanyaan}
                </p>

                <div className="mt-6 space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
                  {(["A", "B", "C", "D"] as Choice[]).map((key) => {
                    const selected = answers[currentQ.id] === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => selectAnswer(currentQ.id, key)}
                        className={`flex min-h-[52px] w-full items-start gap-3.5 rounded-xl border p-4 text-left text-sm transition-colors duration-150 ${
                          selected
                            ? "border-[#0B1F3A] bg-[#0B1F3A]/5 ring-1 ring-[#0B1F3A]"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                            selected
                              ? "bg-[#0B1F3A] text-white"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {key}
                        </span>
                        <span className="pt-0.5 leading-relaxed text-slate-900">
                          {currentQ.opsi[key]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* BOTTOM NAV: RAPI DI MOBILE (2 KOLOM + FULL-WIDTH RAGU-RAGU) & FLEX DI DESKTOP */}
              <div className="mt-8 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-5 sm:flex sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-800 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Sebelumnya
                </button>

                <button
                  type="button"
                  disabled={currentIdx === MINI_TO_QUESTIONS.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(MINI_TO_QUESTIONS.length - 1, i + 1))
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white transition-[transform,background-color] duration-150 hover:bg-[#13325C] active:scale-[0.98] disabled:opacity-40 sm:order-3"
                >
                  Selanjutnya
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleDoubtful(currentQ.id)}
                  className={`col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors duration-150 sm:order-2 sm:col-span-1 ${
                    doubtful[currentQ.id]
                      ? "border-amber-500 bg-amber-100 text-amber-950"
                      : "border-slate-300 text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  {doubtful[currentQ.id] ? "Ditandai Ragu-Ragu" : "Tandai Ragu-Ragu"}
                </button>
              </div>
            </div>

            {/* NAVIGATION PANEL */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
              <h2 className="text-sm font-bold text-[#0B1F3A]">Navigasi Nomor Soal</h2>
              <p className="mt-1 text-xs text-slate-600">
                Terjawab: {answeredCount} / {MINI_TO_QUESTIONS.length}
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {MINI_TO_QUESTIONS.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isDoubt = Boolean(doubtful[q.id]);
                  const isCurrent = idx === currentIdx;

                  let bgClass = "bg-slate-100 text-slate-700 border-slate-300";
                  if (isDoubt) {
                    bgClass = "bg-amber-400 text-amber-950 border-amber-500";
                  } else if (isAnswered) {
                    bgClass = "bg-emerald-700 text-white border-emerald-800";
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-label={`Soal nomor ${idx + 1}${isDoubt ? ", ragu-ragu" : isAnswered ? ", sudah dijawab" : ", belum dijawab"}`}
                      onClick={() => setCurrentIdx(idx)}
                      className={`flex h-11 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors duration-150 ${bgClass} ${
                        isCurrent ? "ring-2 ring-[#0B1F3A] ring-offset-1" : ""
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded bg-emerald-700" />
                  <span>Sudah dijawab</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded bg-amber-400" />
                  <span>Ragu-ragu</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-slate-100" />
                  <span>Belum dijawab</span>
                </div>
              </div>
            </aside>
          </div>
        </main>
      )}

      {/* PHASE 3: RESULT */}
      {phase === "result" && (
        <main id="main-content" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 w-full space-y-6">
          {/* SCORE BANNER */}
          <div className="rounded-2xl bg-[#0B1F3A] p-7 text-white shadow-sm">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
                  {resultSummary.lulus ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">
                        LULUS PASSING GRADE (≥ {PASSING_GRADE})
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      <span className="text-amber-300">
                        BELUM MENCAPAI PASSING GRADE ({PASSING_GRADE})
                      </span>
                    </>
                  )}
                </div>
                <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  Skor Mini Try Out Anda:{" "}
                  <span className="font-mono">{resultSummary.skor} / 100</span>
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                  Benar {resultSummary.correct} dari {MINI_TO_QUESTIONS.length} soal.
                  Identitas anonim Anda di ranking:{" "}
                  <strong className="font-mono text-white">Peserta #A7F3</strong>.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={resetDemo}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors duration-150 hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Ulangi Demo
                </button>
                <Link
                  href="/paket?pilih=kelas-intensif"
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-[#0B1F3A] transition-[transform,background-color] duration-150 hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Gabung Kelas Intensif
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* ANALISIS PER TOPIK */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Analisis Penguasaan per Topik
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Fokuskan belajar pada topik di bawah 60%.
              </p>
              <div className="mt-5 space-y-4">
                {Object.entries(resultSummary.byTopic).map(([topik, stat]) => {
                  const pct = Math.round((stat.benar / stat.total) * 100);
                  const weak = pct < 60;
                  return (
                    <div key={topik}>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-800 flex items-center gap-1.5">
                          {topik}
                          {weak && (
                            <AlertTriangle
                              className="h-3.5 w-3.5 text-amber-600"
                              aria-label="Perlu pendalaman"
                            />
                          )}
                        </span>
                        <span
                          className={`font-mono ${
                            weak ? "text-amber-800" : "text-emerald-800"
                          }`}
                        >
                          {stat.benar}/{stat.total} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            weak ? "bg-amber-500" : "bg-emerald-700"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RANKING ANONIM */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#0B1F3A]">
                    Ranking Anonim Angkatan
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Nama peserta disamarkan demi privasi.
                  </p>
                </div>
                <Trophy className="h-5 w-5 text-amber-600" aria-hidden="true" />
              </div>

              <div className="mt-4 divide-y divide-slate-100 text-sm">
                {resultSummary.leaderboard.map((row, i) => (
                  <div
                    key={`${row.code}-${i}`}
                    className={`flex items-center justify-between py-2.5 px-2.5 rounded-lg ${
                      row.isYou
                        ? "bg-emerald-50 font-bold text-[#0B1F3A]"
                        : "text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 font-mono text-xs font-bold text-slate-600">
                        #{i + 1}
                      </span>
                      <span className="text-xs sm:text-sm">{row.code}</span>
                    </div>
                    <div className="flex items-center gap-4 font-mono text-xs">
                      <span className="text-slate-600">{row.durasiMenit} mnt</span>
                      <span className="w-10 text-right font-bold">{row.skor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* PEMBAHASAN TERKUNCI */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {adminUnlockPembahasan ? (
                  <Unlock className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Lock className="h-5 w-5 text-slate-600" aria-hidden="true" />
                )}
                <div>
                  <h2 className="text-base font-bold text-[#0B1F3A]">
                    Pembahasan &amp; Dasar Hukum Soal
                  </h2>
                  <p className="text-xs text-slate-600">
                    {adminUnlockPembahasan
                      ? "Status: Periode Try Out ditutup. Pembahasan telah dibuka oleh Admin."
                      : "Status: Terkunci sampai periode Try Out ditutup oleh Admin."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAdminUnlockPembahasan((v) => !v)}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-100"
              >
                {adminUnlockPembahasan
                  ? "Simulasi Admin: Kunci Kembali"
                  : "Simulasi Admin: Buka Pembahasan"}
              </button>
            </div>

            {!adminUnlockPembahasan ? (
              <div className="mt-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 text-center">
                <Lock className="mx-auto h-7 w-7 text-slate-500" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Pembahasan belum tersedia saat ini
                </p>
                <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
                  Untuk menjaga keadilan bagi peserta lain yang masih mengerjakan dalam
                  periode yang sama, kunci jawaban dan pembahasan lengkap akan otomatis
                  dibuka setelah periode Try Out berakhir.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {MINI_TO_QUESTIONS.map((q, idx) => {
                  const userAns = answers[q.id];
                  const isRight = userAns === q.kunci;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-600">
                          Soal #{idx + 1} · {q.topik}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            isRight
                              ? "bg-emerald-100 text-emerald-900"
                              : "bg-red-100 text-red-900"
                          }`}
                        >
                          {isRight
                            ? `Benar (${q.kunci})`
                            : `Jawaban Anda: ${userAns ?? "Kosong"} · Kunci: ${q.kunci}`}
                        </span>
                      </div>
                      <p className="mt-2 font-medium text-slate-900">{q.pertanyaan}</p>
                      <div className="mt-3 rounded-lg bg-emerald-50/70 border border-emerald-200 p-3 text-xs text-slate-800 space-y-1">
                        <p>
                          <strong>Pembahasan:</strong> {q.pembahasan}
                        </p>
                        <p className="inline-flex items-center gap-1 font-semibold text-emerald-900">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Dasar Hukum: {q.dasarHukum}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
