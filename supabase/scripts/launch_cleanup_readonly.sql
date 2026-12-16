-- [panovagroup.org] Yayın öncesi temizlik — SALT OKUMA (hiçbir şeyi değiştirmez).
-- Supabase SQL Editor'da panova-db seçiliyken çalıştırın. Sonuç tablosunu Claude'a
-- e-posta adreslerini yazmadan özetleyin: hangi satırlar test, hangileri gerçek kişi.
--
-- A) launch_demo_cleanup.sql'in sileceği satır sayıları (16.12.2026 okuması: employers 2,
--    job_candidates 5, job_requests 3, job_offers 4, interviews 3, request_matches 5,
--    candidate_documents 7, candidate_process_history 15, audit_logs 44).
-- B) Gözden geçirilecek hesaplar: aday/işveren kaydı olmayan giriş hesapları, demo kayda
--    bağlı giriş hesapları, personel hesapları ve sahibi kalmamış belge dosyaları.

with c as (select id from public.job_candidates where is_demo),
     e as (select id from public.employers where is_demo),
     r as (select id from public.job_requests where is_demo or employer_id in (select id from e))
select 'A_silinecek' as bolum, x.tbl as ad, x.n::text as deger, null::text as ek1, null::text as ek2 from (
  select 'audit_logs' tbl, count(*) n from public.audit_logs where is_demo
  union all select 'job_offers', count(*) from public.job_offers x where x.is_demo or x.candidate_id in (select id from c) or x.request_id in (select id from r) or x.employer_id in (select id from e)
  union all select 'interviews', count(*) from public.interviews x where x.is_demo or x.candidate_id in (select id from c) or x.request_id in (select id from r) or x.employer_id in (select id from e)
  union all select 'request_matches', count(*) from public.request_matches x where x.is_demo or x.candidate_id in (select id from c) or x.request_id in (select id from r)
  union all select 'candidate_documents', count(*) from public.candidate_documents x where x.is_demo or x.candidate_id in (select id from c)
  union all select 'candidate_notifications', count(*) from public.candidate_notifications x where x.is_demo or x.candidate_id in (select id from c)
  union all select 'candidate_support_tickets', count(*) from public.candidate_support_tickets x where x.is_demo or x.candidate_id in (select id from c) or x.request_id in (select id from r) or x.employer_id in (select id from e)
  union all select 'placement_followups', count(*) from public.placement_followups x where x.is_demo or x.candidate_id in (select id from c) or x.request_id in (select id from r) or x.employer_id in (select id from e)
  union all select 'candidate_process_history', count(*) from public.candidate_process_history x where x.candidate_id in (select id from c)
  union all select 'candidate_staff_notes', count(*) from public.candidate_staff_notes x where x.candidate_id in (select id from c)
  union all select 'tasks', count(*) from public.tasks where is_demo
  union all select 'job_requests', count(*) from r
  union all select 'job_candidates', count(*) from c
  union all select 'employers', count(*) from e
) x

union all
select 'B1_kaydi_olmayan_giris_hesabi', u.email, coalesce(u.raw_user_meta_data->>'role', '?'),
       'olusturma ' || to_char(u.created_at, 'YYYY-MM-DD'), 'son giris ' || coalesce(to_char(u.last_sign_in_at, 'YYYY-MM-DD'), '-')
from auth.users u
where not exists (select 1 from public.staff_members s where s.auth_user_id = u.id)
  and not exists (select 1 from public.job_candidates j where j.auth_user_id = u.id)
  and not exists (select 1 from public.employers m where m.auth_user_id = u.id)

union all
select 'B2_demo_kayda_bagli_giris_hesabi', u.email, coalesce(u.raw_user_meta_data->>'role', '?'),
       'olusturma ' || to_char(u.created_at, 'YYYY-MM-DD'), 'son giris ' || coalesce(to_char(u.last_sign_in_at, 'YYYY-MM-DD'), '-')
from auth.users u
where exists (select 1 from public.job_candidates j where j.auth_user_id = u.id and j.is_demo)
   or exists (select 1 from public.employers m where m.auth_user_id = u.id and m.is_demo)

union all
select 'B3_personel', s.name, s.email, 'aktif ' || coalesce(s.is_active::text, '?'), 'test hesabi ' || s.is_test_account::text
from public.staff_members s

union all
select 'B4_sahipsiz_belge_klasoru', split_part(o.name, '/', 1), count(*)::text || ' dosya',
       'son yukleme ' || to_char(max(o.created_at), 'YYYY-MM-DD'), null
from storage.objects o
where o.bucket_id = 'candidate-files'
  and not exists (select 1 from public.job_candidates j where j.id::text = split_part(o.name, '/', 1))
group by split_part(o.name, '/', 1)

order by 1, 2;
