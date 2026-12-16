-- [panovagroup.org] Yayın öncesi test hesabı temizliği (16.12.2026, kullanıcı kararı: "Hepsini sil, test personeli pasif").
--
-- 1) Aday, işveren ya da personel kaydına bağlı OLMAYAN tüm giriş hesaplarını (16.12'de 18 adet) siler.
--    Sayı 18 değilse durur: arada gerçek bir kişi kayıt olduysa hiçbir şey değişmez.
-- 2) Adı "Test " ile başlayan ve e-postası huseyinaksu+ olan 3 personeli pasife alır (silmez).
-- Önce her şey public.launch_cleanup_backup tablosuna (run 'launch-2026-12-16-accounts') kopyalanır.
-- Belge dosyaları (Storage) bu dosyayla silinmez; panelden silinir.
-- Doğrulama: supabase/verification/launch_account_cleanup_verify.sql
-- Geri alma: supabase/rollback/launch_account_cleanup_rollback.sql
-- SQL Editor, panova-db seçili, tamamını tek seferde çalıştırın. Hata olursa hiçbir şey değişmez.

begin;

do $$
declare
  v_run constant text := 'launch-2026-12-16-accounts';
  v_u uuid[] := array(
    select u.id from auth.users u
    where not exists (select 1 from public.staff_members s where s.auth_user_id = u.id)
      and not exists (select 1 from public.job_candidates j where j.auth_user_id = u.id)
      and not exists (select 1 from public.employers m where m.auth_user_id = u.id));
  v_s uuid[] := array(
    select s.id from public.staff_members s
    where s.name like 'Test %' and s.email ilike 'huseyinaksu+%' and coalesce(s.is_active, true));
  v_n int;
begin
  if to_regclass('public.launch_cleanup_backup') is null then
    raise exception 'launch_cleanup_backup yok (önce demo temizliği). Hiçbir şey değişmedi.';
  end if;
  if exists (select 1 from public.launch_cleanup_backup where run = v_run) then
    raise exception 'Bu temizlik zaten çalışmış. Hiçbir şey değişmedi.';
  end if;
  if coalesce(array_length(v_u, 1), 0) <> 18 then
    raise exception 'Kaydı olmayan hesap sayısı 18 değil (%). Hiçbir şey değişmedi.', coalesce(array_length(v_u, 1), 0);
  end if;
  if coalesce(array_length(v_s, 1), 0) <> 3 then
    raise exception 'Test personeli sayısı 3 değil (%). Hiçbir şey değişmedi.', coalesce(array_length(v_s, 1), 0);
  end if;

  -- Yedek (ebeveyn önce: geri alma ord sırasıyla yükler).
  insert into public.launch_cleanup_backup (run, ord, tbl, rows)
  select v_run, 1, 'auth.users', jsonb_agg(to_jsonb(x)) from auth.users x where x.id = any (v_u) having count(*) > 0;
  insert into public.launch_cleanup_backup (run, ord, tbl, rows)
  select v_run, 2, 'auth.identities', jsonb_agg(to_jsonb(x)) from auth.identities x where x.user_id = any (v_u) having count(*) > 0;
  insert into public.launch_cleanup_backup (run, ord, tbl, rows)
  select v_run, 3, 'auth.mfa_factors', jsonb_agg(to_jsonb(x)) from auth.mfa_factors x where x.user_id = any (v_u) having count(*) > 0;
  insert into public.launch_cleanup_backup (run, ord, tbl, rows)
  select v_run, 4, 'public.profiles', jsonb_agg(to_jsonb(x)) from public.profiles x where x.id = any (v_u) having count(*) > 0;
  insert into public.launch_cleanup_backup (run, ord, tbl, rows)
  select v_run, 5, 'public.account_email_proof', jsonb_agg(to_jsonb(x)) from public.account_email_proof x where x.user_id = any (v_u) having count(*) > 0;
  insert into public.launch_cleanup_backup (run, ord, tbl, rows)
  select v_run, 0, 'staff_before', jsonb_agg(jsonb_build_object('id', x.id, 'is_active', x.is_active)) from public.staff_members x where x.id = any (v_s);

  delete from auth.users where id = any (v_u);  -- oturum, kimlik, profil vb. zincirle silinir
  get diagnostics v_n = row_count;

  update public.staff_members set is_active = false where id = any (v_s);

  insert into public.audit_logs (actor_user_id, actor_name, action, entity_type, entity_id, details, is_demo)
  values (null, 'SQL Editor', 'Yayın öncesi test hesabı temizliği', 'auth_users', null,
          jsonb_build_object('run', v_run, 'deleted_users', v_n, 'staff_deactivated', array_length(v_s, 1)), false);
  raise notice 'Silinen hesap: %, pasife alınan personel: %', v_n, array_length(v_s, 1);
end $$;

commit;
