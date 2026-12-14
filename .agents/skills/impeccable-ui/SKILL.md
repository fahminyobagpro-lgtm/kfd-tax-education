---
name: impeccable-ui
description: Standar kualitas UI/UX dan frontend untuk menghasilkan antarmuka web yang rapi, modern, responsif, aksesibel, dan bebas cacat visual. Gunakan saat membuat atau mereview halaman, komponen, layout, atau styling di Next.js.
---

# Impeccable UI & Frontend Quality

Gunakan skill ini saat membangun atau memperbaiki tampilan antarmuka web.

## Standar Desain & Visual
1. **Hierarki Visual**: Pastikan ukuran font, ketebalan, dan warna membedakan judul, subjudul, isi, dan label sekunder dengan jelas.
2. **Spacing & Alignment**: Gunakan ritme spasi yang konsisten (kelipatan 4px/8px), padding yang lega, dan alignment yang presisi di semua ukuran layar.
3. **Kontras & Warna**: Pastikan rasio kontras teks memenuhi standar aksesibilitas (WCAG AA), dengan palet warna yang harmonis dan tidak berlebihan.
4. **State Lengkap**: Setiap komponen interaktif wajib memiliki state `hover`, `focus-visible`, `disabled`, `loading`, dan `empty/error state` yang jelas.

## Standar Kode Frontend
- **Responsif**: Uji layout untuk mobile (`375px`), tablet, dan desktop (`1280px+`) tanpa horizontal overflow.
- **Komponen Modular**: Pecah UI yang kompleks menjadi komponen kecil yang reusable dan mudah dirawat.
- **Aksesibilitas**: Gunakan elemen semantik HTML (`button`, `nav`, `main`, `label`), atribut `aria-*` bila perlu, dan dukungan navigasi keyboard.
