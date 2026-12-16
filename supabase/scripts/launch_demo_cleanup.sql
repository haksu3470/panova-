-- [panovagroup.org] Yayın öncesi demo veri temizliği (16.12.2026, Nodeva #203).
--
-- Ne yapar: tüm demo iş kayıtlarını siler (is_demo = true olan işveren, aday, talep ve
-- bunlara bağlı teklif, mülakat, eşleşme, belge kaydı, süreç geçmişi, demo denetim
-- kayıtları). Demo kayda bağlı 3 giriş hesabı (auth.users) SİLİNMEZ; yalnız kayıtla
-- bağları kopar. Personel, gerçek denetim kayıtları ve demo olmayan görev dokunulmaz.
-- Belge dosyaları (Storage) SQL ile silinmez; o ayrı adım.
--
-- Sıra (ortak kural): 1) launch_cleanup_readonly.sql (salt okuma) → 2) BU DOSYA
-- (önce yedek tabloya kopyalar, sonra siler, tek işlem) → 3) launch_demo_cleanup_verify.sql
-- (GEÇTİ/KALDI/YAPILAMADI) → gerekirse 4) launch_demo_cleanup_rollback.sql.
--
-- Supabase SQL Editor, panova-db seçili, tamamını tek seferde çalıştırın.
-- Herhangi bir hata olursa hiçbir şey değişmez (tek transaction).
-- Demo veri gerekirse portaldan "Demo veri oluştur" (staff_seed_demo_data) ile yeniden kurulur.

begin;

-- 1. Yedek tablosu: API'den okunamaz (RLS açık, politika yok, yetki yok).
create table if not exists public.launch_cleanup_backup (
  id bigint generated always as identity primary key,
  run text not null,
  ord int not null,
  tbl text not null,
  rows jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.launch_cleanup_backup enable row level security;
revoke all on table public.launch_cleanup_backup from public, anon, authenticated;

do $$
declare
  v_run constant text := 'launch-2026-12-16';
  v_c uuid[] := array(select id from public.job_candidates where is_demo);
  v_e uuid[] := array(select id from public.employers where is_demo);
  v_r uuid[];
  v_step record;
  v_n int;
  v_report text := '';
begin
  if exists (select 1 from public.launch_cleanup_backup where run = v_run) then
    raise exception 'Bu temizlik zaten çalışmış (yedekte % var). Hiçbir şey değişmedi.', v_run;
  end if;

  v_r := array(select id from public.job_requests where is_demo or employer_id = any (v_e));

  -- Gerçek (demo olmayan) aday ya da işveren bir demo talebe/işverene bağlıysa dur.
  if exists (select 1 from public.job_candidates where not is_demo
             and (active_request_id = any (v_r) or active_employer_id = any (v_e))) then
    raise exception 'Gerçek bir aday demo talebe bağlı. Hiçbir şey değişmedi.';
  end if;

  -- Bağlantı yedeği (silinmez, rollback bağları geri kurar).
  insert into public.launch_cleanup_backup (run, ord, tbl, rows)
  select v_run, 0, 'profiles_links', jsonb_agg(jsonb_build_object(
           'id', p.id, 'linked_employer_id', p.linked_employer_id, 'linked_candidate_id', p.linked_candidate_id))
  from public.profiles p
  where p.linked_employer_id = any (v_e) or p.linked_candidate_id = any (v_c)
  having count(*) > 0;

  for v_step in
    select * from (values
      (1,  'audit_logs',                'x.is_demo'),
      (2,  'job_offers',                'x.is_demo or x.candidate_id = any ($1) or x.request_id = any ($3) or x.employer_id = any ($2)'),
      (3,  'interviews',                'x.is_demo or x.candidate_id = any ($1) or x.request_id = any ($3) or x.employer_id = any ($2)'),
      (4,  'request_matches',           'x.is_demo or x.candidate_id = any ($1) or x.request_id = any ($3)'),
      (5,  'candidate_documents',       'x.is_demo or x.candidate_id = any ($1)'),
      (6,  'candidate_notifications',   'x.is_demo or x.candidate_id = any ($1)'),
      (7,  'candidate_support_tickets', 'x.is_demo or x.candidate_id = any ($1) or x.request_id = any ($3) or x.employer_id = any ($2)'),
      (8,  'placement_followups',       'x.is_demo or x.candidate_id = any ($1) or x.request_id = any ($3) or x.employer_id = any ($2)'),
      (9,  'candidate_process_history', 'x.candidate_id = any ($1)'),
      (10, 'candidate_staff_notes',     'x.candidate_id = any ($1)'),
      (11, 'tasks',                     'x.is_demo'),
      (12, 'job_requests',              'x.id = any ($3)'),
      (13, 'job_candidates',            'x.id = any ($1)'),
      (14, 'employers',                 'x.id = any ($2)')
    ) as s(ord, tbl, cond)
    order by ord
  loop
    execute format(
      'insert into public.launch_cleanup_backup (run, ord, tbl, rows)
       select %L, %s, %L, jsonb_agg(to_jsonb(x)) from public.%I x where %s having count(*) > 0',
      v_run, v_step.ord, v_step.tbl, v_step.tbl, v_step.cond)
      using v_c, v_e, v_r;
    execute format('delete from public.%I x where %s', v_step.tbl, v_step.cond)
      using v_c, v_e, v_r;
    get diagnostics v_n = row_count;
    v_report := v_report || format('%s=%s ', v_step.tbl, v_n);
  end loop;

  insert into public.audit_logs (actor_user_id, actor_name, action, entity_type, entity_id, details, is_demo)
  values (null, 'SQL Editor', 'Yayın öncesi demo veri temizliği', 'demo_data', null,
          jsonb_build_object('run', v_run, 'deleted', v_report, 'backup_table', 'launch_cleanup_backup'), false);

  raise notice 'Silinen: %', v_report;
end $$;

commit;
