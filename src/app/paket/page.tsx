"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Upload, ShieldCheck, ArrowLeft, AlertCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PACKAGES } from "@/data/mockData";
import { createSupabaseBrowserClient } from "@/lib/supabase";

function PaketContent() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("pilih") || "kelas-pacioli";
  const paidPackages = PACKAGES.filter((p) => p.harga > 0);
  const [selectedSlug, setSelectedSlug] = useState(
    paidPackages.some((p) => p.slug === initialSlug) ? initialSlug : "kelas-pacioli"
  );
  const [nama, setNama] = useState("");
  const [wa, setWa] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  const selectedPkg =
    paidPackages.find((p) => p.slug === selectedSlug) ?? paidPackages[paidPackages.length - 1];

  useEffect(() => {
    async function checkAuth() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setIsLoggedIn(false);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setIsLoggedIn(Boolean(user));
    }
    checkAuth();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setSubmitting(false);
      setErrorMsg("Koneksi database belum aktif.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSubmitting(false);
      setErrorMsg("Silakan masuk atau daftar akun terlebih dahulu sebelum mengunggah bukti pembayaran.");
      return;
    }

    const { data: pkgRow, error: pkgErr } = await supabase
      .from("packages")
      .select("id")
      .eq("slug", selectedPkg.slug)
      .maybeSingle();

    if (pkgErr || !pkgRow) {
      setSubmitting(false);
      setErrorMsg("Paket tidak ditemukan di database. Coba muat ulang halaman.");
      return;
    }

    const { error: insertErr } = await supabase.from("payments").insert({
      user_id: user.id,
      package_id: pkgRow.id,
      nominal: selectedPkg.harga,
      bukti_url: fileName || "bukti-transfer-uploaded",
      catatan: `Nama: ${nama} | WA: ${wa}`,
      status: "pending",
    });

    setSubmitting(false);
    if (insertErr) {
      setErrorMsg(`Gagal menyimpan konfirmasi: ${insertErr.message}`);
      return;
    }

    setSubmitted(true);
  }

  return (
    <main id="main-content" className="mx-auto max-w-5xl px-5 py-10 flex-1 w-full">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#2F5D8C] transition-colors duration-150 hover:text-[#0E1F3A]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        Kembali ke Beranda
      </Link>

      <div className="mt-3">
        <span className="verita-gold-rule" aria-hidden="true" />
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-[#2F5D8C]">
          Verita Akademi
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold text-[#0E1F3A] sm:text-3xl">
          Pendaftaran &amp; Konfirmasi Pembayaran
        </h1>
        <p className="mt-1.5 max-w-[65ch] text-sm text-[#4A5568]">
          Pilih paket belajar, lakukan transfer atau QRIS, lalu unggah bukti bayar. Tim
          Verita memverifikasi dan mengaktifkan akses maksimal 1x24 jam.
        </p>
      </div>

      {isLoggedIn === false && !submitted && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-4 text-xs text-[#0E1F3A]">
          <div className="flex items-center gap-2">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-[#2F5D8C]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span>
              Anda belum masuk. Masuk atau daftar akun Verita terlebih dahulu agar paket
              langsung terhubung ke akun Anda.
            </span>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-[40px] items-center rounded bg-[#0E1F3A] px-4 py-2 font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
          >
            Masuk / Daftar
          </Link>
        </div>
      )}

      {submitted ? (
        <div className="mt-8 rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] p-8 text-center">
          <CheckCircle2
            className="mx-auto h-11 w-11 text-[#2F5D8C]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <h2 className="mt-4 font-serif text-2xl font-bold text-[#0E1F3A]">
            Bukti Pembayaran Diterima
          </h2>
          <p className="mt-2 mx-auto max-w-[56ch] text-sm text-[#4A5568]">
            Terima kasih <strong className="text-[#0E1F3A]">{nama}</strong>. Konfirmasi
            untuk paket <strong className="text-[#0E1F3A]">{selectedPkg.nama}</strong>{" "}
            sudah tercatat dan sedang diverifikasi. Informasi aktivasi akan disampaikan ke
            WhatsApp <strong className="verita-tabular text-[#0E1F3A]">{wa}</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center rounded bg-[#0E1F3A] px-5 py-2.5 text-sm font-bold text-[#FAF9F6] hover:bg-[#2F5D8C]"
            >
              Ke Dashboard Peserta
            </Link>
            <Link
              href="/tryout/mini-gratis"
              className="inline-flex min-h-[44px] items-center rounded border border-[#0E1F3A]/25 bg-[#FAF9F6] px-5 py-2.5 text-sm font-semibold text-[#0E1F3A] hover:bg-[#EEF1F5]"
            >
              Coba Mini TO Gratis
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded border border-[#0E1F3A]/15 bg-[#EEF1F5] p-5">
              <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
                1. Pilih Paket
              </h2>
              <div className="mt-3 space-y-2.5">
                {paidPackages.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setSelectedSlug(p.slug)}
                    className={`min-h-[64px] w-full rounded border p-3.5 text-left transition-colors duration-150 ${
                      selectedSlug === p.slug
                        ? "border-2 border-[#0E1F3A] bg-[#FAF9F6]"
                        : "border-[#0E1F3A]/15 bg-[#FAF9F6]/70 hover:border-[#2F5D8C]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0E1F3A]">{p.nama}</span>
                      <span className="verita-tabular text-sm font-bold text-[#2F5D8C]">
                        {p.hargaLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#4A5568]">{p.durasi}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded bg-[#0E1F3A] p-5 text-[#FAF9F6]">
              <h2 className="font-serif text-base font-bold text-[#FAF9F6]">
                2. Instruksi Transfer / QRIS
              </h2>
              <p className="mt-2 text-xs text-[#EEF1F5]/85">
                Nominal pembayaran untuk paket terpilih:{" "}
                <strong className="verita-tabular text-[#C9A227]">
                  {selectedPkg.hargaLabel}
                </strong>
              </p>
              <div className="mt-3 rounded border border-[#EEF1F5]/15 bg-[#FAF9F6]/5 p-3.5 text-xs space-y-1">
                <p className="font-bold text-[#FAF9F6]">Rekening Resmi Verita Indonesia</p>
                <p className="verita-tabular text-xs font-semibold text-[#C9A227]">
                  [NOMOR REKENING AKAN DIISI SEBELUM LAUNCH]
                </p>
                <p className="text-[#EEF1F5]/80">a.n. Verita Indonesia (verita.id)</p>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-[#EEF1F5]/85">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[#C9A227]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                Invoice resmi tersedia untuk klaim pelatihan perusahaan.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded border border-[#0E1F3A]/15 bg-[#FAF9F6] p-6 lg:col-span-7 space-y-4"
          >
            <h2 className="font-serif text-base font-bold text-[#0E1F3A]">
              3. Unggah Bukti Pembayaran
            </h2>

            <div>
              <label
                htmlFor="paket-nama"
                className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]"
              >
                Nama Lengkap Peserta
              </label>
              <input
                id="paket-nama"
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Sesuai nama untuk sertifikat Verita Akademi"
                className="mt-1.5 min-h-[44px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3.5 py-2.5 text-sm text-[#0E1F3A] focus:border-[#2F5D8C] focus:bg-[#FAF9F6]"
              />
            </div>

            <div>
              <label
                htmlFor="paket-wa"
                className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]"
              >
                Nomor WhatsApp Aktif
              </label>
              <input
                id="paket-wa"
                type="tel"
                required
                value={wa}
                onChange={(e) => setWa(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="verita-tabular mt-1.5 min-h-[44px] w-full rounded border border-[#0E1F3A]/20 bg-[#EEF1F5] px-3.5 py-2.5 text-sm text-[#0E1F3A] focus:border-[#2F5D8C] focus:bg-[#FAF9F6]"
              />
            </div>

            <div>
              <label
                htmlFor="paket-bukti"
                className="block text-xs font-bold uppercase tracking-[0.08em] text-[#0E1F3A]"
              >
                Bukti Transfer (JPG / PNG / PDF)
              </label>
              <label
                htmlFor="paket-bukti"
                className="mt-1.5 flex min-h-[110px] cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-[#0E1F3A]/25 bg-[#EEF1F5] px-4 py-6 text-center transition-colors duration-150 hover:border-[#2F5D8C]"
              >
                <Upload className="h-6 w-6 text-[#2F5D8C]" strokeWidth={1.8} aria-hidden="true" />
                <span className="mt-2 text-xs font-semibold text-[#0E1F3A]">
                  {fileName ? fileName : "Klik untuk memilih file bukti transfer"}
                </span>
                <span className="mt-0.5 text-xs text-[#4A5568]">Maksimal 5 MB</span>
              </label>
              <input
                id="paket-bukti"
                type="file"
                accept="image/*,.pdf"
                required
                className="sr-only"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded border-l-4 border-[#C9A227] bg-[#EEF1F5] p-3 text-xs font-semibold text-[#0E1F3A]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full rounded bg-[#0E1F3A] py-3 text-sm font-bold text-[#FAF9F6] transition-[transform,background-color] duration-150 hover:bg-[#2F5D8C] active:scale-[0.98] disabled:opacity-60"
            >
              {submitting
                ? "Mengirim..."
                : `Kirim Konfirmasi Pembayaran (${selectedPkg.hargaLabel})`}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}

export default function PaketPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E1F3A]">
      <Navbar />
      <Suspense fallback={<div className="p-10 text-center text-sm text-[#4A5568]">Memuat halaman paket...</div>}>
        <PaketContent />
      </Suspense>
      <Footer />
    </div>
  );
}
