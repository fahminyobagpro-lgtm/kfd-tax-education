"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, XCircle, Lock, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createSupabaseBrowserClient } from "@/lib/supabase";

type Choice = "A" | "B" | "C" | "D";

interface BankQuestion {
  id: string;
  kode: string;
  topik_kode: string;
  topik_nama: string;
  kesulitan: string;
  pertanyaan: string;
  opsi: Record<Choice, string>;
  kunci: Choice;
  pembahasan: string;
  dasar_hukum: string;
  is_free: boolean;
}

interface TopicItem {
  kode: string;
  nama: string;
}

export default function BankSoalPage() {
  const [topics, setTopics] = useState<TopicItem[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>("ALL");
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [hasPaidAccess, setHasPaidAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Record<string, Choice>>({});

  useEffect(() => {
    async function loadTopics() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("topics")
        .select("kode, nama")
        .order("urutan");
      if (data) setTopics(data);
    }
    loadTopics();
  }, []);

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);
      setErrorMsg(null);
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setErrorMsg("Supabase belum terhubung.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.rpc("get_bank_soal", {
        p_topic_kode: selectedTopic,
      });

      if (error) {
        setErrorMsg(
          `Gagal memuat bank soal: ${error.message}. Pastikan sprint3_rpc.sql sudah dijalankan di Supabase.`
        );
        setLoading(false);
        return;
      }

      setHasPaidAccess(Boolean(data?.has_paid_access));
      setQuestions((data?.questions as BankQuestion[]) || []);
      setLoading(false);
    }
    loadQuestions();
  }, [selectedTopic]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 flex-1 w-full">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#0B1F3A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Dashboard
        </Link>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0B1F3A] sm:text-3xl">
              Latihan Bank Soal per Topik
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pilih jawaban untuk langsung melihat kunci, pembahasan, dan dasar hukumnya.
            </p>
          </div>
          {!hasPaidAccess && (
            <Link
              href="/paket?pilih=bank-soal-to"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Buka Semua Soal Berbayar
            </Link>
          )}
        </div>

        {/* FILTER TOPIK */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopic("ALL")}
            className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-bold transition-colors duration-150 ${
              selectedTopic === "ALL"
                ? "bg-[#0B1F3A] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            Semua Topik
          </button>
          {topics.map((t) => (
            <button
              key={t.kode}
              type="button"
              onClick={() => setSelectedTopic(t.kode)}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-bold transition-colors duration-150 ${
                selectedTopic === t.kode
                  ? "bg-[#0B1F3A] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {t.kode}
            </button>
          ))}
        </div>

        {loading && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Memuat soal latihan dari Supabase...
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-900"
          >
            {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && questions.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#0B1F3A]">
              Belum ada soal pada topik ini
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Admin dapat menambahkan soal dengan mudah melalui fitur Import CSV di halaman{" "}
              <Link href="/admin" className="font-bold text-emerald-700 underline">
                Admin Panel
              </Link>
              .
            </p>
          </div>
        )}

        {!loading && !errorMsg && questions.length > 0 && (
          <div className="mt-6 space-y-5">
            {questions.map((q, idx) => {
              const userChoice = chosen[q.id];
              const isAnswered = Boolean(userChoice);
              const isRight = userChoice === q.kunci;

              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                      #{idx + 1} · {q.kode} ({q.topik_nama})
                    </span>
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {q.kesulitan}
                    </span>
                  </div>

                  <p className="mt-4 text-sm font-medium leading-relaxed text-slate-900 sm:text-base">
                    {q.pertanyaan}
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {(["A", "B", "C", "D"] as Choice[]).map((key) => {
                      const picked = userChoice === key;
                      let style = "border-slate-200 hover:bg-slate-50";
                      if (isAnswered) {
                        if (key === q.kunci) {
                          style = "border-emerald-600 bg-emerald-50 text-emerald-950";
                        } else if (picked && key !== q.kunci) {
                          style = "border-red-400 bg-red-50 text-red-950";
                        }
                      }

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setChosen((prev) => ({ ...prev, [q.id]: key }))}
                          className={`flex min-h-[48px] w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors duration-150 ${style}`}
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 font-mono text-xs font-bold text-slate-800">
                            {key}
                          </span>
                          <span className="leading-relaxed">{q.opsi[key]}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`mt-4 rounded-xl border p-4 text-xs space-y-1.5 ${
                        isRight
                          ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                          : "border-amber-200 bg-amber-50 text-amber-950"
                      }`}
                    >
                      <p className="flex items-center gap-1.5 font-bold">
                        {isRight ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                            Jawaban Anda Benar ({q.kunci})
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-red-700" aria-hidden="true" />
                            Kurang Tepat · Kunci Jawaban: {q.kunci}
                          </>
                        )}
                      </p>
                      <p className="leading-relaxed">{q.pembahasan}</p>
                      <p className="inline-flex items-center gap-1 font-semibold text-emerald-900">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Dasar Hukum: {q.dasar_hukum}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
