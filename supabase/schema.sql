-- =============================================================================
-- Verita (verita.id) — Skema Database Supabase (PostgreSQL + RLS)
-- Jalankan di Supabase Dashboard > SQL Editor
-- =============================================================================

-- 1. PROFILES (terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null default '',
  no_wa text,
  instansi text,
  anon_code text unique default ('Peserta #' || upper(substr(md5(random()::text), 1, 4))),
  role text not null default 'peserta' check (role in ('peserta', 'pengajar', 'admin')),
  created_at timestamptz not null default now()
);

-- Trigger otomatis buat profile saat user baru mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, nama)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. PACKAGES & ENROLLMENTS & PAYMENTS
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nama text not null,
  deskripsi text,
  harga integer not null default 0,
  durasi_hari integer not null default 90,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  package_id uuid not null references public.packages(id) on delete cascade,
  mulai timestamptz not null default now(),
  berakhir timestamptz not null,
  status text not null default 'aktif' check (status in ('aktif', 'kedaluwarsa', 'dibatalkan')),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  package_id uuid not null references public.packages(id) on delete cascade,
  nominal integer not null,
  bukti_url text not null,
  catatan text,
  status text not null default 'pending' check (status in ('pending', 'disetujui', 'ditolak')),
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. TOPICS & QUESTIONS (Bank Soal)
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  kode text unique not null,
  nama text not null,
  tingkat text not null check (tingkat in ('A', 'B', 'C')),
  urutan integer not null default 1
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  kode_soal text unique not null,
  topic_id uuid not null references public.topics(id) on delete restrict,
  tingkat text not null check (tingkat in ('A', 'B', 'C')),
  kesulitan text not null default 'Sedang' check (kesulitan in ('Mudah', 'Sedang', 'Sulit')),
  pertanyaan text not null,
  opsi_a text not null,
  opsi_b text not null,
  opsi_c text not null,
  opsi_d text not null,
  kunci text not null check (kunci in ('A', 'B', 'C', 'D')),
  pembahasan text not null,
  dasar_hukum text not null,
  is_free boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 4. TRYOUTS, ATTEMPTS, ANSWERS
create table if not exists public.tryouts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  judul text not null,
  jenis text not null check (jenis in ('mini', 'full', 'latihan')),
  tingkat text not null default 'B' check (tingkat in ('A', 'B', 'C')),
  durasi_menit integer not null default 180,
  passing_grade integer not null default 60,
  is_free boolean not null default false,
  buka_mulai timestamptz,
  tutup_pada timestamptz,
  pembahasan_terbuka boolean not null default false, -- sesuai keputusan: tidak langsung muncul
  maks_percobaan integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.tryout_questions (
  tryout_id uuid not null references public.tryouts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  urutan integer not null,
  primary key (tryout_id, question_id)
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tryout_id uuid not null references public.tryouts(id) on delete cascade,
  mulai timestamptz not null default now(),
  selesai timestamptz,
  skor numeric(5,2),
  lulus boolean,
  status text not null default 'berlangsung' check (status in ('berlangsung', 'selesai'))
);

create table if not exists public.answers (
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  pilihan text check (pilihan in ('A', 'B', 'C', 'D')),
  ragu boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

-- 5. SESSIONS & MATERIALS (Live Class & Modul)
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  nomor_sesi integer not null,
  judul text not null,
  tingkat text not null default 'B',
  jadwal timestamptz,
  pengajar text,
  link_zoom text,
  rekaman_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  judul text not null,
  tipe text not null check (tipe in ('pdf', 'video')),
  url text not null,
  is_free boolean not null default false,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.topics enable row level security;
alter table public.questions enable row level security;
alter table public.tryouts enable row level security;
alter table public.tryout_questions enable row level security;
alter table public.attempts enable row level security;
alter table public.answers enable row level security;
alter table public.sessions enable row level security;
alter table public.materials enable row level security;

-- Helper cek role admin/pengajar
create or replace function public.is_staff()
returns boolean
language sql
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'pengajar')
  );
$$;

-- Helper cek apakah user punya paket aktif
create or replace function public.has_active_enrollment()
returns boolean
language sql
security definer
as $$
  select exists (
    select 1 from public.enrollments
    where user_id = auth.uid()
      and status = 'aktif'
      and berakhir > now()
  );
$$;

-- Profiles: user lihat & edit profilnya sendiri, staff lihat semua
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id or public.is_staff());
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Packages, Topics, Tryouts: publik bisa baca metadata
create policy "packages_public_read" on public.packages for select using (aktif = true or public.is_staff());
create policy "topics_public_read" on public.topics for select using (true);
create policy "tryouts_public_read" on public.tryouts for select using (true);

-- Enrollments & Payments: hanya milik sendiri atau staff
create policy "enrollments_own" on public.enrollments
  for select using (user_id = auth.uid() or public.is_staff());
create policy "payments_own_read" on public.payments
  for select using (user_id = auth.uid() or public.is_staff());
create policy "payments_own_insert" on public.payments
  for insert with check (user_id = auth.uid());

-- Questions: JANGAN ekspos langsung ke peserta biasa saat ujian (akses lewat server/API route agar kunci aman)
create policy "questions_staff_all" on public.questions
  for all using (public.is_staff());

-- Attempts & Answers: hanya milik user sendiri atau staff
create policy "attempts_own" on public.attempts
  for all using (user_id = auth.uid() or public.is_staff());
create policy "answers_own" on public.answers
  for all using (
    exists (
      select 1 from public.attempts a
      where a.id = answers.attempt_id and (a.user_id = auth.uid() or public.is_staff())
    )
  );

-- Sessions & Materials: peserta dengan paket aktif atau konten gratis
create policy "sessions_enrolled" on public.sessions
  for select using (public.has_active_enrollment() or public.is_staff());
create policy "materials_enrolled" on public.materials
  for select using (is_free = true or public.has_active_enrollment() or public.is_staff());

-- =============================================================================
-- SEED DATA AWAL (Paket Batch 1 & Topik UKP Tingkat B)
-- =============================================================================
insert into public.packages (slug, nama, deskripsi, harga, durasi_hari) values
  ('gratis', 'Akun Gratis (Mini TO)', 'Akses 1 Mini Try Out CBT gratis dan webinar bulanan', 0, 365),
  ('bank-soal-to', 'Bank Soal + Try Out CBT', 'Akses 350+ bank soal per topik dan 2x Full Try Out CBT (100 soal / 180 menit) selama 3 bulan', 199000, 90),
  ('kelas-intensif', 'Kelas Intensif UKP Tingkat B', 'Bank Soal + 2x Full TO CBT + 8 sesi live Zoom + rekaman + modul PDF + grup WA diskusi', 750000, 120)
on conflict (slug) do nothing;

insert into public.topics (kode, nama, tingkat, urutan) values
  ('KUP', 'KUP, PPSP & Peradilan Pajak', 'B', 1),
  ('PPH-OP', 'PPh Orang Pribadi & SPT OP', 'B', 2),
  ('PPH-21', 'PPh Pasal 21/26 (termasuk TER)', 'B', 3),
  ('PPH-POTPUT', 'PPh Ps 22, 23, 26 & 4(2) Final', 'B', 4),
  ('PPN', 'PPN, PPnBM & SPT Masa PPN', 'B', 5),
  ('PPH-BADAN', 'PPh Badan & Rekonsiliasi Fiskal', 'B', 6),
  ('AKP', 'Akuntansi Perpajakan', 'B', 7),
  ('PBB-BM', 'PBB-P5L & Bea Meterai', 'B', 8)
on conflict (kode) do nothing;
