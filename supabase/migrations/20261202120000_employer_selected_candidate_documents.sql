-- İşveren, SEÇTİĞİ adayların ONAYLI belgelerini görür/indirir/yazdırır.
-- Kural tek yerde: employer_can_read_document(). Koşullar hepsi birden:
--   belge onaylı (approved) ve dosyası var; aday arşivde değil;
--   adayın bu işverenin bir talebine eşleşmesi sunulmuş (presented_at) ve
--   işveren kararı 'selected'.
-- Seçim geri alınınca ya da belge onaydan düşünce erişim kendiliğinden kapanır.
-- Satır değişmez (yalnız fonksiyon ve politika), yedek tablo gerekmez.
-- Doğrulama: supabase/verification/employer_document_access.sql
-- Geri alma: supabase/rollback/20261202120000_employer_selected_candidate_documents_rollback.sql
begin;

create or replace function public.employer_can_read_document(p_document_id uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select public.my_employer_id() is not null and exists (
    select 1
    from public.candidate_documents d
    join public.job_candidates c on c.id = d.candidate_id and c.archived_at is null
    join public.request_matches m on m.candidate_id = d.candidate_id
    join public.job_requests r on r.id = m.request_id
    where d.id = p_document_id
      and d.status = 'approved'
      and coalesce(trim(d.file_url), '') <> ''
      and r.employer_id = public.my_employer_id()
      and m.presented_at is not null
      and m.employer_decision = 'selected'
  );
$$;
revoke all on function public.employer_can_read_document(uuid) from public, anon;
grant execute on function public.employer_can_read_document(uuid) to authenticated;

-- Depodaki dosya: aynı dosyayı gösteren ve işverenin okuyabildiği bir belge satırı varsa.
create or replace function public.employer_can_read_candidate_file(p_name text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select public.my_employer_id() is not null and exists (
    select 1
    from public.candidate_documents d
    where d.candidate_id = public.candidate_file_owner(p_name)
      and regexp_replace(trim(d.file_url), '^(storage:)?/*(candidate-files/)?', '') = p_name
      and public.employer_can_read_document(d.id)
  );
$$;
revoke all on function public.employer_can_read_candidate_file(text) from public, anon;
grant execute on function public.employer_can_read_candidate_file(text) to authenticated;

-- İşverenin bir aday için görebileceği belgeler (yalnız tür, tarih ve depo adresi; dosya adı/notu yok).
create or replace function public.employer_candidate_documents(p_candidate_id uuid)
returns table (id uuid, doc_type text, file_url text, uploaded_at timestamptz)
language sql
stable
security definer
set search_path to ''
as $$
  select d.id, d.doc_type, d.file_url, d.uploaded_at
  from public.candidate_documents d
  where d.candidate_id = p_candidate_id
    and public.employer_can_read_document(d.id)
  order by d.doc_type, d.uploaded_at desc nulls last;
$$;
revoke all on function public.employer_candidate_documents(uuid) from public, anon;
grant execute on function public.employer_candidate_documents(uuid) to authenticated;

drop policy if exists candidate_files_select on storage.objects;
create policy candidate_files_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'candidate-files'
    and (
      public.can_access_candidate_file(name)
      or (public.is_staff() and public.field_officer_owns_candidate_id(public.candidate_file_owner(name)))
      or public.employer_can_read_candidate_file(name)
    )
  );

create or replace function public.log_document_access(p_document_id uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_url text;
  v_candidate uuid;
  v_type text;
  v_name text;
  v_employer boolean := false;
begin
  select d.file_url, d.candidate_id, d.doc_type
    into v_url, v_candidate, v_type
  from public.candidate_documents d
  where d.id = p_document_id;

  if v_candidate is null then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  if not coalesce(
    v_candidate = public.my_candidate_id()
    or (public.is_staff() and public.staff_can_read_candidate(v_candidate)),
    false
  ) then
    v_employer := coalesce(public.employer_can_read_document(p_document_id), false);
    if not v_employer then
      raise exception 'forbidden' using errcode = '42501';
    end if;
  end if;

  if v_employer then
    select e.company_name into v_name from public.employers e where e.id = public.my_employer_id();
    insert into public.audit_logs (actor_user_id, actor_name, action, entity_type, entity_id, details)
    values (
      auth.uid(),
      v_name,
      'Belge işveren tarafından görüntülendi',
      'candidate_document',
      p_document_id,
      jsonb_build_object('candidate_id', v_candidate, 'doc_type', v_type, 'employer_id', public.my_employer_id())
    );
  elsif public.is_staff() then
    select me.staff_name into v_name from public.current_staff() me;
    insert into public.audit_logs (actor_user_id, actor_name, action, entity_type, entity_id, details)
    values (
      auth.uid(),
      v_name,
      'Belge görüntülendi',
      'candidate_document',
      p_document_id,
      jsonb_build_object('candidate_id', v_candidate, 'doc_type', v_type)
    );
  end if;

  return v_url;
end;
$$;

revoke all on function public.log_document_access(uuid) from public, anon;
grant execute on function public.log_document_access(uuid) to authenticated;

notify pgrst, 'reload schema';

commit;
