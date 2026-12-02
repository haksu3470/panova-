-- İşveren belge erişimi doğrulaması (20261202120000_employer_selected_candidate_documents).
-- HİÇBİR ŞEY KALMAZ: begin; ... rollback;  Gerçek tablolara yazmaz.
-- Supabase SQL Editor'da (panova-db) postgres olarak çalıştırın.
-- Hesaplar mevcut veriden seçilir:
--   E  = girişli bir işveren, kendi talebinde 'selected' bir aday (S) ve S'nin onaylı, dosyalı bir belgesi var
--   E2 = başka bir girişli işveren
--   X  = E'nin seçmediği bir adayın dosyalı belgesi
-- Sonuç: her satır GEÇTİ / KALDI / YAPILAMADI (uygun veri yok).
begin;

create temp table _ctx (k text primary key, v text) on commit drop;
create temp table _results (id serial, n text, senaryo text, sonuc text, ayrinti text) on commit drop;

create function pg_temp.v(p_k text) returns text language sql as $$ select v from _ctx where k = p_k $$;
create function pg_temp.rec(p_n text, p_s text, p_ok boolean, p_d text) returns void language sql as $$
  insert into _results (n, senaryo, sonuc, ayrinti)
  values (p_n, p_s, case when p_ok is null then 'YAPILAMADI' when p_ok then 'GEÇTİ' else 'KALDI' end, p_d)
$$;
create function pg_temp.as_user(p_uid text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

do $$
declare
  v_e uuid; v_e_uid uuid; v_s uuid; v_doc uuid; v_path text; v_e2_uid uuid; v_x uuid; v_xpath text; v_na uuid;
begin
  select e.id, e.auth_user_id, d.candidate_id, d.id,
         regexp_replace(trim(d.file_url), '^(storage:)?/*(candidate-files/)?', '')
    into v_e, v_e_uid, v_s, v_doc, v_path
  from public.employers e
  join public.job_requests r on r.employer_id = e.id
  join public.request_matches m on m.request_id = r.id and m.presented_at is not null and m.employer_decision = 'selected'
  join public.job_candidates c on c.id = m.candidate_id and c.archived_at is null
  join public.candidate_documents d on d.candidate_id = c.id and d.status = 'approved' and coalesce(trim(d.file_url), '') <> ''
  where e.auth_user_id is not null
  order by (d.file_url like 'storage:%') desc
  limit 1;

  -- Seçilmiş + onaylı belgeli aday yoksa: herhangi bir girişli işveren (yalnız "göremez" kontrolleri için)
  if v_e is null then
    select e.id, e.auth_user_id into v_e, v_e_uid from public.employers e where e.auth_user_id is not null limit 1;
  end if;

  -- S'nin onaylı OLMAYAN dosyalı belgesi
  select d.id into v_na from public.candidate_documents d
  where d.candidate_id = v_s and d.status <> 'approved' and coalesce(trim(d.file_url), '') <> '' limit 1;

  -- E'nin seçmediği bir adayın dosyalı belgesi
  select d.id, regexp_replace(trim(d.file_url), '^(storage:)?/*(candidate-files/)?', '') into v_x, v_xpath
  from public.candidate_documents d
  where coalesce(trim(d.file_url), '') <> ''
    and not exists (
      select 1 from public.request_matches m join public.job_requests r on r.id = m.request_id
      where m.candidate_id = d.candidate_id and r.employer_id = v_e and m.employer_decision = 'selected')
  order by (d.file_url like 'storage:%') desc
  limit 1;

  select e.auth_user_id into v_e2_uid from public.employers e
  where e.auth_user_id is not null and e.id is distinct from v_e
    and not exists (
      select 1 from public.request_matches m join public.job_requests r on r.id = m.request_id
      where m.candidate_id = v_s and r.employer_id = e.id and m.employer_decision = 'selected')
  limit 1;

  insert into _ctx values ('e_uid', v_e_uid::text), ('s', v_s::text), ('doc', v_doc::text), ('path', v_path),
    ('na', v_na::text), ('x', v_x::text), ('xpath', v_xpath), ('e2_uid', v_e2_uid::text);
end $$;

do $$
declare
  n int; ok boolean; err text;
  e text := pg_temp.v('e_uid'); e2 text := pg_temp.v('e2_uid');
  s text := pg_temp.v('s'); doc text := pg_temp.v('doc'); path text := pg_temp.v('path');
  -- read before impersonating: the authenticated role cannot read _ctx
  na text := pg_temp.v('na'); x text := pg_temp.v('x'); xpath text := pg_temp.v('xpath');
begin
  if e is null then
    perform pg_temp.rec('1', 'İşveren hesabı', null, 'girişli işveren yok');
  else
  if doc is null then
    perform pg_temp.rec('1', 'İşveren seçtiği adayın onaylı belgesini görür', null, 'seçilmiş + onaylı belgeli aday yok');
  else
    perform pg_temp.as_user(e);
    select count(*) into n from public.employer_candidate_documents(s::uuid);
    reset role;
    perform pg_temp.rec('1', 'İşveren seçtiği adayın onaylı belgelerini listeler', n > 0, n || ' belge');

    begin
      perform pg_temp.as_user(e);
      err := public.log_document_access(doc::uuid);
      reset role;
      ok := err is not null;
    exception when others then reset role; ok := false; err := sqlerrm;
    end;
    perform pg_temp.rec('2', 'İşveren seçtiği adayın belgesi için indirme adresi alır', ok, coalesce(err, 'boş'));

    perform pg_temp.as_user(e);
    select count(*) into n from storage.objects where bucket_id = 'candidate-files' and name = path;
    reset role;
    perform pg_temp.rec('3', 'İşveren bu dosyayı depoda görür (imzalı link alır)',
      case when exists (select 1 from storage.objects where bucket_id = 'candidate-files' and name = path) then n = 1 end, coalesce(path, '-'));

    perform pg_temp.as_user(e);
    select count(*) into n from public.employer_candidate_documents(s::uuid) d where d.id is distinct from doc::uuid
      and not exists (select 1 from public.candidate_documents x where x.id = d.id and x.status = 'approved');
    reset role;
    perform pg_temp.rec('4', 'Listede onaysız belge yok', n = 0, n || ' onaysız');
  end if;

    if na is null then
      perform pg_temp.rec('5', 'İşveren onaysız belgenin adresini alamaz', null, 'onaysız dosyalı belge yok');
    else
      begin
        perform pg_temp.as_user(e); perform public.log_document_access(na::uuid); reset role;
        ok := false; err := 'hata vermedi';
      exception when others then reset role; ok := sqlerrm ilike '%forbidden%'; err := sqlerrm;
      end;
      perform pg_temp.rec('5', 'İşveren onaysız belgenin adresini alamaz', ok, err);
    end if;

    if x is null then
      perform pg_temp.rec('6', 'İşveren seçmediği adayın belgesini alamaz', null, 'uygun belge yok');
    else
      begin
        perform pg_temp.as_user(e); perform public.log_document_access(x::uuid); reset role;
        ok := false; err := 'hata vermedi';
      exception when others then reset role; ok := sqlerrm ilike '%forbidden%'; err := sqlerrm;
      end;
      perform pg_temp.rec('6a', 'İşveren seçmediği adayın belgesi için adres alamaz', ok, err);
      perform pg_temp.as_user(e);
      select count(*) into n from storage.objects where bucket_id = 'candidate-files' and name = xpath;
      reset role;
      perform pg_temp.rec('6b', 'İşveren seçmediği adayın dosyasını depoda göremez', n = 0, n || ' dosya');
    end if;
  end if;

  if e2 is null or doc is null then
    perform pg_temp.rec('7', 'Başka işveren bu belgeyi alamaz', null, 'ikinci işveren yok');
  else
    perform pg_temp.as_user(e2);
    select count(*) into n from public.employer_candidate_documents(s::uuid);
    reset role;
    begin
      perform pg_temp.as_user(e2); perform public.log_document_access(doc::uuid); reset role;
      ok := false; err := 'hata vermedi';
    exception when others then reset role; ok := sqlerrm ilike '%forbidden%'; err := sqlerrm;
    end;
    perform pg_temp.rec('7', 'Başka işveren listeyi göremez ve adres alamaz', ok and n = 0, n || ' satır; ' || err);
  end if;

  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin
    perform public.employer_candidate_documents(s::uuid);
    ok := false; err := 'çalıştı';
  exception when insufficient_privilege then ok := true; err := 'yetki yok';
  end;
  reset role;
  perform pg_temp.rec('8', 'Girişsiz kullanıcı listeyi çağıramaz', ok, err);
end $$;

select n as "no", senaryo, sonuc, ayrinti from _results order by id;

rollback;
