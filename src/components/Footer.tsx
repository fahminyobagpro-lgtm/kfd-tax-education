import Link from "next/link";
import { VeritaLogo, LedgerPatternStrip } from "@/components/VeritaLogo";
import { LAST_CONTENT_UPDATE } from "@/data/mockData";

export function Footer() {
  return (
    <footer className="verita-ledger-dark text-[#EEF1F5]">
      <LedgerPatternStrip className="border-b border-[#EEF1F5]/12" />

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <VeritaLogo variant="dark" />
          <p className="mt-4 font-serif text-base font-semibold text-[#C9A227]">
            Mengejar yang benar, setiap hari.
          </p>
          <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-[#EEF1F5]/85">
            Verita Indonesia adalah ekosistem media dan akademi perpajakan, akuntansi, dan
            ekonomi. Standar yang menuntut. Pendampingan yang menuntun.
          </p>
          <p className="mt-4 text-xs text-[#EEF1F5]/80">
            <a href="mailto:halo@verita.id" className="underline underline-offset-2 hover:text-[#C9A227]">
              halo@verita.id
            </a>{" "}
            · verita.id
          </p>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9A227]">
            Ekosistem &amp; Navigasi
          </h2>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              <Link
                href="/kelas-live"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-[#C9A227] lg:min-h-0 lg:py-1"
              >
                Kelas Live (Kelas Pacioli)
              </Link>
            </li>
            <li>
              <Link
                href="/materi"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-[#C9A227] lg:min-h-0 lg:py-1"
              >
                Modul Bacaan (Verita Pustaka)
              </Link>
            </li>
            <li>
              <Link
                href="/bank-soal"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-[#C9A227] lg:min-h-0 lg:py-1"
              >
                Bank Soal per Topik
              </Link>
            </li>
            <li>
              <Link
                href="/tryout/mini-gratis"
                className="inline-flex min-h-[44px] items-center transition-colors duration-150 hover:text-[#C9A227] lg:min-h-0 lg:py-1"
              >
                Simulasi Mini TO Gratis
              </Link>
            </li>
            <li>
              <Link
                href="/koreksi"
                className="inline-flex min-h-[44px] items-center font-semibold transition-colors duration-150 hover:text-[#C9A227] lg:min-h-0 lg:py-1"
              >
                Halaman Koreksi Terbuka
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-5">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9A227]">
            Janji Verita &amp; Independensi
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#EEF1F5]/85">
            <li>
              Setiap materi dan soal mencantumkan sumber regulasi publik (UU, PP, PMK,
              PER) serta literatur akademis yang berlaku.
            </li>
            <li>
              Pembaruan kurikulum terakhir:{" "}
              <strong className="text-[#FAF9F6]">{LAST_CONTENT_UPDATE}</strong>. Temukan
              kekeliruan? Laporkan melalui{" "}
              <Link
                href="/koreksi"
                className="font-semibold text-[#C9A227] underline underline-offset-2"
              >
                Halaman Koreksi Terbuka
              </Link>
              .
            </li>
            <li>
              Verita Indonesia adalah lembaga edukasi independen. Verita Indonesia tidak
              berafiliasi dengan DJP maupun Kementerian Keuangan, dan tidak pernah
              mengklaim akses atau informasi internal instansi.
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#EEF1F5]/12 py-4 text-center text-xs text-[#EEF1F5]/75">
        © 2026 Verita Indonesia (verita.id). Seluruh hak cipta dilindungi.
      </div>
    </footer>
  );
}
