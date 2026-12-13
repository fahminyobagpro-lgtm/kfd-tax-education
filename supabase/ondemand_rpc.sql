-- =============================================================================
-- Verita Indonesia (verita.id) — RPC Try Out CAT On-Demand (Acak & Aman)
-- Jalankan sekali di Supabase Dashboard > SQL Editor
-- =============================================================================

-- 1. Tarik soal acak dari bank soal TANPA mengirim kunci jawaban & pembahasan
create or replace function public.start_ondemand_tryout(
  p_count integer default 25,
  p_topic_kode text default 'ALL'
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_user_id uuid := auth.uid();
  v_limit integer := greatest(5, least(coalesce(p_count, 25), 100));
  v_questions jsonb;
begin
  if v_user_id is null then
    return jsonb_build_object('error', 'Silakan masuk ke akun Verita terlebih dahulu.');
  end if;

  if not public.has_active_enrollment() and not public.is_staff() then
    return jsonb_build_object('error', 'Try Out CAT On-Demand khusus peserta dengan paket aktif.');
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', sub.id,
      'kode', sub.kode_soal,
      'topik', sub.topik_nama,
      'topik_kode', sub.topik_kode,
      'kesulitan', sub.kesulitan,
      'pertanyaan', sub.pertanyaan,
      'opsi', jsonb_build_object(
        'A', sub.opsi_a,
        'B', sub.opsi_b,
        'C', sub.opsi_c,
        'D', sub.opsi_d
      )
    )
  ), '[]'::jsonb)
  into v_questions
  from (
    select
      q.id,
      q.kode_soal,
      coalesce(t.nama, 'Umum') as topik_nama,
      coalesce(t.kode, 'UMUM') as topik_kode,
      q.kesulitan,
      q.pertanyaan,
      q.opsi_a,
      q.opsi_b,
      q.opsi_c,
      q.opsi_d
    from public.questions q
    left join public.topics t on t.id = q.topic_id
    where (p_topic_kode is null or p_topic_kode = 'ALL' or t.kode = p_topic_kode)
    order by random()
    limit v_limit
  ) sub;

  return jsonb_build_object(
    'questions', v_questions,
    'total_returned', jsonb_array_length(v_questions)
  );
end;
$$;

-- 2. Nilai jawaban di server & baru kembalikan kunci, pembahasan, serta dasar hukum
create or replace function public.grade_ondemand_tryout(
  p_question_ids uuid[],
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_user_id uuid := auth.uid();
  v_total integer;
  v_benar integer := 0;
  v_skor integer := 0;
  v_by_topic jsonb;
  v_review jsonb;
begin
  if v_user_id is null then
    return jsonb_build_object('error', 'Unauthorized');
  end if;

  if not public.has_active_enrollment() and not public.is_staff() then
    return jsonb_build_object('error', 'Akses paket aktif diperlukan.');
  end if;

  v_total := coalesce(array_length(p_question_ids, 1), 0);
  if v_total = 0 then
    return jsonb_build_object('error', 'Daftar soal kosong.');
  end if;

  select count(*)
  into v_benar
  from unnest(p_question_ids) with ordinality as u(qid, ord)
  join public.questions q on q.id = u.qid
  where upper(coalesce(p_answers ->> q.id::text, '')) = upper(q.kunci);

  v_skor := round((v_benar::numeric / v_total::numeric) * 100)::integer;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'topik', grp.topik,
      'total', grp.total,
      'benar', grp.benar
    )
  ), '[]'::jsonb)
  into v_by_topic
  from (
    select
      coalesce(t.nama, 'Umum') as topik,
      count(*) as total,
      count(*) filter (
        where upper(coalesce(p_answers ->> q.id::text, '')) = upper(q.kunci)
      ) as benar
    from unnest(p_question_ids) as u(qid)
    join public.questions q on q.id = u.qid
    left join public.topics t on t.id = q.topic_id
    group by coalesce(t.nama, 'Umum')
    order by coalesce(t.nama, 'Umum')
  ) grp;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', q.id,
      'kode', q.kode_soal,
      'topik', coalesce(t.nama, 'Umum'),
      'pertanyaan', q.pertanyaan,
      'opsi', jsonb_build_object(
        'A', q.opsi_a,
        'B', q.opsi_b,
        'C', q.opsi_c,
        'D', q.opsi_d
      ),
      'pilihan_user', nullif(upper(coalesce(p_answers ->> q.id::text, '')), ''),
      'kunci', upper(q.kunci),
      'pembahasan', q.pembahasan,
      'dasar_hukum', q.dasar_hukum
    ) order by u.ord
  ), '[]'::jsonb)
  into v_review
  from unnest(p_question_ids) with ordinality as u(qid, ord)
  join public.questions q on q.id = u.qid
  left join public.topics t on t.id = q.topic_id;

  return jsonb_build_object(
    'total', v_total,
    'benar', v_benar,
    'skor', v_skor,
    'lulus', (v_skor >= 60),
    'by_topic', v_by_topic,
    'review', v_review
  );
end;
$$;
