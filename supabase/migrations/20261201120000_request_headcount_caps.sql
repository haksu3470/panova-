-- Headcount caps for selections and accepted offers.
--
-- employer_decide_match / staff_decide_match: a new employer_decision = 'selected'
-- is refused when selected rows for that request + 1 would pass job_requests.headcount.
-- Raises selection_exceeds_headcount (SQLSTATE 23514). pending and rejected stay allowed.
-- A row that is already selected is not counted again (confirming it does not add one).
--
-- guard_candidate_offer_response: when an offer becomes accepted, accepted offers
-- for that request + 1 must not pass headcount. Raises accepted_offers_exceed_headcount
-- (SQLSTATE 23514). Offers with request_id null are exempt: they are not tied to a
-- request, so there is no headcount to enforce. Staff updates are included; the
-- check runs before the staff bypass. Inserts that arrive already accepted are included.
--
-- Existing over-limit rows are left as they are. This file does not update or delete them.
-- Only a later write that would add another selection or another accepted offer is blocked.
--
-- No backup table: no existing row is rewritten.
-- Rollback: supabase/rollback/20261201120000_request_headcount_caps_rollback.sql
-- Checks:   supabase/verification/request_headcount_caps.sql
begin;

create or replace function public.guard_candidate_offer_response()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_accepted integer;
  v_headcount integer;
begin
  -- A newly accepted offer counts against job_requests.headcount.
  -- Offers with request_id null are exempt: they are not tied to a request,
  -- so there is no headcount to enforce.
  -- Rows that are already accepted are not re-checked. Existing over-limit
  -- rows stay as they are; only a new transition into accepted is blocked.
  -- security definer: the count must see every accepted offer for the request,
  -- not only the rows the candidate's RLS would return.
  if new.status = 'accepted'
     and new.request_id is not null
     and (tg_op = 'INSERT' or old.status is distinct from 'accepted') then
    select r.headcount into v_headcount
    from public.job_requests r
    where r.id = new.request_id
    for update;
    select count(*)::integer into v_accepted
    from public.job_offers o
    where o.request_id = new.request_id
      and o.status = 'accepted'
      and o.id is distinct from new.id;
    if v_headcount is not null and coalesce(v_accepted, 0) + 1 > v_headcount then
      raise exception 'accepted_offers_exceed_headcount' using errcode = '23514';
    end if;
  end if;

  if tg_op = 'INSERT' then
    return new;
  end if;

  if public.is_staff() then
    return new;
  end if;
  -- Set only inside public.undo_offer_response (security definer); not reachable from the API.
  if coalesce(current_setting('panova.offer_undo', true), '') = 'on' then
    return new;
  end if;
  if old.status is distinct from 'pending' then
    raise exception 'offer_not_pending';
  end if;
  if new.status not in ('accepted', 'rejected') then
    raise exception 'offer_status_invalid';
  end if;
  if new.candidate_id is distinct from old.candidate_id
     or new.employer_id is distinct from old.employer_id
     or new.request_id is distinct from old.request_id
     or new.employer_name is distinct from old.employer_name
     or new.position_title is distinct from old.position_title
     or new.monthly_net_salary is distinct from old.monthly_net_salary
     or new.start_date is distinct from old.start_date
     or new.terms_details is distinct from old.terms_details
     or new.offer_terms is distinct from old.offer_terms
     or new.is_demo is distinct from old.is_demo
  then
    raise exception 'offer_fields_locked';
  end if;
  new.responded_at := now();
  return new;
end;
$$;


revoke all on function public.guard_candidate_offer_response() from public, anon, authenticated;

drop trigger if exists job_offers_guard_candidate_response on public.job_offers;
create trigger job_offers_guard_candidate_response
  before insert or update on public.job_offers
  for each row
  execute function public.guard_candidate_offer_response();

-- Count of accepted offers for one request. Existing rows are not rewritten.
create index if not exists job_offers_accepted_request_idx
  on public.job_offers (request_id)
  where status = 'accepted';


create or replace function public.employer_decide_match(p_match_id uuid, p_decision text)
returns text
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_emp uuid := public.my_employer_id();
  v_decision text := lower(btrim(coalesce(p_decision, '')));
  v_match public.request_matches%rowtype;
  v_demo boolean;
  v_override boolean;
  v_selected integer;
  v_headcount integer;
begin
  if v_emp is null then
    raise exception 'not_linked_employer' using errcode = '42501';
  end if;
  if v_decision not in ('pending', 'selected', 'rejected') then
    raise exception 'invalid_decision' using errcode = '22023';
  end if;

  select m.* into v_match
  from public.request_matches m
  join public.job_requests r on r.id = m.request_id
  where m.id = p_match_id
    and r.employer_id = v_emp
  for update of m;

  -- Same error for "not yours" and "does not exist": no probing other employers.
  if v_match.id is null then
    raise exception 'match_not_found' using errcode = '42501';
  end if;
  if v_match.presented_at is null then
    raise exception 'candidate_not_presented_to_employer' using errcode = '42501';
  end if;

  -- Nothing to do only when the employer already owns this exact decision.
  -- A staff decision is always replaced, even by the same value.
  if v_match.employer_decision = v_decision
     and (v_decision = 'pending' or v_match.decision_source = 'employer') then
    return v_decision;
  end if;
  v_override := v_match.decision_source = 'staff';

  if v_decision = 'selected' and v_match.employer_decision is distinct from 'selected' then
    -- Lock the request so two selections cannot both pass the count.
    select r.headcount into v_headcount
    from public.job_requests r
    where r.id = v_match.request_id
    for update;
    select count(*)::integer into v_selected
    from public.request_matches m
    where m.request_id = v_match.request_id
      and m.employer_decision = 'selected';
    if coalesce(v_selected, 0) + 1 > v_headcount then
      raise exception 'selection_exceeds_headcount' using errcode = '23514';
    end if;
  end if;

  perform set_config('panova.match_decision_rpc', 'on', true);
  update public.request_matches
  set employer_decision = v_decision,
      decision_source = case when v_decision = 'pending' then null else 'employer' end,
      decision_reason = null,
      decided_at = case when v_decision = 'pending' then null else now() end,
      decided_by = case when v_decision = 'pending' then null else auth.uid() end
  where id = v_match.id;
  perform set_config('panova.match_decision_rpc', 'off', true);

  select (v_match.is_demo or r.is_demo) into v_demo
  from public.job_requests r where r.id = v_match.request_id;

  insert into public.audit_logs (actor_user_id, action, entity_type, entity_id, details, is_demo)
  values (
    auth.uid(),
    case when v_override
      then 'İşveren, personelin girdiği kararı geçersiz kıldı: ' || v_decision
      else 'İşveren aday kararı: ' || v_decision
    end,
    'request_match',
    v_match.id,
    jsonb_build_object(
      'actor', 'employer',
      'employer_id', v_emp,
      'request_id', v_match.request_id,
      'candidate_id', v_match.candidate_id,
      'from', v_match.employer_decision,
      'to', v_decision,
      'overrode_staff_decision', coalesce(v_override, false),
      'previous_source', v_match.decision_source,
      'previous_reason', v_match.decision_reason,
      'previous_decided_by', v_match.decided_by,
      'previous_decided_at', v_match.decided_at,
      -- The trigger may overwrite the staff note; keep the old value here.
      'previous_employer_result', v_match.employer_result
    ),
    coalesce(v_demo, false)
  );
  return v_decision;
end;
$$;

revoke all on function public.employer_decide_match(uuid, text) from public, anon;
grant execute on function public.employer_decide_match(uuid, text) to authenticated;

create or replace function public.staff_decide_match(p_match_id uuid, p_decision text, p_reason text)
returns text
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_role text;
  v_staff_id uuid;
  v_staff_name text;
  v_decision text := lower(btrim(coalesce(p_decision, '')));
  v_reason text := btrim(coalesce(p_reason, ''));
  v_match public.request_matches%rowtype;
  v_employer uuid;
  v_demo boolean;
  v_selected integer;
  v_headcount integer;
begin
  select lower(me.role_level), me.staff_id, me.staff_name
    into v_role, v_staff_id, v_staff_name
  from public.current_staff() me
  limit 1;

  if v_role is null or v_role not in ('upper_management', 'target_country') then
    raise exception 'staff_role_not_allowed' using errcode = '42501';
  end if;
  if v_decision not in ('pending', 'selected', 'rejected') then
    raise exception 'invalid_decision' using errcode = '22023';
  end if;
  if char_length(v_reason) < 5 then
    raise exception 'decision_reason_required' using errcode = '22023';
  end if;
  if char_length(v_reason) > 1000 then
    raise exception 'decision_reason_too_long' using errcode = '22023';
  end if;

  select m.* into v_match
  from public.request_matches m
  where m.id = p_match_id
  for update;

  -- target_country only within its scope country; upper_management everywhere.
  if v_match.id is null or not public.staff_can_read_request(v_match.request_id) then
    raise exception 'match_not_found' using errcode = '42501';
  end if;
  if v_match.presented_at is null then
    raise exception 'candidate_not_presented_to_employer' using errcode = '42501';
  end if;

  if v_decision = 'selected' and v_match.employer_decision is distinct from 'selected' then
    -- Lock the request so two selections cannot both pass the count.
    select r.headcount into v_headcount
    from public.job_requests r
    where r.id = v_match.request_id
    for update;
    select count(*)::integer into v_selected
    from public.request_matches m
    where m.request_id = v_match.request_id
      and m.employer_decision = 'selected';
    if coalesce(v_selected, 0) + 1 > v_headcount then
      raise exception 'selection_exceeds_headcount' using errcode = '23514';
    end if;
  end if;

  perform set_config('panova.match_decision_rpc', 'on', true);
  update public.request_matches
  set employer_decision = v_decision,
      decision_source = case when v_decision = 'pending' then null else 'staff' end,
      decision_reason = case when v_decision = 'pending' then null else v_reason end,
      decided_at = case when v_decision = 'pending' then null else now() end,
      decided_by = case when v_decision = 'pending' then null else auth.uid() end
  where id = v_match.id;
  perform set_config('panova.match_decision_rpc', 'off', true);

  select r.employer_id, (v_match.is_demo or r.is_demo) into v_employer, v_demo
  from public.job_requests r where r.id = v_match.request_id;

  insert into public.audit_logs (actor_user_id, actor_name, action, entity_type, entity_id, details, is_demo)
  values (
    auth.uid(),
    v_staff_name,
    'Personel işveren adına karar girdi: ' || v_decision,
    'request_match',
    v_match.id,
    jsonb_build_object(
      'actor', 'staff',
      'staff_id', v_staff_id,
      'staff_role', v_role,
      'staff_name', v_staff_name,
      'on_behalf_of_employer_id', v_employer,
      'request_id', v_match.request_id,
      'candidate_id', v_match.candidate_id,
      'from', v_match.employer_decision,
      'to', v_decision,
      'reason', v_reason,
      'previous_source', v_match.decision_source,
      'previous_reason', v_match.decision_reason,
      'previous_decided_by', v_match.decided_by,
      'previous_decided_at', v_match.decided_at,
      'previous_employer_result', v_match.employer_result
    ),
    coalesce(v_demo, false)
  );
  return v_decision;
end;
$$;

revoke all on function public.staff_decide_match(uuid, text, text) from public, anon;
grant execute on function public.staff_decide_match(uuid, text, text) to authenticated;

commit;
