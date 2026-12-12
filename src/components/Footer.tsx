import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#0B1F3A] text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <GraduationCap className="h-6 w-6 text-emerald-400" aria-hidden="true" />
            <span className="text-lg font-bold">KFD Tax Education</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Platform persiapan Uji Kompetensi Perpajakan (UKP) berbasis kelas live dan
            simulasi CAT/CBT 1:1 untuk staf pajak swasta, akuntan, dan masyarakat umum.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            Navigasi
          </h2>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              <Link
                href="/#silabus"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-white md:min-h-0 md:py-1"
              >
                Silabus UKP Tingkat B
              </Link>
            </li>
            <li>
              <Link
                href="/#paket"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-white md:min-h-0 md:py-1"
              >
                Paket &amp; Harga
              </Link>
            </li>
            <li>
              <Link
                href="/tryout/mini-gratis"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-white md:min-h-0 md:py-1"
              >
                Simulasi Mini TO Gratis
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-white md:min-h-0 md:py-1"
              >
                Dashboard Peserta
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            Disclaimer
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            KFD Tax Education adalah platform bimbingan belajar independen dan tidak
            berafiliasi dengan Kementerian Keuangan, BPPK, maupun DJP. Seluruh materi
            dan soal latihan disusun secara mandiri berdasarkan peraturan perpajakan
            yang berlaku untuk publik.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-300">
        © 2026 KFD Tax Education. All rights reserved.
      </div>
    </footer>
  );
}
