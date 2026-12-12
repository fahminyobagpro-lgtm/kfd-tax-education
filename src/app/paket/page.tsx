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
  const initialSlug = searchParams.get("pilih") || "kelas-intensif";
  const paidPackages = PACKAGES.filter((p) => p.harga > 0);
  const [selectedSlug, setSelectedSlug] = useState(
    paidPackages.some((p) => p.slug === initialSlug) ? initialSlug : "kelas-intensif"
  );
  const [nama, setNama] = useState("");
  const [wa, setWa] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  const selectedPkg =
    paidPackages.find((p) => p.slug === selectedSlug) ?? paidPackages[1];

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
      setErrorMsg("Koneksi database belum aktif. Hubungkan Supabase terlebih dahulu.");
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
    <main id="main-content" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 flex-1 w-full">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:text-[#0B1F3A]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Beranda
      </Link>

      <h1 className="mt-2 text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
        Pendaftaran &amp; Konfirmasi Pembayaran
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Pilih paket belajar, lakukan transfer atau QRIS, lalu unggah bukti bayar. Admin
        akan mengaktifkan akun Anda maksimal 1x24 jam.
      </p>

      {isLoggedIn === false && !submitted && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              Anda belum login. Masuk atau daftar akun terlebih dahulu agar paket langsung
              terhubung ke akun Anda.
            </span>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0B1F3A] px-4 py-2 font-bold text-white hover:bg-[#13325C]"
          >
            Masuk / Daftar
          </Link>
        </div>
      )}

      {submitted ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-[#0B1F3A]">
            Bukti Pembayaran Diterima
          </h2>
          <p className="mt-2 text-sm text-slate-700 max-w-md mx-auto">
            Terima kasih <strong>{nama}</strong>. Konfirmasi untuk paket{" "}
            <strong>{selectedPkg.nama}</strong> sudah tercatat di sistem dan sedang
            diverifikasi admin. Notifikasi aktivasi akan dikirim ke WhatsApp{" "}
            <strong>{wa}</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#13325C]"
            >
              Ke Dashboard Peserta
            </Link>
            <Link
              href="/tryout/mini-gratis"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Coba Mini TO Gratis
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-5">
          {/* PILIH PAKET & REKENING */}
          <div className="space-y-4 md:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-[#0B1F3A]">1. Pilih Paket</h2>
              <div className="mt-3 space-y-2.5">
                {paidPackages.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setSelectedSlug(p.slug)}
                    className={`min-h-[64px] w-full rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                      selectedSlug === p.slug
                        ? "border-[#0B1F3A] bg-slate-50 ring-1 ring-[#0B1F3A]"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B1F3A]">{p.nama}</span>
                      <span className="font-mono text-sm font-extrabold text-emerald-700">
                        {p.hargaLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{p.durasi}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#0B1F3A] p-5 text-white">
              <h2 className="text-sm font-bold">2. Instruksi Transfer / QRIS</h2>
              <p className="mt-2 text-xs text-slate-300">
                Nominal pembayaran untuk paket terpilih:{" "}
                <strong className="font-mono text-emerald-400">
                  {selectedPkg.hargaLabel}
                </strong>
              </p>
              <div className="mt-3 rounded-xl bg-white/10 p-3.5 text-xs space-y-1">
                <p className="font-bold text-white">Rekening Resmi Batch 1</p>
                <p className="font-mono text-xs text-emerald-300">
                  [NOMOR REKENING AKAN DIISI SEBELUM LAUNCH]
                </p>
                <p className="text-slate-300">a.n. KFD Tax Education</p>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                Invoice resmi tersedia untuk klaim pelatihan perusahaan.
              </p>
            </div>
          </div>

          {/* FORM UPLOAD BUKTI */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 md:col-span-3 space-y-4"
          >
            <h2 className="text-sm font-bold text-[#0B1F3A]">
              3. Unggah Bukti Pembayaran
            </h2>

            <div>
              <label
                htmlFor="paket-nama"
                className="block text-xs font-semibold text-slate-700"
              >
                Nama Lengkap Peserta
              </label>
              <input
                id="paket-nama"
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Sesuai nama untuk sertifikat"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B1F3A]"
              />
            </div>

            <div>
              <label
                htmlFor="paket-wa"
                className="block text-xs font-semibold text-slate-700"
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
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B1F3A]"
              />
            </div>

            <div>
              <label
                htmlFor="paket-bukti"
                className="block text-xs font-semibold text-slate-700"
              >
                Bukti Transfer (JPG / PNG / PDF)
              </label>
              <label
                htmlFor="paket-bukti"
                className="mt-1.5 flex min-h-[110px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition-colors duration-150 hover:border-[#0B1F3A]"
              >
                <Upload className="h-6 w-6 text-slate-500" aria-hidden="true" />
                <span className="mt-2 text-xs font-semibold text-slate-800">
                  {fileName ? fileName : "Klik untuk pilih file bukti transfer"}
                </span>
                <span className="mt-0.5 text-xs text-slate-600">Maksimal 5 MB</span>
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
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-900"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white transition-[transform,background-color] duration-150 hover:bg-emerald-800 active:scale-[0.98] disabled:opacity-60"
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
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense fallback={<div className="p-10 text-center text-sm">Memuat halaman paket...</div>}>
        <PaketContent />
      </Suspense>
      <Footer />
    </div>
  );
}
