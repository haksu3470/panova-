-- Checks for 20261201120000_request_headcount_caps.sql.
--
-- Sections 0 and 1 are read-only. They do not change rows.
-- Section 1 lists requests that are already over headcount. Those rows are
-- left as they are; this migration does not update or delete them.
--
-- Section 2 is one transaction and ends with ROLLBACK. It inserts its own
-- is_demo rows, calls employer_decide_match the way the employer page does,
-- and accepts offers the way a status update does. Nothing is kept.
-- There is no COMMIT in this file. If it stops on an error, run ROLLBACK.
--
-- Run as postgres, after the migration. It needs one employer that already
-- has auth_user_id. It does not create an auth user and does not touch
-- other employers' rows except to read that one id inside the transaction.

-- 0. Definitions, grants, trigger, index. Expect GEÇTİ on every row.
select 'employer_decide_match raises selection_exceeds_headcount' as kontrol,
  case when pg_get_functiondef('public.employer_decide_match(uuid,text)'::regprocedure)
            like '%selection_exceeds_headcount%'
       and pg_get_functiondef('public.employer_decide_match(uuid,text)'::regprocedure)
            like '%23514%'
       then 'GEÇTİ' else 'KALDI' end as sonuc;

select 'staff_decide_match raises the same error' as kontrol,
  case when pg_get_functiondef('public.staff_decide_match(uuid,text,text)'::regprocedure)
            like '%selection_exceeds_headcount%'
       and pg_get_functiondef('public.staff_decide_match(uuid,text,text)'::regprocedure)
            like '%23514%'
       then 'GEÇTİ' else 'KALDI' end as sonuc;

select 'offer guard raises accepted_offers_exceed_headcount and exempts null request_id' as kontrol,
  case when pg_get_functiondef('public.guard_candidate_offer_response()'::regprocedure)
            like '%accepted_offers_exceed_headcount%'
       and pg_get_functiondef('public.guard_candidate_offer_response()'::regprocedure)
            like '%request_id is not null%'
       and pg_get_functiondef('public.guard_candidate_offer_response()'::regprocedure)
            like '%23514%'
       then 'GEÇTİ' else 'KALDI' end as sonuc;

select 'decide RPCs stay authenticated-only; the offer guard is not an API' as kontrol,
  case when has_function_privilege('authenticated', 'public.employer_decide_match(uuid,text)', 'execute')
       and not has_function_privilege('anon', 'public.employer_decide_match(uuid,text)', 'execute')
       and has_function_privilege('authenticated', 'public.staff_decide_match(uuid,text,text)', 'execute')
       and not has_function_privilege('anon', 'public.staff_decide_match(uuid,text,text)', 'execute')
       and not has_function_privilege('anon', 'public.guard_candidate_offer_response()', 'execute')
       and not has_function_privilege('authenticated', 'public.guard_candidate_offer_response()', 'execute')
       then 'GEÇTİ' else 'KALDI' end as sonuc;

select 'accepted-offer index and insert-or-update trigger' as kontrol,
  case when to_regclass('public.job_offers_accepted_request_idx') is not null
       and exists (
         select 1 from pg_trigger t
         join pg_class c on c.oid = t.tgrelid
         join pg_namespace n on n.oid = c.relnamespace
         where n.nspname = 'public' and c.relname = 'job_offers'
           and t.tgname = 'job_offers_guard_candidate_response'
           and not t.tgisinternal
           and (t.tgtype & 4) = 4  -- INSERT
           and (t.tgtype & 16) = 16 -- UPDATE
       )
       then 'GEÇTİ' else 'KALDI' end as sonuc;

-- 1. Read-only inventory. Rows here are already over the cap. Do not fix them.
select r.id, r.headcount, r.is_demo,
       count(m.id) filter (where m.employer_decision = 'selected') as selected
from public.job_requests r
left join public.request_matches m on m.request_id = r.id
group by r.id, r.headcount, r.is_demo
having count(m.id) filter (where m.employer_decision = 'selected') > r.headcount
order by r.is_demo desc, selected desc;

select r.id, r.headcount, r.is_demo,
       count(o.id) filter (where o.status = 'accepted') as accepted
from public.job_requests r
left join public.job_offers o on o.request_id = r.id
group by r.id, r.headcount, r.is_demo
having count(o.id) filter (where o.status = 'accepted') > r.headcount
order by r.is_demo desc, accepted desc;

-- 2. Scenario. Whole block rolls back.
begin;

do $$
declare
  v_uid uuid;
  v_emp uuid;
  v_name text;
  v_country text;
  v_run text := substr(md5(clock_timestamp()::text || random()::text), 1, 8);
  v_c uuid[] := '{}';
  v_id uuid;
  v_req uuid;
  v_m1 uuid;
  v_m2 uuid;
  v_m3 uuid;
  v_o1 uuid;
  v_o2 uuid;
  v_o_free uuid;
  v_selected integer;
  v_msg text;
begin
  if pg_get_functiondef('public.employer_decide_match(uuid,text)'::regprocedure)
       not like '%selection_exceeds_headcount%' then
    raise exception 'employer_decide_match has no headcount check. Apply 20261201120000_request_headcount_caps.sql first.';
  end if;

  select e.id, e.auth_user_id, e.company_name, coalesce(nullif(e.country, ''), 'North Macedonia')
    into v_emp, v_uid, v_name, v_country
  from public.employers e
  where e.auth_user_id is not null
  order by e.is_demo desc nulls last, e.id
  limit 1;
  if v_emp is null or v_uid is null then
    raise exception 'No employer with auth_user_id. The scenario does not create auth users.';
  end if;

  for i in 1..3 loop
    insert into public.job_candidates (full_name, nationality, phone, email, profession, sector,
                                       passport_number, status, is_demo)
    values ('TEST headcount aday ' || i, 'Belirtilmedi', 'p-hc-' || v_run || '-' || i,
            'test-hc-' || v_run || '-' || i || '@example.invalid', 'Belirtilmedi', 'construction',
            'THC' || upper(v_run) || i, 'pending', true)
    returning id into v_id;
    v_c := array_append(v_c, v_id);
  end loop;

  insert into public.job_requests (
    employer_id, employer_name, sector, position_title, headcount,
    monthly_net_salary, accommodation_provided, food_provided, status, country,
    city, contract_type, required_language, is_demo
  ) values (
    v_emp, v_name, 'construction', 'TEST headcount talep', 1,
    1000, true, true, 'searching_candidates', v_country,
    'Skopje', '12 ay', '—', true
  ) returning id into v_req;

  insert into public.request_matches (request_id, candidate_id, bound_at, presented_at, is_demo)
  values (v_req, v_c[1], now(), now(), true) returning id into v_m1;
  insert into public.request_matches (request_id, candidate_id, bound_at, presented_at, is_demo)
  values (v_req, v_c[2], now(), now(), true) returning id into v_m2;
  insert into public.request_matches (request_id, candidate_id, bound_at, presented_at, is_demo)
  values (v_req, v_c[3], now(), now(), true) returning id into v_m3;

  perform set_config('request.jwt.claims', json_build_object('sub', v_uid, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', v_uid::text, true);
  if public.my_employer_id() is distinct from v_emp then
    raise exception 'Impersonated user does not resolve to the employer row.';
  end if;

  if public.employer_decide_match(v_m1, 'selected') is distinct from 'selected' then
    raise exception 'First selection should succeed under headcount 1.';
  end if;
  -- Same decision again is a no-op, not a second seat.
  if public.employer_decide_match(v_m1, 'selected') is distinct from 'selected' then
    raise exception 'Confirming the same selection should stay selected.';
  end if;

  begin
    perform public.employer_decide_match(v_m2, 'selected');
    raise exception 'Second selection should have raised selection_exceeds_headcount.';
  exception
    when check_violation then
      if sqlerrm not like '%selection_exceeds_headcount%' then
        raise;
      end if;
  end;

  if public.employer_decide_match(v_m3, 'rejected') is distinct from 'rejected' then
    raise exception 'rejected must stay allowed at headcount.';
  end if;
  if public.employer_decide_match(v_m3, 'pending') is distinct from 'pending' then
    raise exception 'pending must stay allowed at headcount.';
  end if;

  begin
    perform public.staff_decide_match(v_m2, 'selected', 'Telefonla deneme gerekçesi');
    raise exception 'Employer must not pass the staff role check.';
  exception
    when insufficient_privilege then
      if sqlerrm not like '%staff_role_not_allowed%' then
        raise;
      end if;
  end;

  select count(*)::integer into v_selected
  from public.request_matches
  where request_id = v_req and employer_decision = 'selected';
  if v_selected <> 1 then
    raise exception 'Selected count should stay 1 after the refused write, got %.', v_selected;
  end if;

  -- Offers. Headcount 1: the first accept fits, the second does not.
  insert into public.job_offers (
    candidate_id, request_id, employer_id, employer_name, position_title,
    monthly_net_salary, offer_terms, status, is_demo
  ) values
    (v_c[1], v_req, v_emp, v_name, 'TEST headcount teklif 1', 1000, '{"currency":"EUR"}'::jsonb, 'pending', true),
    (v_c[2], v_req, v_emp, v_name, 'TEST headcount teklif 2', 1000, '{"currency":"EUR"}'::jsonb, 'pending', true)
  ;
  select id into v_o1 from public.job_offers
  where request_id = v_req and candidate_id = v_c[1] and is_demo and position_title = 'TEST headcount teklif 1';
  select id into v_o2 from public.job_offers
  where request_id = v_req and candidate_id = v_c[2] and is_demo and position_title = 'TEST headcount teklif 2';

  update public.job_offers set status = 'accepted' where id = v_o1;
  begin
    update public.job_offers set status = 'accepted' where id = v_o2;
    raise exception 'Second accepted offer should have raised accepted_offers_exceed_headcount.';
  exception
    when check_violation then
      if sqlerrm not like '%accepted_offers_exceed_headcount%' then
        raise;
      end if;
  end;
  update public.job_offers set status = 'rejected' where id = v_o2;

  -- request_id null is exempt, even while the request above is already full.
  insert into public.job_offers (
    candidate_id, request_id, employer_id, employer_name, position_title,
    monthly_net_salary, offer_terms, status, is_demo
  ) values (
    v_c[3], null, v_emp, v_name, 'TEST headcount serbest teklif', 1000, '{"currency":"EUR"}'::jsonb, 'pending', true
  ) returning id into v_o_free;
  update public.job_offers set status = 'accepted' where id = v_o_free;

  if (select status from public.job_offers where id = v_o2) is distinct from 'rejected' then
    raise exception 'The refused offer must still be rejectable.';
  end if;
  if (select status from public.job_offers where id = v_o_free) is distinct from 'accepted' then
    raise exception 'An offer with request_id null must be acceptable.';
  end if;

  raise notice 'GEÇTİ headcount scenario run %', v_run;
exception
  when others then
    get stacked diagnostics v_msg = message_text;
    raise exception 'KALDI headcount scenario: %', v_msg;
end;
$$;

rollback;
