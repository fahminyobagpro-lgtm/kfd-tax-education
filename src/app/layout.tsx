import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-source-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Verita Indonesia: Mengejar yang benar, setiap hari.",
  description:
    "Verita Indonesia adalah ekosistem media dan akademi perpajakan, akuntansi, dan ekonomi. Persiapan Uji Kompetensi Perpajakan (UKP) PMK Nomor 55 Tahun 2026 melalui Verita Akademi dan Verita Pustaka.",
  metadataBase: new URL("https://verita.id"),
  openGraph: {
    title: "Verita Indonesia: Mengejar yang benar, setiap hari.",
    description:
      "Ekosistem media dan akademi perpajakan, akuntansi, dan ekonomi. Berat di latihan, ringan di ujian.",
    url: "https://verita.id",
    siteName: "Verita Indonesia",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body
        className={`${inter.variable} ${sourceSerif4.variable} font-sans antialiased bg-[#FAF9F6] text-[#0E1F3A]`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-[#0E1F3A] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[#FAF9F6] focus:shadow-lg"
        >
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
