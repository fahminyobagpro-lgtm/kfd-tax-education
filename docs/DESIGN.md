# Design System — KFD Tax Education

## 1. Identitas & Arah Visual
- **Karakter:** Institusi edukasi perpajakan profesional yang tenang, terstruktur, dan tepercaya (untuk staf pajak swasta, akuntan, dan calon peserta UKP BPPK).
- **Dials:** `ENERGY: 2 (Balanced)` | `RHYTHM: 2 (Varied)` | `MOTION: 1 (Subtle, purposeful micro-interactions only)`.
- **Mode:** Light-first (keterbacaan tinggi untuk bacaan soal panjang dan regulasi).

## 2. Palet Warna (Terverifikasi WCAG AA)
- **Primary Ink / Surface Gelap:** `#0B1F3A` (Deep Navy)
- **Accent Utama (di latar gelap):** `#10B981` (`emerald-500`) dengan teks `#0B1F3A` (rasio **6,51:1 PASS AA**)
- **Accent Utama (tombol di latar terang):** `#047857` (`emerald-700`) dengan teks `#FFFFFF` (rasio **5,48:1 PASS AA**)
- **Status Ragu-Ragu / Peringatan:** `#F59E0B` (`amber-500`) / `#FEF3C7` dengan teks `#78350F` (rasio **8,75:1 PASS AA**)
- **Neutral Base:** `#F8FAFC` (`slate-50`), `#FFFFFF`, border `#E2E8F0` (`slate-200`), teks utama `#0F172A`, teks sekunder `#475569` (`slate-600`, rasio **7,58:1 PASS AA**)

## 3. Tipografi
- **Sans (UI & Bacaan):** `Plus Jakarta Sans` (`--font-jakarta`) — geometris bersih, nyaman untuk paragraf soal perpajakan berbahasa Indonesia.
- **Mono (Timer, Kode Soal, Skor):** `IBM Plex Mono` (`--font-mono-code`) — angka tabular yang tegas untuk countdown CBT dan nomor soal.

## 4. Aksesibilitas & Responsivitas
- Minimum tap target mobile: `44×44px` (`min-h-[44px]`).
- Semua kontrol interaktif aktif memakai `cursor: pointer`; disabled memakai `cursor: not-allowed`.
- Focus indicator jelas (`:focus-visible` outline 2px `#0B1F3A`).
- Menghormati `prefers-reduced-motion: reduce`.
- Tanpa em dash (`—`) pada teks antarmuka; data/angka selalu nyata atau diberi label jujur.
