-- Rollback of 20261201120000_request_headcount_caps.sql
-- Restores employer_decide_match, staff_decide_match, and guard_candidate_offer_response
-- to the bodies from before the headcount checks. Selections and accepted offers
-- already stored stay as they are. Drop the accepted-offer index added by that file.
begin;

drop index if exists public.job_offers_accepted_request_idx;

create or replace function public.guard_candidate_offer_response()
returns trigger
language plpgsql
set search_path to ''
as $$
begin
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
  before update on public.job_offers
  for each row
  execute function public.guard_candidate_offer_response();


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
