-- =============================================================================
-- Verita (verita.id) — Sprint 3: Server-Side RPC untuk Try Out CBT & Bank Soal
-- Jalankan file ini di Supabase Dashboard > SQL Editor (setelah schema.sql)
-- =============================================================================

-- 1. Mulai atau lanjutkan Try Out (Timer server-side, TANPA mengirim kunci/pembahasan)
create or replace function public.start_or_resume_tryout(p_tryout_slug text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_user_id uuid := auth.uid();
  v_tryout record;
  v_attempt record;
  v_remaining integer;
  v_questions jsonb;
  v_answers jsonb;
begin
  if v_user_id is null then
    return jsonb_build_object('error', 'Silakan login terlebih dahulu.');
  end if;

  select * into v_tryout from public.tryouts where slug = p_tryout_slug;
  if v_tryout is null then
    return jsonb_build_object('error', 'Try Out tidak ditemukan.');
  end if;

  -- Cek akses paket jika Try Out berbayar
  if not v_tryout.is_free and not public.has_active_enrollment() and not public.is_staff() then
    return jsonb_build_object('error', 'Try Out ini khusus peserta paket berbayar.');
  end if;

  -- Cari attempt terakhir user untuk Try Out ini
  select * into v_attempt
  from public.attempts
  where user_id = v_user_id and tryout_id = v_tryout.id
  order by mulai desc
  limit 1;

  -- Jika belum ada attempt, buat baru
  if v_attempt is null then
    insert into public.attempts (user_id, tryout_id, mulai, status)
    values (v_user_id, v_tryout.id, now(), 'berlangsung')
    returning * into v_attempt;
  end if;

  -- Hitung sisa waktu dari server
  v_remaining := greatest(
    0,
    (v_tryout.durasi_menit * 60) - extract(epoch from (now() - v_attempt.mulai))::integer
  );

  -- Ambil soal TANPA kunci dan pembahasan
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', q.id,
      'kode', q.kode_soal,
      'topik', coalesce(t.nama, 'Umum'),
      'kesulitan', q.kesulitan,
      'pertanyaan', q.pertanyaan,
      'opsi', jsonb_build_object('A', q.opsi_a, 'B', q.opsi_b, 'C', q.opsi_c, 'D', q.opsi_d)
    ) order by tq.urutan
  ), '[]'::jsonb)
  into v_questions
  from public.tryout_questions tq
  join public.questions q on q.id = tq.question_id
  left join public.topics t on t.id = q.topic_id
  where tq.tryout_id = v_tryout.id;

  -- Ambil jawaban tersimpan
  select coalesce(jsonb_object_agg(
    a.question_id::text,
    jsonb_build_object('pilihan', a.pilihan, 'ragu', a.ragu)
  ), '{}'::jsonb)
  into v_answers
  from public.answers a
  where a.attempt_id = v_attempt.id;

  return jsonb_build_object(
    'tryout', jsonb_build_object(
      'id', v_tryout.id,
      'slug', v_tryout.slug,
      'judul', v_tryout.judul,
      'durasi_menit', v_tryout.durasi_menit,
      'passing_grade', v_tryout.passing_grade,
      'pembahasan_terbuka', v_tryout.pembahasan_terbuka
    ),
    'attempt', jsonb_build_object(
      'id', v_attempt.id,
      'status', v_attempt.status,
      'mulai', v_attempt.mulai,
      'remaining_seconds', v_remaining
    ),
    'questions', v_questions,
    'answers', v_answers
  );
end;
$$;

-- 2. Kumpulkan & nilai Try Out di server (kunci jawaban tetap rahasia di DB)
create or replace function public.submit_tryout_attempt(p_attempt_id uuid)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_user_id uuid := auth.uid();
  v_attempt record;
  v_tryout record;
  v_total integer;
  v_benar integer;
  v_skor numeric(5,2);
  v_lulus boolean;
begin
  if v_user_id is null then
    return jsonb_build_object('error', 'Unauthorized');
  end if;

  select * into v_attempt from public.attempts where id = p_attempt_id and user_id = v_user_id;
  if v_attempt is null then
    return jsonb_build_object('error', 'Sesi ujian tidak ditemukan.');
  end if;

  select * into v_tryout from public.tryouts where id = v_attempt.tryout_id;

  select count(*) into v_total
  from public.tryout_questions
  where tryout_id = v_attempt.tryout_id;

  if v_total = 0 then
    v_skor := 0;
  else
    select count(*) into v_benar
    from public.tryout_questions tq
    join public.questions q on q.id = tq.question_id
    join public.answers a on a.attempt_id = v_attempt.id and a.question_id = q.id
    where tq.tryout_id = v_attempt.tryout_id
      and a.pilihan = q.kunci;

    v_skor := round((v_benar::numeric / v_total::numeric) * 100, 2);
  end if;

  v_lulus := v_skor >= v_tryout.passing_grade;

  update public.attempts
  set status = 'selesai',
      selesai = coalesce(selesai, now()),
      skor = v_skor,
      lulus = v_lulus
  where id = v_attempt.id;

  return jsonb_build_object(
    'skor', v_skor,
    'lulus', v_lulus,
    'benar', coalesce(v_benar, 0),
    'total', v_total
  );
end;
$$;

-- 3. Ambil hasil Try Out, Ranking Anonim, dan Pembahasan (hanya jika pembahasan_terbuka = true)
create or replace function public.get_tryout_result(p_tryout_slug text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_user_id uuid := auth.uid();
  v_tryout record;
  v_attempt record;
  v_anon_code text;
  v_leaderboard jsonb;
  v_review jsonb := '[]'::jsonb;
  v_by_topic jsonb;
  v_can_see_review boolean;
begin
  if v_user_id is null then
    return jsonb_build_object('error', 'Unauthorized');
  end if;

  select * into v_tryout from public.tryouts where slug = p_tryout_slug;
  if v_tryout is null then
    return jsonb_build_object('error', 'Try Out tidak ditemukan.');
  end if;

  select * into v_attempt
  from public.attempts
  where user_id = v_user_id and tryout_id = v_tryout.id and status = 'selesai'
  order by selesai desc
  limit 1;

  if v_attempt is null then
    return jsonb_build_object('error', 'Belum ada hasil ujian selesai.');
  end if;

  select anon_code into v_anon_code from public.profiles where id = v_user_id;

  -- Ranking anonim dari seluruh peserta yang selesai
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'code', case when a.user_id = v_user_id then coalesce(p.anon_code, 'Peserta') || ' (Kamu)' else coalesce(p.anon_code, 'Peserta') end,
      'skor', coalesce(a.skor, 0),
      'durasi_menit', greatest(1, round(extract(epoch from (coalesce(a.selesai, now()) - a.mulai)) / 60)),
      'is_you', (a.user_id = v_user_id)
    ) order by a.skor desc, (a.selesai - a.mulai) asc
  ), '[]'::jsonb)
  into v_leaderboard
  from public.attempts a
  left join public.profiles p on p.id = a.user_id
  where a.tryout_id = v_tryout.id and a.status = 'selesai';

  -- Analisis per topik
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'topik', sub.topik,
      'total', sub.total,
      'benar', sub.benar
    )
  ), '[]'::jsonb)
  into v_by_topic
  from (
    select
      coalesce(t.nama, 'Umum') as topik,
      count(*) as total,
      count(*) filter (where a.pilihan = q.kunci) as benar
    from public.tryout_questions tq
    join public.questions q on q.id = tq.question_id
    left join public.topics t on t.id = q.topic_id
    left join public.answers a on a.attempt_id = v_attempt.id and a.question_id = q.id
    where tq.tryout_id = v_tryout.id
    group by coalesce(t.nama, 'Umum')
  ) sub;

  -- Pembahasan HANYA dibuka jika pembahasan_terbuka = true atau user adalah staff
  v_can_see_review := v_tryout.pembahasan_terbuka or public.is_staff();

  if v_can_see_review then
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'kode', q.kode_soal,
        'topik', coalesce(t.nama, 'Umum'),
        'pertanyaan', q.pertanyaan,
        'pilihan_user', a.pilihan,
        'kunci', q.kunci,
        'pembahasan', q.pembahasan,
        'dasar_hukum', q.dasar_hukum
      ) order by tq.urutan
    ), '[]'::jsonb)
    into v_review
    from public.tryout_questions tq
    join public.questions q on q.id = tq.question_id
    left join public.topics t on t.id = q.topic_id
    left join public.answers a on a.attempt_id = v_attempt.id and a.question_id = q.id
    where tq.tryout_id = v_tryout.id;
  end if;

  return jsonb_build_object(
    'tryout', jsonb_build_object(
      'judul', v_tryout.judul,
      'passing_grade', v_tryout.passing_grade,
      'pembahasan_terbuka', v_tryout.pembahasan_terbuka
    ),
    'attempt', jsonb_build_object(
      'skor', v_attempt.skor,
      'lulus', v_attempt.lulus,
      'anon_code', coalesce(v_anon_code, 'Peserta')
    ),
    'by_topic', v_by_topic,
    'leaderboard', v_leaderboard,
    'can_see_review', v_can_see_review,
    'review', v_review
  );
end;
$$;

-- 4. Ambil Bank Soal Latihan per Topik (gratis untuk soal is_free, semua untuk peserta aktif/staff)
create or replace function public.get_bank_soal(p_topic_kode text default null)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_has_paid boolean := public.has_active_enrollment() or public.is_staff();
  v_result jsonb;
begin
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', q.id,
      'kode', q.kode_soal,
      'topik_kode', t.kode,
      'topik_nama', t.nama,
      'kesulitan', q.kesulitan,
      'pertanyaan', q.pertanyaan,
      'opsi', jsonb_build_object('A', q.opsi_a, 'B', q.opsi_b, 'C', q.opsi_c, 'D', q.opsi_d),
      'kunci', q.kunci,
      'pembahasan', q.pembahasan,
      'dasar_hukum', q.dasar_hukum,
      'is_free', q.is_free
    ) order by q.kode_soal
  ), '[]'::jsonb)
  into v_result
  from public.questions q
  join public.topics t on t.id = q.topic_id
  where (p_topic_kode is null or p_topic_kode = 'ALL' or t.kode = p_topic_kode)
    and (v_has_paid or q.is_free = true);

  return jsonb_build_object(
    'has_paid_access', v_has_paid,
    'questions', v_result
  );
end;
$$;
