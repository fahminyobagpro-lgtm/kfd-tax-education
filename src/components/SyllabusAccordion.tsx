"use client";

import { useState } from "react";
import { ChevronDown, BookOpen } from "lucide-react";
import type { SyllabusSession } from "@/data/mockData";
import { LAST_CONTENT_UPDATE } from "@/data/mockData";
import { VeritaQualityStamp } from "@/components/VeritaLogo";

interface SyllabusAccordionProps {
  sessions: SyllabusSession[];
}

export function SyllabusAccordion({ sessions }: SyllabusAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="border-y border-[#0E1F3A]/20 bg-[#FAF9F6]">
      <div className="divide-y divide-[#0E1F3A]/15">
        {sessions.map((s, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `silabus-sesi-${s.sesi}`;
          const btnId = `silabus-btn-${s.sesi}`;

          return (
            <div key={s.sesi} className="relative">
              {isOpen && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#C9A227]"
                />
              )}
              <h3>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-[#EEF1F5]/70 sm:px-6"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="verita-tabular shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-[#2F5D8C]">
                      Sesi {String(s.sesi).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-base font-bold leading-snug text-[#0E1F3A] sm:text-lg">
                      {s.judul}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5568] sm:inline">
                      Tingkat {s.tingkat}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#0E1F3A] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#2F5D8C]" : ""
                      }`}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </h3>

              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className="border-t border-[#0E1F3A]/10 bg-[#EEF1F5]/55 px-5 py-4 sm:px-6 sm:pl-[92px]"
                >
                  <p className="max-w-[70ch] text-sm leading-relaxed text-[#0E1F3A]">
                    {s.subMateri}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#0E1F3A]/10">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F5D8C]">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                      <span>Rujukan: {s.sumberUtama}</span>
                    </p>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4A5568] sm:hidden">
                      Tingkat {s.tingkat}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#0E1F3A]/15 bg-[#EEF1F5]/40 px-5 py-3.5 sm:px-6">
        <VeritaQualityStamp
          dasar="PMK 55/2026 · UU HPP · PP 58/2023"
          pembaruan={LAST_CONTENT_UPDATE}
        />
      </div>
    </div>
  );
}
