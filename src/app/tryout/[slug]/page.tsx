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
        setErrorMsg("Koneksi database belum aktif.");
        setPhase("error");
        return;
      }

      const { data, error } = await supabase.rpc("start_or_resume_tryout", {
        p_tryout_slug: slug,
      });

      if (error || data?.error) {
        setErrorMsg(error?.message || data?.error || "Gagal memulai Try Out.");
        setPhase("error");
        return;
      }

      if (data.attempt.status === "selesai") {
        await fetchResult();
        return;
      }

      if (!data.questions || data.questions.length === 0) {
        setErrorMsg(
          "Try Out ini belum memiliki soal. Admin perlu memasang soal di Panel Admin terlebih dahulu."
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
    <div className="min-h-screen bg-[#FAF9F6] text-[#0E1F3A] flex flex-col">
      <Navbar />

      {phase === "loading" && (
        <main id="main-content" className="mx-auto max-w-3xl px-5 py-16 text-center">
          <p className="text-sm font-medium text-[#4A5568]">
            Menyiapkan sesi ujian Verita Akademi...
          </p>
        </main>
      )}

      {phase === "error" && (
        <main id="main-content" className="mx-auto max-w-xl px-5 py-12">
          <div className="rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-7 text-center">
            <AlertTriangle
              className="mx-auto h-10 w-10 text-[#0E1F3A]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <h1 className="mt-3 font-serif text-lg font-bold text-[#0E1F3A]">
              Try Out Belum Dapat Dibuka
            </h1>
            <p className="mt-2 text-sm text-[#4A5568]">{errorMsg}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded bg-[#0E1F3A] px-5 py-2.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Kembali ke Dashboard
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded border border-[#0E1F3A]/25 bg-[#FAF9F6] px-5 py-2.5 text-xs font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
              >
                Masuk / Daftar
              </Link>
            </div>
          </div>
        </main>
      )}

      {phase === "exam" && currentQ && (
        <main id="main-content" className="mx-auto max-w-6xl px-5 py-5 w-full flex-1">
          <div className="sticky top-[68px] z-30 mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-[#0E1F3A]/15 bg-[#FAF9F6]/95 px-4 py-3 backdrop-blur sm:px-5">
            <div>
              <h1 className="font-serif text-sm font-bold text-[#0E1F3A]">
                {tryoutMeta?.judul}
              </h1>
              <p className="verita-tabular text-xs font-semibold text-[#4A5568]">
                Soal {currentIdx + 1} dari {questions.length} ·{" "}
                <span className="text-[#2F5D8C]">{currentQ.topik}</span>
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="verita-tabular flex min-h-[44px] items-center gap-1.5 rounded bg-[#0E1F3A] px-3.5 py-2 text-sm font-bold text-[#FAF9F6]">
                <Clock className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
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
                className="min-h-[44px] rounded bg-[#2F5D8C] px-4 py-2 text-xs font-bold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#0E1F3A] active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? "Menilai..." : "Kumpulkan"}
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
                    const selected = answers[currentQ.id] === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => selectAnswer(currentQ.id, key)}
                        className={`flex min-h-[52px] w-full items-start gap-3.5 rounded border p-4 text-left text-sm transition-colors duration-150 ${
                          selected
                            ? "border-2 border-[#0E1F3A] bg-[#EEF1F5]"
                            : "border-[#0E1F3A]/15 bg-[#FAF9F6] hover:border-[#2F5D8C]"
                        }`}
                      >
                        <span
                          className={`verita-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded text-xs font-bold ${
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
              </div>

              <div className="mt-8 grid grid-cols-2 gap-2.5 border-t border-[#0E1F3A]/10 pt-5 sm:flex sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded border border-[#0E1F3A]/25 px-4 py-2.5 text-xs font-bold text-[#0E1F3A] hover:bg-[#EEF1F5] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  Sebelumnya
                </button>

                <button
                  type="button"
                  disabled={currentIdx === questions.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded bg-[#0E1F3A] px-4 py-2.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C] disabled:opacity-40 sm:order-3"
                >
                  Selanjutnya
                  <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleDoubtful(currentQ.id)}
                  className={`col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded border px-4 py-2.5 text-xs font-bold sm:order-2 sm:col-span-1 ${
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
                Terjawab: {answeredCount} / {questions.length} (Tersimpan otomatis)
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isDoubt = Boolean(doubtful[q.id]);
                  let bgClass = "bg-[#FAF9F6] text-[#0E1F3A] border-[#0E1F3A]/20";
                  if (isDoubt) bgClass = "bg-[#C9A227] text-[#0E1F3A] border-[#C9A227]";
                  else if (isAnswered)
                    bgClass = "bg-[#2F5D8C] text-[#FAF9F6] border-[#2F5D8C]";

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`verita-tabular flex h-11 items-center justify-center rounded border text-xs font-bold ${bgClass} ${
                        idx === currentIdx ? "ring-2 ring-[#0E1F3A] ring-offset-1" : ""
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
        <main id="main-content" className="mx-auto max-w-5xl px-5 py-10 w-full space-y-6">
          <div className="rounded bg-[#0E1F3A] p-7 text-[#FAF9F6]">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-5">
                <div className="rounded bg-[#C9A227] px-5 py-4 text-center text-[#0E1F3A]">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em]">
                    Skor Akhir
                  </span>
                  <span className="verita-tabular mt-0.5 block font-serif text-3xl font-bold">
                    {resultData.attempt.skor}
                  </span>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#C9A227]">
                    {resultData.attempt.lulus ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        <span>Lulus Passing Grade (≥ {resultData.tryout.passing_grade})</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        <span>
                          Belum Mencapai Passing Grade ({resultData.tryout.passing_grade})
                        </span>
                      </>
                    )}
                  </div>
                  <h1 className="mt-1.5 font-serif text-2xl font-bold">
                    {resultData.tryout.judul}
                  </h1>
                  <p className="mt-1 text-sm text-[#EEF1F5]/85">
                    Kode anonim Anda:{" "}
                    <strong className="text-[#FAF9F6]">
                      {resultData.attempt.anon_code}
                    </strong>
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center justify-center rounded bg-[#C9A227] px-5 py-2.5 text-xs font-bold text-[#0E1F3A] hover:bg-[#FAF9F6]"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
              <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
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
                        <span className="text-[#0E1F3A]">{stat.topik}</span>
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
                <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                  Ranking Anonim Angkatan
                </h2>
                <Trophy className="h-5 w-5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div className="mt-4 divide-y divide-[#0E1F3A]/10 text-sm">
                {resultData.leaderboard.map((row, i) => (
                  <div
                    key={`${row.code}-${i}`}
                    className={`flex items-center justify-between py-2.5 px-2.5 rounded ${
                      row.is_you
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
                      <span className="text-[#4A5568]">{row.durasi_menit} mnt</span>
                      <span className="w-10 text-right font-bold">{row.skor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6">
            <div className="flex items-center gap-2.5">
              {resultData.can_see_review ? (
                <Unlock className="h-5 w-5 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5 text-[#4A5568]" strokeWidth={1.8} aria-hidden="true" />
              )}
              <div>
                <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                  Pembahasan &amp; Dasar Hukum Soal
                </h2>
                <p className="text-xs text-[#4A5568]">
                  {resultData.can_see_review
                    ? "Pembahasan sudah dibuka oleh Admin."
                    : "Pembahasan terkunci sampai periode Try Out ditutup oleh Admin."}
                </p>
              </div>
            </div>

            {!resultData.can_see_review ? (
              <div className="mt-5 rounded border border-dashed border-[#0E1F3A]/25 bg-[#EEF1F5] p-6 text-center">
                <Lock className="mx-auto h-7 w-7 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-[#0E1F3A]">
                  Pembahasan belum dibuka
                </p>
                <p className="mt-1 text-xs text-[#4A5568]">
                  Kunci jawaban dan pembahasan lengkap akan tampil di sini setelah Admin
                  membuka pembahasan di Panel Admin.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {resultData.review.map((q, idx) => {
                  const isRight = q.pilihan_user === q.kunci;
                  return (
                    <div key={q.kode} className="rounded border border-[#0E1F3A]/15 p-4 text-sm">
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
                            : `Jawaban Anda: ${q.pilihan_user ?? "Kosong"} · Kunci: ${q.kunci}`}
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
        <div className="min-h-screen bg-[#FAF9F6] p-12 text-center text-sm text-[#4A5568]">
          Memuat halaman Try Out...
        </div>
      }
    >
      <DynamicTryOutContent />
    </Suspense>
  );
}
