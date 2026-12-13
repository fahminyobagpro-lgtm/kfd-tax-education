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
import { VeritaQualityStamp } from "@/components/VeritaLogo";
import {
  LAST_CONTENT_UPDATE,
  MINI_TO_QUESTIONS,
  ANON_LEADERBOARD,
} from "@/data/mockData";

const DURATION_SECONDS = 18 * 60;
const PASSING_GRADE = 60;
const STORAGE_KEY = "verita_mini_to_state_v1";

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
  const [adminUnlockPembahasan, setAdminUnlockPembahasan] = useState(true);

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
    // Kunci jawaban setelah dipilih pada Mini TO Gratis agar skor tetap jujur saat pembahasan langsung tampil
    if (answers[questionId]) return;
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
      { code: "Peserta #V7F3 (Kamu)", skor, durasiMenit, isYou: true },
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
    <div className="min-h-screen bg-[#FAF9F6] text-[#0E1F3A] flex flex-col">
      <Navbar />

      {/* PHASE 1: INTRO */}
      {phase === "intro" && (
        <main id="main-content" className="mx-auto max-w-3xl px-5 py-10 w-full">
          <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 sm:p-9">
            <span className="verita-gold-rule" aria-hidden="true" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
              Verita Akademi · Simulasi CAT UKP Tingkat B
            </p>
            <h1 className="mt-1.5 font-serif text-2xl font-bold text-[#0E1F3A] sm:text-3xl">
              Mini Try Out Gratis Verita
            </h1>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#4A5568]">
              Berat di latihan, ringan di ujian. Uji tempo pengerjaan Anda pada format
              CAT sesuai <strong className="text-[#0E1F3A]">PMK Nomor 55 Tahun 2026</strong>.
              Jawaban tersimpan otomatis dan waktu tetap berjalan meski halaman dimuat ulang.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded border border-[#0E1F3A]/12 bg-[#EEF1F5] p-3.5">
                <dt className="text-xs text-[#4A5568]">Jumlah Soal</dt>
                <dd className="verita-tabular mt-0.5 text-base font-bold text-[#0E1F3A]">
                  10 Soal PG
                </dd>
              </div>
              <div className="rounded border border-[#0E1F3A]/12 bg-[#EEF1F5] p-3.5">
                <dt className="text-xs text-[#4A5568]">Durasi</dt>
                <dd className="verita-tabular mt-0.5 text-base font-bold text-[#0E1F3A]">
                  18 Menit
                </dd>
              </div>
              <div className="rounded border border-[#0E1F3A]/12 bg-[#EEF1F5] p-3.5">
                <dt className="text-xs text-[#4A5568]">Passing Grade</dt>
                <dd className="verita-tabular mt-0.5 text-base font-bold text-[#2F5D8C]">
                  60 / 100
                </dd>
              </div>
              <div className="rounded border border-[#0E1F3A]/12 bg-[#EEF1F5] p-3.5">
                <dt className="text-xs text-[#4A5568]">Penilaian</dt>
                <dd className="verita-tabular mt-0.5 text-base font-bold text-[#0E1F3A]">
                  Salah = 0
                </dd>
              </div>
            </dl>

            <div className="mt-6 border border-[#0E1F3A]/15 border-l-4 border-l-[#C9A227] bg-[#EEF1F5] p-4 text-xs text-[#0E1F3A] space-y-1">
              <p className="font-bold">Ketentuan Mini Try Out Gratis:</p>
              <ul className="list-disc pl-4 space-y-1 text-[#4A5568]">
                <li>
                  Begitu Anda memilih jawaban, status <strong className="text-[#0E1F3A]">Benar / Belum Tepat</strong> beserta{" "}
                  <strong className="text-[#0E1F3A]">ringkasan materi dan dasar hukumnya</strong> langsung muncul.
                </li>
                <li>Jawaban per soal terkunci setelah dipilih agar evaluasi skor tetap objektif (salah = 0).</li>
                <li>
                  Pada Full Try Out berbayar, pembahasan baru dibuka setelah periode ujian ditutup untuk menjaga keadilan peserta.
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={startExam}
                className="min-h-[48px] flex-1 rounded bg-[#0E1F3A] py-3.5 text-sm font-bold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#2F5D8C] active:scale-[0.98]"
              >
                Mulai Kerjakan Sekarang
              </button>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[48px] items-center justify-center rounded border border-[#0E1F3A]/25 px-5 py-3.5 text-center text-sm font-semibold text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5]"
              >
                Kembali
              </Link>
            </div>
          </div>
        </main>
      )}

      {/* PHASE 2: EXAM CBT */}
      {phase === "exam" && (
        <main id="main-content" className="mx-auto max-w-6xl px-5 py-5 w-full flex-1">
          <div className="sticky top-[68px] z-30 mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6]/95 px-4 py-3 backdrop-blur sm:px-5">
            <div>
              <h1 className="font-serif text-sm font-bold text-[#0E1F3A]">
                Mini Try Out UKP Tingkat B
              </h1>
              <p className="verita-tabular text-xs font-semibold text-[#4A5568]">
                Soal {currentIdx + 1} dari {MINI_TO_QUESTIONS.length} ·{" "}
                <span className="text-[#2F5D8C]">{currentQ.topik}</span>
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <div
                aria-label={`Sisa waktu ${formatTime(remainingSec)}`}
                className={`verita-tabular flex min-h-[44px] items-center gap-1.5 rounded px-3.5 py-2 text-sm font-bold ${
                  remainingSec <= 180
                    ? "bg-[#C9A227] text-[#0E1F3A]"
                    : "bg-[#0E1F3A] text-[#FAF9F6]"
                }`}
              >
                <Clock className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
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
                className="min-h-[44px] rounded bg-[#2F5D8C] px-4 py-2 text-xs font-bold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#0E1F3A] active:scale-[0.98]"
              >
                Kumpulkan
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5 sm:p-6 lg:col-span-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#0E1F3A]/10 pb-3">
                  <span className="verita-tabular rounded bg-[#EEF1F5] px-2.5 py-1 text-xs font-bold text-[#2F5D8C]">
                    {currentQ.kode}
                  </span>
                  <span className="rounded bg-[#EEF1F5] px-2.5 py-1 text-xs font-semibold text-[#4A5568]">
                    Tingkat: {currentQ.kesulitan}
                  </span>
                </div>

                <p className="mt-5 max-w-[70ch] text-base leading-relaxed text-[#0E1F3A] font-medium">
                  {currentQ.pertanyaan}
                </p>

                <div className="mt-6 space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
                  {(["A", "B", "C", "D"] as Choice[]).map((key) => {
                    const userChoice = answers[currentQ.id];
                    const hasAnswered = Boolean(userChoice);
                    const selected = userChoice === key;
                    const isKeyChoice = key === currentQ.kunci;

                    let cardStyle =
                      "border-[#0E1F3A]/15 bg-[#FAF9F6] hover:border-[#2F5D8C] hover:bg-[#EEF1F5]/60";
                    let badgeStyle = "bg-[#EEF1F5] text-[#2F5D8C]";

                    if (hasAnswered) {
                      if (isKeyChoice) {
                        cardStyle = "border-2 border-[#2F5D8C] bg-[#EEF1F5]";
                        badgeStyle = "bg-[#2F5D8C] text-[#FAF9F6]";
                      } else if (selected && !isKeyChoice) {
                        cardStyle = "border-2 border-[#C9A227] bg-[#EEF1F5]/70";
                        badgeStyle = "bg-[#C9A227] text-[#0E1F3A]";
                      } else {
                        cardStyle = "border-[#0E1F3A]/12 bg-[#FAF9F6] opacity-75";
                      }
                    }

                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={hasAnswered}
                        onClick={() => selectAnswer(currentQ.id, key)}
                        className={`flex min-h-[52px] w-full items-start gap-3.5 rounded-[2px] border p-4 text-left text-sm transition-colors duration-150 ${cardStyle}`}
                      >
                        <span
                          className={`verita-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-xs font-bold ${badgeStyle}`}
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

                {/* FEEDBACK LANGSUNG & RINGKASAN MATERI (KHUSUS MINI TO GRATIS) */}
                {answers[currentQ.id] && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`mt-5 border border-[#0E1F3A]/20 border-l-4 bg-[#EEF1F5] p-4 sm:p-5 ${
                      answers[currentQ.id] === currentQ.kunci
                        ? "border-l-[#2F5D8C]"
                        : "border-l-[#C9A227]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E1F3A]/12 pb-2.5">
                      <p className="inline-flex items-center gap-2 text-sm font-bold text-[#0E1F3A]">
                        {answers[currentQ.id] === currentQ.kunci ? (
                          <>
                            <CheckCircle2
                              className="h-4 w-4 text-[#2F5D8C]"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>Jawaban Benar ({currentQ.kunci})</span>
                          </>
                        ) : (
                          <>
                            <XCircle
                              className="h-4 w-4 text-[#0E1F3A]"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>
                              Jawaban Belum Tepat · Jawaban Benar: {currentQ.kunci}
                            </span>
                          </>
                        )}
                      </p>
                      <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#2F5D8C]">
                        Ringkasan Materi
                      </span>
                    </div>

                    <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-[#0E1F3A]">
                      {currentQ.pembahasan}
                    </p>

                    <div className="mt-3.5">
                      <VeritaQualityStamp
                        dasar={currentQ.dasarHukum}
                        pembaruan={LAST_CONTENT_UPDATE}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 grid grid-cols-2 gap-2.5 border-t border-[#0E1F3A]/10 pt-5 sm:flex sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded border border-[#0E1F3A]/25 px-4 py-2.5 text-xs font-bold text-[#0E1F3A] transition-colors duration-150 hover:bg-[#EEF1F5] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  Sebelumnya
                </button>

                <button
                  type="button"
                  disabled={currentIdx === MINI_TO_QUESTIONS.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(MINI_TO_QUESTIONS.length - 1, i + 1))
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded bg-[#0E1F3A] px-4 py-2.5 text-xs font-bold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#2F5D8C] active:scale-[0.98] disabled:opacity-40 sm:order-3"
                >
                  Selanjutnya
                  <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleDoubtful(currentQ.id)}
                  className={`col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded border px-4 py-2.5 text-xs font-bold transition-colors duration-150 sm:order-2 sm:col-span-1 ${
                    doubtful[currentQ.id]
                      ? "border-[#C9A227] bg-[#C9A227] text-[#0E1F3A]"
                      : "border-[#0E1F3A]/25 text-[#0E1F3A] hover:bg-[#EEF1F5]"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  {doubtful[currentQ.id] ? "Ditandai Ragu-Ragu" : "Tandai Ragu-Ragu"}
                </button>
              </div>
            </div>

            <aside className="rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-5 lg:col-span-4 h-fit">
              <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                Navigasi Nomor Soal
              </h2>
              <p className="verita-tabular mt-1 text-xs text-[#4A5568]">
                Terjawab: {answeredCount} / {MINI_TO_QUESTIONS.length}
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {MINI_TO_QUESTIONS.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isDoubt = Boolean(doubtful[q.id]);
                  const isCurrent = idx === currentIdx;

                  let bgClass = "bg-[#FAF9F6] text-[#0E1F3A] border-[#0E1F3A]/20";
                  if (isDoubt) {
                    bgClass = "bg-[#C9A227] text-[#0E1F3A] border-[#C9A227]";
                  } else if (isAnswered) {
                    bgClass = "bg-[#2F5D8C] text-[#FAF9F6] border-[#2F5D8C]";
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-label={`Soal nomor ${idx + 1}${isDoubt ? ", ragu-ragu" : isAnswered ? ", sudah dijawab" : ", belum dijawab"}`}
                      onClick={() => setCurrentIdx(idx)}
                      className={`verita-tabular flex h-11 items-center justify-center rounded border text-xs font-bold transition-colors duration-150 ${bgClass} ${
                        isCurrent ? "ring-2 ring-[#0E1F3A] ring-offset-1" : ""
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-2 border-t border-[#0E1F3A]/12 pt-4 text-xs text-[#0E1F3A]">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded bg-[#2F5D8C]" />
                  <span>Sudah dijawab</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded bg-[#C9A227]" />
                  <span>Ragu-ragu</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded border border-[#0E1F3A]/25 bg-[#FAF9F6]" />
                  <span>Belum dijawab</span>
                </div>
              </div>
            </aside>
          </div>
        </main>
      )}

      {/* PHASE 3: RESULT (SKOR DALAM KOTAK EMAS SESUAI PANDUAN VERITA) */}
      {phase === "result" && (
        <main id="main-content" className="mx-auto max-w-5xl px-5 py-10 w-full space-y-6">
          <div className="rounded bg-[#0E1F3A] p-7 text-[#FAF9F6]">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-5">
                <div className="rounded bg-[#C9A227] px-5 py-4 text-center text-[#0E1F3A]">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em]">
                    Skor Akhir
                  </span>
                  <span className="verita-tabular mt-0.5 block font-serif text-3xl font-bold">
                    {resultSummary.skor}
                  </span>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#C9A227]">
                    {resultSummary.lulus ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        <span>Lulus Passing Grade (≥ {PASSING_GRADE})</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        <span>Belum Mencapai Passing Grade ({PASSING_GRADE})</span>
                      </>
                    )}
                  </div>
                  <h1 className="mt-1.5 font-serif text-2xl font-bold">
                    Hasil Mini Try Out Verita Akademi
                  </h1>
                  <p className="mt-1 text-sm text-[#EEF1F5]/85">
                    Benar {resultSummary.correct} dari {MINI_TO_QUESTIONS.length} soal ·
                    Kode anonim: <strong className="text-[#FAF9F6]">Peserta #V7F3</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={resetDemo}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded border border-[#EEF1F5]/30 px-4 py-2.5 text-xs font-bold text-[#FAF9F6] transition-colors duration-150 hover:bg-[#2F5D8C]"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                  Ulangi Simulasi
                </button>
                <Link
                  href="/paket?pilih=kelas-pacioli"
                  className="inline-flex min-h-[44px] items-center rounded-[2px] bg-[#C9A227] px-5 py-2.5 text-xs font-bold text-[#0E1F3A] hover:bg-[#FAF9F6]"
                >
                  Daftar Kelas Pacioli
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
              <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                Analisis Penguasaan per Topik
              </h2>
              <p className="mt-1 text-xs text-[#4A5568]">
                Prioritaskan pendalaman pada topik di bawah 60%.
              </p>
              <div className="mt-5 space-y-4">
                {Object.entries(resultSummary.byTopic).map(([topik, stat]) => {
                  const pct = Math.round((stat.benar / stat.total) * 100);
                  const weak = pct < 60;
                  return (
                    <div key={topik}>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#0E1F3A] flex items-center gap-1.5">
                          {topik}
                          {weak && (
                            <AlertTriangle
                              className="h-3.5 w-3.5 text-[#0E1F3A]"
                              strokeWidth={1.8}
                              aria-label="Perlu pendalaman"
                            />
                          )}
                        </span>
                        <span className="verita-tabular text-[#2F5D8C]">
                          {stat.benar}/{stat.total} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full rounded bg-[#EEF1F5] overflow-hidden">
                        <div
                          className={`h-full ${weak ? "bg-[#C9A227]" : "bg-[#2F5D8C]"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                    Ranking Anonim Angkatan
                  </h2>
                  <p className="mt-1 text-xs text-[#4A5568]">
                    Nama peserta disamarkan demi privasi.
                  </p>
                </div>
                <Trophy className="h-5 w-5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
              </div>

              <div className="mt-4 divide-y divide-[#0E1F3A]/10 text-sm">
                {resultSummary.leaderboard.map((row, i) => (
                  <div
                    key={`${row.code}-${i}`}
                    className={`flex items-center justify-between py-2.5 px-2.5 rounded ${
                      row.isYou
                        ? "bg-[#EEF1F5] font-bold text-[#0E1F3A] border-l-2 border-[#C9A227]"
                        : "text-[#0E1F3A]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="verita-tabular w-6 text-xs font-bold text-[#2F5D8C]">
                        #{i + 1}
                      </span>
                      <span className="text-xs sm:text-sm">{row.code}</span>
                    </div>
                    <div className="verita-tabular flex items-center gap-4 text-xs">
                      <span className="text-[#4A5568]">{row.durasiMenit} mnt</span>
                      <span className="w-10 text-right font-bold">{row.skor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* PEMBAHASAN TERKUNCI */}
          <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {adminUnlockPembahasan ? (
                  <Unlock className="h-5 w-5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                ) : (
                  <Lock className="h-5 w-5 text-[#4A5568]" strokeWidth={1.8} aria-hidden="true" />
                )}
                <div>
                  <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                    Pembahasan &amp; Dasar Hukum Soal
                  </h2>
                  <p className="text-xs text-[#4A5568]">
                    {adminUnlockPembahasan
                      ? "Periode Try Out ditutup. Pembahasan telah dibuka oleh Admin."
                      : "Terkunci sampai periode Try Out ditutup oleh Admin."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAdminUnlockPembahasan((v) => !v)}
                className="min-h-[44px] rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3.5 py-2 text-xs font-semibold text-[#0E1F3A] hover:border-[#2F5D8C]"
              >
                {adminUnlockPembahasan
                  ? "Simulasi Admin: Kunci Kembali"
                  : "Simulasi Admin: Buka Pembahasan"}
              </button>
            </div>

            {!adminUnlockPembahasan ? (
              <div className="mt-5 rounded border border-dashed border-[#0E1F3A]/25 bg-[#EEF1F5] p-6 text-center">
                <Lock className="mx-auto h-7 w-7 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-[#0E1F3A]">
                  Pembahasan belum tersedia saat ini
                </p>
                <p className="mt-1 mx-auto max-w-[54ch] text-xs text-[#4A5568]">
                  Untuk menjaga keadilan peserta yang masih mengerjakan pada periode sama,
                  pembahasan lengkap beserta dasar hukum akan dibuka setelah periode Try
                  Out berakhir.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {MINI_TO_QUESTIONS.map((q, idx) => {
                  const userAns = answers[q.id];
                  const isRight = userAns === q.kunci;
                  return (
                    <div key={q.id} className="rounded border border-[#0E1F3A]/15 p-4 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="verita-tabular text-xs font-bold text-[#2F5D8C]">
                          Soal #{idx + 1} · {q.topik}
                        </span>
                        <span
                          className={`rounded px-2.5 py-0.5 text-xs font-bold ${
                            isRight
                              ? "bg-[#2F5D8C] text-[#FAF9F6]"
                              : "bg-[#C9A227] text-[#0E1F3A]"
                          }`}
                        >
                          {isRight
                            ? `Tepat (${q.kunci})`
                            : `Jawaban Anda: ${userAns ?? "Kosong"} · Kunci: ${q.kunci}`}
                        </span>
                      </div>
                      <p className="mt-2 max-w-[70ch] font-medium text-[#0E1F3A]">
                        {q.pertanyaan}
                      </p>
                      <div className="mt-3 rounded border-l-4 border-[#2F5D8C] bg-[#EEF1F5] p-3 text-xs text-[#0E1F3A] space-y-1">
                        <p className="max-w-[70ch] leading-relaxed text-[#4A5568]">
                          <strong className="text-[#0E1F3A]">Pembahasan:</strong>{" "}
                          {q.pembahasan}
                        </p>
                        <p className="inline-flex items-center gap-1 font-semibold text-[#2F5D8C]">
                          <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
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
