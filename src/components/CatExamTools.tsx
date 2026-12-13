"use client";

import { useState } from "react";
import { X, Calculator, StickyNote, Table2, BookOpen } from "lucide-react";
import type { CatReferenceDoc } from "@/data/catReferences";

/**
 * Evaluator ekspresi aritmetika aman (+, -, *, /, tanda kurung, angka desimal)
 * tanpa menggunakan eval() atau Function() bebas.
 */
function safeEvalArithmetic(raw: string): number {
  const cleaned = raw.replace(/\s+/g, "");
  if (!cleaned || !/^[0-9+\-*/().]+$/.test(cleaned)) {
    throw new Error("Invalid expression");
  }

  let pos = 0;

  function parseExpression(): number {
    let val = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === "+" || cleaned[pos] === "-")) {
      const op = cleaned[pos++];
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parseFactor();
    while (pos < cleaned.length && (cleaned[pos] === "*" || cleaned[pos] === "/")) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        val = val / right;
      } else {
        val = val * right;
      }
    }
    return val;
  }

  function parseFactor(): number {
    if (cleaned[pos] === "+") {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    if (cleaned[pos] === "(") {
      pos++;
      const val = parseExpression();
      if (cleaned[pos] !== ")") throw new Error("Missing closing parenthesis");
      pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) {
      pos++;
    }
    if (start === pos) throw new Error("Expected number");
    const num = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error("Invalid number");
    return num;
  }

  const result = parseExpression();
  if (pos !== cleaned.length) throw new Error("Unexpected trailing characters");
  return result;
}

/* ==================== KALKULATOR MENGAMBANG ==================== */
export function CatCalculatorPanel({ onClose }: { onClose: () => void }) {
  const [expr, setExpr] = useState("");
  const [display, setDisplay] = useState("0");

  const keys = [
    "7", "8", "9", "/",
    "4", "5", "6", "*",
    "1", "2", "3", "-",
    "C", "0", ".", "+",
    "(", ")", "⌫", "=",
  ];

  function handleKey(k: string) {
    if (k === "C") {
      setExpr("");
      setDisplay("0");
      return;
    }
    if (k === "⌫") {
      const next = expr.slice(0, -1);
      setExpr(next);
      setDisplay(next || "0");
      return;
    }
    if (k === "=") {
      try {
        const res = safeEvalArithmetic(expr || "0");
        const formatted = Number.isInteger(res) ? String(res) : String(Number(res.toFixed(6)));
        setExpr(formatted);
        setDisplay(formatted);
      } catch {
        setDisplay("Error");
        setExpr("");
      }
      return;
    }
    const next = expr + k;
    setExpr(next);
    setDisplay(next);
  }

  return (
    <div
      role="dialog"
      aria-label="Kalkulator Ujian CAT"
      className="fixed bottom-4 right-4 z-50 w-[280px] max-w-[calc(100vw-2rem)] border border-[#0E1F3A] bg-[#FAF9F6] shadow-xl"
    >
      <div className="flex items-center justify-between bg-[#0E1F3A] px-3.5 py-2.5 text-[#FAF9F6]">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em]">
          <Calculator className="h-3.5 w-3.5 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
          Kalkulator
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kalkulator"
          className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#EEF1F5] hover:bg-[#2F5D8C]"
        >
          <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
      <div className="p-3">
        <input
          type="text"
          readOnly
          value={display}
          aria-label="Layar hasil kalkulator"
          className="verita-tabular w-full border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3 py-2.5 text-right font-mono text-base font-bold text-[#0E1F3A]"
        />
        <div className="mt-2.5 grid grid-cols-4 gap-1.5">
          {keys.map((k) => {
            const isOp = ["/", "*", "-", "+", "(", ")"].includes(k);
            const isEq = k === "=";
            const isClear = k === "C" || k === "⌫";
            return (
              <button
                key={k}
                type="button"
                onClick={() => handleKey(k)}
                className={`verita-tabular min-h-[40px] rounded-[2px] border text-xs font-bold transition-colors duration-100 ${
                  isEq
                    ? "border-[#0E1F3A] bg-[#0E1F3A] text-[#C9A227] hover:bg-[#2F5D8C] hover:text-[#FAF9F6]"
                    : isOp
                      ? "border-[#2F5D8C]/30 bg-[#EEF1F5] text-[#2F5D8C] hover:bg-[#2F5D8C] hover:text-[#FAF9F6]"
                      : isClear
                        ? "border-[#0E1F3A]/20 bg-[#EEF1F5] text-[#0E1F3A] hover:bg-[#C9A227]"
                        : "border-[#0E1F3A]/15 bg-[#FAF9F6] text-[#0E1F3A] hover:bg-[#EEF1F5]"
                }`}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== CATATAN CEPAT (NOTE) ==================== */
export function CatNotePanel({
  value,
  onChange,
  onClose,
}: {
  value: string;
  onChange: (next: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-label="Catatan Cepat Ujian"
      className="fixed bottom-4 left-4 z-50 w-[320px] max-w-[calc(100vw-2rem)] border border-[#0E1F3A] bg-[#FAF9F6] shadow-xl"
    >
      <div className="flex items-center justify-between bg-[#0E1F3A] px-3.5 py-2.5 text-[#FAF9F6]">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em]">
          <StickyNote className="h-3.5 w-3.5 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
          Catatan Cepat (Note)
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup catatan"
          className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#EEF1F5] hover:bg-[#2F5D8C]"
        >
          <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
      <div className="p-3">
        <textarea
          rows={6}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Catat angka sementara, koreksi fiskal, atau perhitungan PPh/PPN..."
          className="w-full resize-y border border-[#0E1F3A]/20 bg-[#EEF1F5]/60 p-2.5 text-xs leading-relaxed text-[#0E1F3A] focus:border-[#2F5D8C] focus:bg-[#FAF9F6]"
        />
      </div>
    </div>
  );
}

/* ==================== MINI SPREADSHEET (SHEET) ==================== */
const COLS = ["A", "B", "C", "D", "E"];
const ROWS = [1, 2, 3, 4, 5, 6];

export function CatSpreadsheetModal({
  cells,
  onChangeCells,
  onClose,
}: {
  cells: Record<string, string>;
  onChangeCells: (next: Record<string, string>) => void;
  onClose: () => void;
}) {
  function evaluateCell(raw: string, map: Record<string, string>): string {
    const trimmed = raw.trim();
    if (!trimmed.startsWith("=")) return trimmed;
    try {
      let expr = trimmed.slice(1).toUpperCase();
      expr = expr.replace(
        /SUM\(([A-E])(\d+):([A-E])(\d+)\)/g,
        (_, c1: string, r1: string, c2: string, r2: string) => {
          const ci1 = COLS.indexOf(c1);
          const ci2 = COLS.indexOf(c2);
          let sum = 0;
          for (let ci = Math.min(ci1, ci2); ci <= Math.max(ci1, ci2); ci++) {
            for (let ri = Math.min(Number(r1), Number(r2)); ri <= Math.max(Number(r1), Number(r2)); ri++) {
              const v = Number(map[`${COLS[ci]}${ri}`] || 0);
              if (Number.isFinite(v)) sum += v;
            }
          }
          return String(sum);
        }
      );
      expr = expr.replace(/([A-E]\d+)/g, (ref) => {
        const v = Number(map[ref] || 0);
        return Number.isFinite(v) ? String(v) : "0";
      });
      const res = safeEvalArithmetic(expr);
      return Number.isInteger(res) ? String(res) : String(Number(res.toFixed(4)));
    } catch {
      return "ERR";
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mini Spreadsheet Alat Bantu Hitung"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1F3A]/60 p-4"
    >
      <div className="w-full max-w-3xl border border-[#0E1F3A] bg-[#FAF9F6]">
        <div className="flex items-center justify-between bg-[#0E1F3A] px-4 py-3 text-[#FAF9F6]">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em]">
            <Table2 className="h-4 w-4 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
            Mini Spreadsheet — Kertas Kerja Hitung
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup spreadsheet"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-[#EEF1F5] hover:bg-[#2F5D8C]"
          >
            <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="p-4">
          <p className="text-xs text-[#4A5568]">
            Ketik angka atau rumus sederhana seperti{" "}
            <code className="bg-[#EEF1F5] px-1 py-0.5 font-mono text-[#0E1F3A]">=A1+B1</code>,{" "}
            <code className="bg-[#EEF1F5] px-1 py-0.5 font-mono text-[#0E1F3A]">=A1*0.11</code>, atau{" "}
            <code className="bg-[#EEF1F5] px-1 py-0.5 font-mono text-[#0E1F3A]">=SUM(A1:A5)</code>{" "}
            lalu tekan Enter / pindah sel.
          </p>

          <div className="mt-3 overflow-x-auto border border-[#0E1F3A]/20">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#EEF1F5] text-[#2F5D8C]">
                  <th className="w-9 border border-[#0E1F3A]/15 py-2 text-center font-bold">#</th>
                  {COLS.map((c) => (
                    <th key={c} className="border border-[#0E1F3A]/15 py-2 text-center font-bold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r}>
                    <th className="verita-tabular border border-[#0E1F3A]/15 bg-[#EEF1F5] py-1.5 text-center font-bold text-[#4A5568]">
                      {r}
                    </th>
                    {COLS.map((c) => {
                      const id = `${c}${r}`;
                      return (
                        <td key={id} className="border border-[#0E1F3A]/15 p-0">
                          <input
                            type="text"
                            aria-label={`Sel ${id}`}
                            value={cells[id] ?? ""}
                            onChange={(e) =>
                              onChangeCells({ ...cells, [id]: e.target.value })
                            }
                            onBlur={(e) => {
                              if (e.target.value.trim().startsWith("=")) {
                                const evaluated = evaluateCell(e.target.value, cells);
                                onChangeCells({ ...cells, [id]: evaluated });
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && (cells[id] ?? "").trim().startsWith("=")) {
                                const evaluated = evaluateCell(cells[id] ?? "", cells);
                                onChangeCells({ ...cells, [id]: evaluated });
                              }
                            }}
                            className="verita-tabular w-full min-w-[92px] bg-[#FAF9F6] px-2.5 py-2 text-xs text-[#0E1F3A] focus:bg-[#EEF1F5] focus:outline-none"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onChangeCells({})}
              className="min-h-[38px] rounded-[2px] border border-[#0E1F3A]/20 px-3.5 py-1.5 text-xs font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
            >
              Bersihkan Sel
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-[2px] bg-[#0E1F3A] px-4 py-1.5 text-xs font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MODAL REFERENSI PERATURAN ==================== */
export function CatReferenceModal({
  doc,
  onClose,
}: {
  doc: CatReferenceDoc;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={doc.judul}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1F3A]/60 p-4"
    >
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-[#0E1F3A] bg-[#FAF9F6]">
        <div className="sticky top-0 flex items-center justify-between bg-[#0E1F3A] px-5 py-3.5 text-[#FAF9F6]">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]">
            <BookOpen className="h-4 w-4 text-[#C9A227]" strokeWidth={1.8} aria-hidden="true" />
            Referensi · {doc.kode}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup referensi"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-[#EEF1F5] hover:bg-[#2F5D8C]"
          >
            <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <h2 className="font-serif text-xl font-bold text-[#0E1F3A]">{doc.judul}</h2>
          <p className="mt-1 text-xs font-semibold text-[#2F5D8C]">Dasar: {doc.dasar}</p>

          <div className="mt-5 space-y-5">
            {doc.poin.map((sec) => (
              <div key={sec.subJudul} className="border-t border-[#0E1F3A]/15 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[#0E1F3A]">
                  {sec.subJudul}
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#4A5568]">
                  {sec.isi.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
