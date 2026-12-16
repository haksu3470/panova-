-- [panovagroup.org] Test hesabı temizliğini GERİ AL (yalnız gerekirse).
-- Silinen hesapları (şifre ve kimlikleriyle) yedekten geri yazar, personeli eski durumuna döndürür.
begin;
set local session_replication_role = replica;

do $$
declare
  v_run constant text := 'launch-2026-12-16-accounts';
  v_step record;
  v_cols text;
begin
  if not exists (select 1 from public.launch_cleanup_backup where run = v_run) then
    raise exception 'Yedek bulunamadı (%). Hiçbir şey değişmedi.', v_run;
  end if;

  for v_step in
    select tbl, rows from public.launch_cleanup_backup where run = v_run and tbl <> 'staff_before' order by ord
  loop
    -- Hesaplanan (generated) sütunlar yazılamaz; yalnız yazılabilir sütunlar.
    select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into v_cols
    from pg_attribute a
    where a.attrelid = v_step.tbl::regclass and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
    execute format('insert into %s (%s) overriding system value select %s from jsonb_populate_recordset(null::%s, $1)',
                   v_step.tbl, v_cols, v_cols, v_step.tbl)
      using v_step.rows;
  end loop;

  update public.staff_members s set is_active = (l->>'is_active')::boolean
  from public.launch_cleanup_backup b, jsonb_array_elements(b.rows) l
  where b.run = v_run and b.tbl = 'staff_before' and s.id = (l->>'id')::uuid;

  delete from public.audit_logs where action = 'Yayın öncesi test hesabı temizliği';
  delete from public.launch_cleanup_backup where run = v_run;
end $$;

commit;
