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
        setErrorMsg("Koneksi database belum aktif.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.rpc("get_bank_soal", {
        p_topic_kode: selectedTopic,
      });

      if (error) {
        setErrorMsg(`Gagal memuat bank soal: ${error.message}`);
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
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A]">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-5xl px-5 py-8 flex-1 w-full">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2F5D8C] hover:text-[#0E1F3A]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          Kembali ke Dashboard
        </Link>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="verita-gold-rule" aria-hidden="true" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
              Verita Akademi · Latihan Mandiri
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-[#0E1F3A] sm:text-3xl">
              Bank Soal per Topik
            </h1>
            <p className="mt-1 text-sm text-[#4A5568]">
              Pilih opsi jawaban untuk melihat kunci, pembahasan, dan dasar hukum publiknya.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/tryout/simulasi"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#0E1F3A] bg-[#FAF9F6] px-4 py-2 text-xs font-bold text-[#0E1F3A] hover:bg-[#EEF1F5]"
            >
              Simulasi CAT On-Demand
            </Link>
            {!hasPaidAccess && (
              <Link
                href="/paket?pilih=tryout-only"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[#0E1F3A] px-4 py-2 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                Buka Seluruh Bank Soal
              </Link>
            )}
          </div>
        </div>

        {/* FILTER TOPIK */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopic("ALL")}
            className={`min-h-[40px] rounded px-3.5 py-2 text-xs font-bold transition-colors duration-150 ${
              selectedTopic === "ALL"
                ? "bg-[#0E1F3A] text-[#FAF9F6]"
                : "border border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
            }`}
          >
            Semua Topik
          </button>
          {topics.map((t) => (
            <button
              key={t.kode}
              type="button"
              onClick={() => setSelectedTopic(t.kode)}
              className={`min-h-[40px] rounded px-3.5 py-2 text-xs font-bold transition-colors duration-150 ${
                selectedTopic === t.kode
                  ? "bg-[#0E1F3A] text-[#FAF9F6]"
                  : "border border-[#0E1F3A]/15 bg-[#EEF1F5] text-[#0E1F3A] hover:border-[#2F5D8C]"
              }`}
            >
              {t.kode}
            </button>
          ))}
        </div>

        {loading && (
          <div className="mt-8 rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-8 text-center text-sm text-[#4A5568]">
            Memuat bank soal dari server...
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-6 rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-4 text-xs font-semibold text-[#0E1F3A]"
          >
            {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && questions.length === 0 && (
          <div className="mt-8 rounded border border-dashed border-[#0E1F3A]/25 bg-[#EEF1F5] p-8 text-center">
            <p className="font-serif text-base font-bold text-[#0E1F3A]">
              Belum ada soal pada topik ini
            </p>
            <p className="mt-1 text-xs text-[#4A5568]">
              Soal ditambahkan secara bertahap melalui Panel Admin Verita.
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
                  className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E1F3A]/10 pb-3">
                    <span className="verita-tabular text-xs font-bold text-[#2F5D8C]">
                      #{idx + 1} · {q.kode} ({q.topik_nama})
                    </span>
                    <span className="rounded bg-[#EEF1F5] px-2.5 py-0.5 text-xs font-semibold text-[#4A5568]">
                      {q.kesulitan}
                    </span>
                  </div>

                  <p className="mt-4 max-w-[70ch] text-sm font-medium leading-relaxed text-[#0E1F3A] sm:text-base">
                    {q.pertanyaan}
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {(["A", "B", "C", "D"] as Choice[]).map((key) => {
                      const picked = userChoice === key;
                      let style =
                        "border-[#0E1F3A]/15 bg-[#FAF9F6] hover:border-[#2F5D8C] hover:bg-[#EEF1F5]";
                      if (isAnswered) {
                        if (key === q.kunci) {
                          style = "border-2 border-[#2F5D8C] bg-[#EEF1F5] text-[#0E1F3A]";
                        } else if (picked && key !== q.kunci) {
                          style = "border-2 border-[#C9A227] bg-[#EEF1F5] text-[#0E1F3A]";
                        }
                      }

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setChosen((prev) => ({ ...prev, [q.id]: key }))}
                          className={`flex min-h-[48px] w-full items-start gap-3 rounded border p-3.5 text-left text-sm transition-colors duration-150 ${style}`}
                        >
                          <span className="verita-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#EEF1F5] text-xs font-bold text-[#2F5D8C]">
                            {key}
                          </span>
                          <span className="leading-relaxed">{q.opsi[key]}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`mt-4 rounded border-l-4 bg-[#EEF1F5] p-4 text-xs text-[#0E1F3A] space-y-1.5 ${
                        isRight ? "border-[#2F5D8C]" : "border-[#C9A227]"
                      }`}
                    >
                      <p className="flex items-center gap-1.5 font-bold">
                        {isRight ? (
                          <>
                            <CheckCircle2
                              className="h-4 w-4 text-[#2F5D8C]"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                            Jawaban tepat ({q.kunci})
                          </>
                        ) : (
                          <>
                            <XCircle
                              className="h-4 w-4 text-[#0E1F3A]"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                            Belum tepat · Kunci jawaban: {q.kunci}
                          </>
                        )}
                      </p>
                      <p className="max-w-[70ch] leading-relaxed text-[#4A5568]">
                        {q.pembahasan}
                      </p>
                      <p className="inline-flex items-center gap-1 font-semibold text-[#2F5D8C]">
                        <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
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
