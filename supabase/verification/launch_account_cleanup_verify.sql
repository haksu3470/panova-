-- [panovagroup.org] Test hesabı temizliği doğrulaması (salt okuma). Hepsi GEÇTİ olmalı.
with b as (select tbl, jsonb_array_length(rows) n from public.launch_cleanup_backup where run = 'launch-2026-12-16-accounts'),
checks(no, kontrol, ok) as (
  values
  (1, 'Kaydı olmayan giriş hesabı kalmadı', not exists (
      select 1 from auth.users u
      where not exists (select 1 from public.staff_members s where s.auth_user_id = u.id)
        and not exists (select 1 from public.job_candidates j where j.auth_user_id = u.id)
        and not exists (select 1 from public.employers m where m.auth_user_id = u.id))),
  (2, 'Yedek: auth.users 18', (select n from b where tbl = 'auth.users') = 18),
  (3, 'Personel hesapları duruyor (5)', (select count(*) from auth.users u where exists (select 1 from public.staff_members s where s.auth_user_id = u.id)) = 5),
  (4, '3 test personeli pasif', (select count(*) from public.staff_members where name like 'Test %' and email ilike 'huseyinaksu+%' and is_active = false) = 3),
  (5, '2 yetkili aktif', (select count(*) from public.staff_members where coalesce(is_active, true)) = 2),
  (6, 'Temizlik denetim kaydına yazıldı', exists (select 1 from public.audit_logs where action = 'Yayın öncesi test hesabı temizliği'))
)
select no, kontrol, case when ok is null then 'YAPILAMADI' when ok then 'GEÇTİ' else 'KALDI' end as sonuc from checks
union all
select 99, 'TOPLAM', format('GEÇTİ %s · KALDI %s · YAPILAMADI %s',
  count(*) filter (where ok), count(*) filter (where not ok), count(*) filter (where ok is null)) from checks
order by no;
