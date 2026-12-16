-- [panovagroup.org] Demo temizliğini GERİ AL (yalnız gerekirse).
-- launch_cleanup_backup tablosundaki 'launch-2026-12-16' yedeğini aynı kimliklerle geri yazar,
-- profil bağlantılarını geri kurar, yedeği siler. Tek transaction; hata olursa hiçbir şey değişmez.
-- Tetikleyiciler (durum otomasyonu, korumalar) geri yüklemede kapalıdır: satırlar olduğu gibi döner.

begin;
set local session_replication_role = replica;

do $$
declare
  v_run constant text := 'launch-2026-12-16';
  v_step record;
begin
  if not exists (select 1 from public.launch_cleanup_backup where run = v_run) then
    raise exception 'Yedek bulunamadı (%). Hiçbir şey değişmedi.', v_run;
  end if;

  -- Ebeveynden çocuğa: silme sırasının tersi.
  for v_step in
    select tbl, rows from public.launch_cleanup_backup
    where run = v_run and tbl <> 'profiles_links'
    order by ord desc
  loop
    execute format(
      'insert into public.%I overriding system value select * from jsonb_populate_recordset(null::public.%I, $1)',
      v_step.tbl, v_step.tbl)
      using v_step.rows;
  end loop;

  update public.profiles p
     set linked_employer_id = (l->>'linked_employer_id')::uuid,
         linked_candidate_id = (l->>'linked_candidate_id')::uuid
    from public.launch_cleanup_backup b, jsonb_array_elements(b.rows) l
   where b.run = v_run and b.tbl = 'profiles_links' and p.id = (l->>'id')::uuid;

  delete from public.audit_logs where action = 'Yayın öncesi demo veri temizliği';
  delete from public.launch_cleanup_backup where run = v_run;
end $$;

commit;
