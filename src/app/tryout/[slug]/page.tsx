"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useParams } from "next/navigation";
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
  AlertTriangle,
  BookOpen,
  ArrowLeft,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { createSupabaseBrowserClient } from "@/lib/supabase";

type Choice = "A" | "B" | "C" | "D";

interface RemoteQuestion {
  id: string;
  kode: string;
  topik: string;
  kesulitan: string;
  pertanyaan: string;
  opsi: Record<Choice, string>;
}

interface ResultData {
  tryout: { judul: string; passing_grade: number; pembahasan_terbuka: boolean };
  attempt: { skor: number; lulus: boolean; anon_code: string };
  by_topic: { topik: string; total: number; benar: number }[];
  leaderboard: { code: string; skor: number; durasi_menit: number; is_you: boolean }[];
  can_see_review: boolean;
  review: {
    kode: string;
    topik: string;
    pertanyaan: string;
    pilihan_user: string | null;
    kunci: string;
    pembahasan: string;
    dasar_hukum: string;
  }[];
}

function DynamicTryOutContent() {
  const params = useParams();
  const slug = String(params?.slug || "");

  const [phase, setPhase] = useState<"loading" | "error" | "exam" | "result">("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [tryoutMeta, setTryoutMeta] = useState<{
    judul: string;
    passing_grade: number;
  } | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<RemoteQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, Choice>>({});
  const [doubtful, setDoubtful] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [resultData, setResultData] = useState<ResultData | null>(null);

  const fetchResult = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error } = await supabase.rpc("get_tryout_result", {
      p_tryout_slug: slug,
    });
    if (error || data?.error) {
      setErrorMsg(error?.message || data?.error || "Gagal memuat hasil Try Out.");
      setPhase("error");
      return;
    }
    setResultData(data as ResultData);
    setPhase("result");
  }, [slug]);

  useEffect(() => {
    async function init() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setErrorMsg("Supabase belum terhubung.");
        setPhase("error");
        return;
      }

      const { data, error } = await supabase.rpc("start_or_resume_tryout", {
        p_tryout_slug: slug,
      });

      if (error || data?.error) {
        setErrorMsg(
          error?.message ||
            data?.error ||
            "Gagal memulai Try Out. Pastikan fungsi sprint3_rpc.sql sudah dijalankan di Supabase."
        );
        setPhase("error");
        return;
      }

      if (data.attempt.status === "selesai") {
        await fetchResult();
        return;
      }

      if (!data.questions || data.questions.length === 0) {
        setErrorMsg(
          "Try Out ini belum memiliki soal. Admin perlu menghubungkan soal di /admin terlebih dahulu."
        );
        setPhase("error");
        return;
      }

      setTryoutMeta({
        judul: data.tryout.judul,
        passing_grade: data.tryout.passing_grade,
      });
      setAttemptId(data.attempt.id);
      setQuestions(data.questions);
      setRemainingSec(data.attempt.remaining_seconds);

      const initAns: Record<string, Choice> = {};
      const initDoubt: Record<string, boolean> = {};
      Object.entries(data.answers || {}).forEach(([qId, val]) => {
        const v = val as { pilihan?: Choice; ragu?: boolean };
        if (v.pilihan) initAns[qId] = v.pilihan;
        if (v.ragu) initDoubt[qId] = true;
      });
      setAnswers(initAns);
      setDoubtful(initDoubt);
      setPhase("exam");
    }
    init();
  }, [slug, fetchResult]);

  const handleSubmitExam = useCallback(async () => {
    if (!attemptId || submitting) return;
    setSubmitting(true);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    await supabase.rpc("submit_tryout_attempt", { p_attempt_id: attemptId });
    setSubmitting(false);
    await fetchResult();
  }, [attemptId, submitting, fetchResult]);

  // Countdown timer
  useEffect(() => {
    if (phase !== "exam") return;
    if (remainingSec <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, remainingSec, handleSubmitExam]);

  async function saveAnswerToDb(questionId: string, pilihan: Choice | null, ragu: boolean) {
    if (!attemptId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("answers").upsert(
      {
        attempt_id: attemptId,
        question_id: questionId,
        pilihan,
        ragu,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "attempt_id,question_id" }
    );
  }

  function selectAnswer(questionId: string, choice: Choice) {
    setAnswers((prev) => ({ ...prev, [questionId]: choice }));
    saveAnswerToDb(questionId, choice, Boolean(doubtful[questionId]));
  }

  function toggleDoubtful(questionId: string) {
    const nextRagu = !doubtful[questionId];
    setDoubtful((prev) => ({ ...prev, [questionId]: nextRagu }));
    saveAnswerToDb(questionId, answers[questionId] ?? null, nextRagu);
  }

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {phase === "loading" && (
        <main id="main-content" className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="text-sm font-medium text-slate-600">
            Menyiapkan sesi ujian dari server Supabase...
          </p>
        </main>
      )}

      {phase === "error" && (
        <main id="main-content" className="mx-auto max-w-xl px-4 py-12">
          <div className="rounded-2xl border border-amber-200 bg-white p-7 text-center shadow-sm">
            <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" aria-hidden="true" />
            <h1 className="mt-3 text-lg font-bold text-[#0B1F3A]">
              Try Out Belum Dapat Dibuka
            </h1>
            <p className="mt-2 text-sm text-slate-600">{errorMsg}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#13325C]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Kembali ke Dashboard
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Masuk / Daftar
              </Link>
            </div>
          </div>
        </main>
      )}

      {phase === "exam" && currentQ && (
        <main id="main-content" className="mx-auto max-w-6xl px-4 py-5 sm:px-6 w-full flex-1">
          <div className="sticky top-[65px] z-30 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:px-5">
            <div>
              <h1 className="text-xs font-bold text-slate-600">{tryoutMeta?.judul}</h1>
              <p className="text-sm font-bold text-[#0B1F3A]">
                Soal {currentIdx + 1} dari {questions.length} ·{" "}
                <span className="text-emerald-700">{currentQ.topik}</span>
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-3.5 py-2 font-mono text-sm font-bold text-white">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {formatTime(remainingSec)}
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  if (
                    window.confirm(
                      `Anda telah menjawab ${answeredCount} dari ${questions.length} soal. Yakin ingin mengumpulkan?`
                    )
                  ) {
                    handleSubmitExam();
                  }
                }}
                className="min-h-[44px] rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition-[transform,background-color] duration-150 hover:bg-emerald-800 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? "Menilai..." : "Kumpulkan"}
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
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

              <div className="mt-8 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-5 sm:flex sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Sebelumnya
                </button>

                <button
                  type="button"
                  disabled={currentIdx === questions.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#13325C] disabled:opacity-40 sm:order-3"
                >
                  Selanjutnya
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleDoubtful(currentQ.id)}
                  className={`col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold sm:order-2 sm:col-span-1 ${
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

            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
              <h2 className="text-sm font-bold text-[#0B1F3A]">Navigasi Nomor Soal</h2>
              <p className="mt-1 text-xs text-slate-600">
                Terjawab: {answeredCount} / {questions.length} (Tersimpan otomatis)
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isDoubt = Boolean(doubtful[q.id]);
                  let bgClass = "bg-slate-100 text-slate-700 border-slate-300";
                  if (isDoubt) bgClass = "bg-amber-400 text-amber-950 border-amber-500";
                  else if (isAnswered) bgClass = "bg-emerald-700 text-white border-emerald-800";

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`flex h-11 items-center justify-center rounded-lg border font-mono text-xs font-bold ${bgClass} ${
                        idx === currentIdx ? "ring-2 ring-[#0B1F3A] ring-offset-1" : ""
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        </main>
      )}

      {phase === "result" && resultData && (
        <main id="main-content" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 w-full space-y-6">
          <div className="rounded-2xl bg-[#0B1F3A] p-7 text-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
                  {resultData.attempt.lulus ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">
                        LULUS PASSING GRADE (≥ {resultData.tryout.passing_grade})
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      <span className="text-amber-300">
                        BELUM MENCAPAI PASSING GRADE ({resultData.tryout.passing_grade})
                      </span>
                    </>
                  )}
                </div>
                <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  {resultData.tryout.judul}:{" "}
                  <span className="font-mono">{resultData.attempt.skor} / 100</span>
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                  Identitas anonim Anda:{" "}
                  <strong className="font-mono text-white">
                    {resultData.attempt.anon_code}
                  </strong>
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-emerald-400"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Analisis Penguasaan per Topik
              </h2>
              <div className="mt-4 space-y-4">
                {resultData.by_topic.map((stat) => {
                  const pct =
                    stat.total > 0 ? Math.round((stat.benar / stat.total) * 100) : 0;
                  const weak = pct < 60;
                  return (
                    <div key={stat.topik}>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-800">{stat.topik}</span>
                        <span
                          className={`font-mono ${weak ? "text-amber-800" : "text-emerald-800"}`}
                        >
                          {stat.benar}/{stat.total} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${weak ? "bg-amber-500" : "bg-emerald-700"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Ranking Anonim Angkatan
                </h2>
                <Trophy className="h-5 w-5 text-amber-600" aria-hidden="true" />
              </div>
              <div className="mt-4 divide-y divide-slate-100 text-sm">
                {resultData.leaderboard.map((row, i) => (
                  <div
                    key={`${row.code}-${i}`}
                    className={`flex items-center justify-between py-2.5 px-2.5 rounded-lg ${
                      row.is_you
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
                      <span className="text-slate-600">{row.durasi_menit} mnt</span>
                      <span className="w-10 text-right font-bold">{row.skor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              {resultData.can_see_review ? (
                <Unlock className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5 text-slate-600" aria-hidden="true" />
              )}
              <div>
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Pembahasan &amp; Dasar Hukum Soal
                </h2>
                <p className="text-xs text-slate-600">
                  {resultData.can_see_review
                    ? "Pembahasan sudah dibuka oleh Admin."
                    : "Pembahasan terkunci sampai periode Try Out ditutup oleh Admin."}
                </p>
              </div>
            </div>

            {!resultData.can_see_review ? (
              <div className="mt-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 text-center">
                <Lock className="mx-auto h-7 w-7 text-slate-500" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Pembahasan belum dibuka
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Kunci jawaban dan pembahasan lengkap akan otomatis tampil di sini setelah
                  Admin membuka pembahasan di Admin Panel.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {resultData.review.map((q, idx) => {
                  const isRight = q.pilihan_user === q.kunci;
                  return (
                    <div key={q.kode} className="rounded-xl border border-slate-200 p-4 text-sm">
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
                            : `Jawaban Anda: ${q.pilihan_user ?? "Kosong"} · Kunci: ${q.kunci}`}
                        </span>
                      </div>
                      <p className="mt-2 font-medium text-slate-900">{q.pertanyaan}</p>
                      <div className="mt-3 rounded-lg bg-emerald-50/70 border border-emerald-200 p-3 text-xs text-slate-800 space-y-1">
                        <p>
                          <strong>Pembahasan:</strong> {q.pembahasan}
                        </p>
                        <p className="inline-flex items-center gap-1 font-semibold text-emerald-900">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Dasar Hukum: {q.dasar_hukum}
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

export default function DynamicTryOutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-12 text-center text-sm text-slate-600">
          Memuat halaman Try Out...
        </div>
      }
    >
      <DynamicTryOutContent />
    </Suspense>
  );
}
