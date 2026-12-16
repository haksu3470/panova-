-- [panovagroup.org] Demo temizliği doğrulaması (salt okuma). Temizlikten sonra çalıştırın.
-- Her satır GEÇTİ / KALDI / YAPILAMADI. Hepsi GEÇTİ olmalı.
-- Beklenen yedek sayıları 16.12.2026 salt okuma sonucundan alındı.

with b as (
  select tbl, jsonb_array_length(rows) n
  from public.launch_cleanup_backup where run = 'launch-2026-12-16'
),
checks(no, kontrol, ok) as (
  values
  (1, 'Yedek tablosu var', to_regclass('public.launch_cleanup_backup') is not null),
  (2, 'Demo işveren kalmadı', not exists (select 1 from public.employers where is_demo)),
  (3, 'Demo aday kalmadı', not exists (select 1 from public.job_candidates where is_demo)),
  (4, 'Demo talep kalmadı', not exists (select 1 from public.job_requests where is_demo)),
  (5, 'Demo teklif/mülakat/eşleşme kalmadı',
      not exists (select 1 from public.job_offers where is_demo)
      and not exists (select 1 from public.interviews where is_demo)
      and not exists (select 1 from public.request_matches where is_demo)),
  (6, 'Demo belge kaydı kalmadı', not exists (select 1 from public.candidate_documents where is_demo)),
  (7, 'Demo denetim kaydı kalmadı', not exists (select 1 from public.audit_logs where is_demo)),
  (8, 'Yedek: employers 2', (select n from b where tbl = 'employers') = 2),
  (9, 'Yedek: job_candidates 5', (select n from b where tbl = 'job_candidates') = 5),
  (10, 'Yedek: job_requests 3', (select n from b where tbl = 'job_requests') = 3),
  (11, 'Yedek: job_offers 4, interviews 3, request_matches 5',
      (select n from b where tbl = 'job_offers') = 4
      and (select n from b where tbl = 'interviews') = 3
      and (select n from b where tbl = 'request_matches') = 5),
  (12, 'Yedek: candidate_documents 7, process_history 15, audit_logs 44',
      (select n from b where tbl = 'candidate_documents') = 7
      and (select n from b where tbl = 'candidate_process_history') = 15
      and (select n from b where tbl = 'audit_logs') = 44),
  (13, 'Personel dokunulmadı (5 kişi)', (select count(*) from public.staff_members) = 5),
  (14, 'Gerçek denetim kayıtları duruyor (>= 352)', (select count(*) from public.audit_logs where not is_demo) >= 352),
  (15, 'Temizlik denetim kaydına yazıldı',
      exists (select 1 from public.audit_logs where action = 'Yayın öncesi demo veri temizliği')),
  (16, 'Yedek tablosu API''ye kapalı (RLS açık, anon/authenticated okuyamaz)',
      (select relrowsecurity from pg_class where oid = to_regclass('public.launch_cleanup_backup'))
      and not has_table_privilege('anon', 'public.launch_cleanup_backup', 'select')
      and not has_table_privilege('authenticated', 'public.launch_cleanup_backup', 'select'))
)
select no, kontrol,
       case when ok is null then 'YAPILAMADI' when ok then 'GEÇTİ' else 'KALDI' end as sonuc
from checks
union all
select 99, 'TOPLAM',
       format('GEÇTİ %s · KALDI %s · YAPILAMADI %s',
              count(*) filter (where ok), count(*) filter (where not ok), count(*) filter (where ok is null))
from checks
order by no;
