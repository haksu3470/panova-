'use client';

import { EXTRA_BENEFIT_KEYS, benefitLabels } from '@/lib/benefits';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import AuthGuard from '@/components/auth/AuthGuard';
import DemoBadge from '@/components/portal/DemoBadge';
import MatchPanel from '@/components/portal/MatchPanel';
import { supabase } from '@/lib/supabase';
import { writeAudit } from '@/lib/audit';
import { Card, Stat, Field, requestStatusLabel, resultLabel, fmtDate } from '@/components/portal/file/ui';
import RequestStatusChangeForm from '@/components/portal/RequestStatusChangeForm';
import { canUpdateRequestStatus } from '@/lib/staffAccess';
import { normalizeDemandStatus } from '@/lib/demandStatus';
import { statusErrorKey, type StatusErrorKey } from '@/lib/requestStatusChange';
import { matchResultTone } from '@/lib/status-tone';
import { candidateProfessionLabel } from '@/lib/candidateLabels';
import { localizeCatalogTitle, normalizePositionTitle } from '@/lib/professions';
import { translations } from '@/lib/dictionary';
import { dateLocale, fill, portalUi } from '@/lib/portal-ui-copy';
import { benefitsAnswered } from '@/lib/workforceRequest';
import { formatSalary, requestCurrency, SALARY_CURRENCIES, SALARY_CURRENCY_SYMBOL, salaryCurrency } from '@/lib/money';
import { useSiteLanguage } from '@/lib/site-language';
import { HeaderActions, PageHeader, headerButtonClass, headerPrimaryClass } from '@/components/site/PageHeader';
import { staffLogoutToPortal } from '@/lib/staffLogout';
import DeleteRecordButton from '@/components/portal/DeleteRecordButton';
import ContractDurationField from '@/components/portal/ContractDurationField';
import { useStaffRole } from '@/components/portal/useStaffRole';
import { formatCount, toPipelineCounts, type RequestPipelineCounts } from '@/lib/requestPipelineCounts';
import { selectionAtHeadcount } from '@/lib/headcount';

const TEXT_FIELDS: [string, string?][] = [
  ['position_title'], ['sector'], ['headcount', 'number'],
  ['target_start_date', 'date'], ['monthly_net_salary', 'number'],
  ['working_hours'], ['weekly_days'], ['overtime_conditions'],
  ['contract_type'], ['required_experience_years', 'number'],
  ['required_language'], ['country'], ['city'],
];
const BOOL_FIELDS = ['accommodation_provided', 'food_provided', 'transport_provided', 'flight_covered', 'required_certificate'];
const NUMERIC = new Set(['headcount', 'monthly_net_salary', 'required_experience_years']);

function RequestFileInner() {
  const { id } = useParams() as { id: string };
  const [req, setReq] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [matches, setMatches] = useState<any[]>([]);
  const [cands, setCands] = useState<Record<string, any>>({});
  const [interviews, setInterviews] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [counts, setCounts] = useState<RequestPipelineCounts | null>(null);
  const [countsFailed, setCountsFailed] = useState(false);
  const [showMatch, setShowMatch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  // contract_type picker holds an incomplete duration (number missing or out of 1-999).
  const [durationInvalid, setDurationInvalid] = useState(false);
  const { currentLang, changeLanguage, isRtl } = useSiteLanguage();
  const t = translations[currentLang] || translations.tr;
  const ui = portalUi[currentLang];
  const { upper, role } = useStaffRole();
  const mayChangeStatus = canUpdateRequestStatus(role);

  const load = async () => {
    const { data: r } = await supabase.from('job_requests').select('*').eq('id', id).maybeSingle();
    setReq(r);
    if (r) {
      setForm({ ...r, special_requirements: r.special_requirements || '' });
      const [m, iv, of, pc] = await Promise.all([
        supabase.from('request_matches').select('*').eq('request_id', id).order('created_at'),
        supabase.from('interviews').select('*').eq('request_id', id).order('scheduled_at'),
        supabase.from('job_offers').select('*').eq('request_id', id),
        supabase.from('request_pipeline_counts').select('*').eq('request_id', id).maybeSingle(),
      ]);
      setMatches(m.data || []); setInterviews(iv.data || []); setOffers(of.data || []);
      if (pc.error) console.error('request pipeline counts failed', pc.error.code || pc.error.message);
      setCounts(pc.data && !pc.error ? toPipelineCounts(pc.data) : null);
      setCountsFailed(!!pc.error);
      const cids = Array.from(new Set((m.data || []).map((x) => x.candidate_id)));
      if (cids.length) {
        const { data: c } = await supabase.from('job_candidates').select('id, full_name, profession, nationality, is_demo').in('id', cids);
        setCands(Object.fromEntries((c || []).map((x) => [x.id, x])));
      } else setCands({});
    }
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id]);

  const save = async () => {
    if (!req) return;
    const benefitGap = benefitsAnswered(form.accommodation_provided, form.food_provided);
    if (benefitGap === 'both') { setMsg(t.lodgingAndMealsRequired || ''); return; }
    if (benefitGap === 'lodging') { setMsg(t.lodgingRequired || ''); return; }
    if (benefitGap === 'meals') { setMsg(t.mealsRequired || ''); return; }
    if (durationInvalid) { setMsg(t.demandErrDurationNumber || ''); return; }
    setSaving(true); setMsg('');
    // status, closed_reason and closed_at are never saved from here: they
    // change only through staff_set_request_status (below) or automatically.
    const keys = [...TEXT_FIELDS.map((f) => f[0]), ...BOOL_FIELDS, 'special_requirements', 'salary_currency'];
    const changes: Record<string, any> = {};
    for (const k of keys) {
      let v = form[k];
      if (NUMERIC.has(k)) v = v === '' || v == null ? null : Number(v);
      else if (typeof v === 'string') v = v === '' ? null : v;
      if (k === 'position_title' && typeof v === 'string') v = normalizePositionTitle(v) || null;
      if ((req[k] ?? null) !== (v ?? null)) changes[k] = v;
    }
    // An array: compared by content, saved in list order (never null: the column is not null).
    const extras = EXTRA_BENEFIT_KEYS.filter((x) => (Array.isArray(form.extra_benefits) ? form.extra_benefits : []).includes(x));
    if (extras.join() !== (Array.isArray(req.extra_benefits) ? req.extra_benefits : []).join()) changes.extra_benefits = extras;
    if (!Object.keys(changes).length) { setSaving(false); setMsg(ui.noChanges); return; }
    const { error } = await supabase.from('job_requests').update(changes).eq('id', id);
    if (error) setMsg(`${ui.errorPrefix} ${error.message}`);
    else {
      await writeAudit(`${ui.requestInfo}: ${req.position_title}`, 'job_request', id, { fields: Object.keys(changes) });
      setReq({ ...req, ...changes }); setMsg(t.savedSuccess || 'OK');
    }
    setSaving(false);
  };

  // Upper management only (canUpdateRequestStatus). The RPC writes the audit
  // row and closed_reason / closed_at; reload so counts and status are fresh.
  const changeStatus = async (status: string, reason: string): Promise<StatusErrorKey | null> => {
    const { error } = await supabase.rpc('staff_set_request_status', {
      p_request_id: id,
      p_status: status,
      p_reason: reason,
    });
    if (error) return statusErrorKey(error);
    await load();
    return null;
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground font-bold">{ui.loading}</div>;
  if (!req) return <div className="min-h-screen flex items-center justify-center text-red-700 font-bold">{ui.requestNotFound}</div>;

  // Same numbers as the employer card, only from request_pipeline_counts.
  // No row or an error shows a dash, never a client-side count.
  const matched = formatCount(counts?.matched);
  const presented = formatCount(counts?.presented);
  const selected = formatCount(counts?.selected);
  const interviewCount = formatCount(counts?.interviews);
  const offerCount = formatCount(counts?.offers);
  const accepted = formatCount(counts?.offers_accepted);

  return (
    <div className={`min-h-screen bg-slate-50 p-3 sm:p-6 lg:p-8 ${isRtl ? 'rtl' : 'ltr'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      {showMatch && <MatchPanel request={req} onClose={() => { setShowMatch(false); load(); }} />}
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        <PageHeader
          className="border-slate-200"
          start={
          <div className="space-y-1">
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900">📋 {localizeCatalogTitle(req.position_title, currentLang)}<DemoBadge show={req.is_demo} /></h1>
            <div className="text-[11px] text-muted-foreground flex flex-wrap gap-2">
              <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">PNV-REQ-{req.id.substring(0, 6)}</span>
              {req.employer_id ? (
                <Link href={`/portal/employers/${req.employer_id}`} className="font-bold text-emerald-700 hover:underline">🏢 {req.employer_name || ui.employerWord}</Link>
              ) : <span>🏢 {req.employer_name || '—'}</span>}
              <span>📅 {fill(ui.createdOn, { date: fmtDate(req.created_at) })}</span>
              <span className="font-bold text-slate-700">{requestStatusLabel(t, req.status)}</span>
            </div>
          </div>
          }
          actions={
            <HeaderActions
              lang={currentLang}
              onLanguageChange={changeLanguage}
              homeLabel={t.returnHome}
              logoutLabel={t.logoutBtn}
              onLogout={staffLogoutToPortal}
              extra={
                <>
                  <Link href="/portal" className={headerButtonClass.light}>← {t.returnToPortal || t.returnHome}</Link>
                  <button onClick={() => setShowMatch(true)} className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow cursor-pointer">🔗 {ui.matchCandidates}</button>
                  <DeleteRecordButton
                    table="job_requests"
                    id={req.id}
                    name={localizeCatalogTitle(req.position_title, currentLang) || req.id}
                    isDemo={req.is_demo}
                    allowed={upper}
                    onDeleted={() => { window.location.href = '/portal'; }}
                  />
                  <button onClick={save} disabled={saving} className={headerPrimaryClass}>{saving ? (t.saving || '...') : t.saveBtn}</button>
                </>
              }
            />
          }
        />
        {msg && <div className="text-xs font-bold text-slate-700">{msg}</div>}

        {countsFailed ? (
          <p role="status" className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">{t.countsUnavailable}</p>
        ) : null}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Stat label={ui.statMatched} value={matched} />
          <Stat label={ui.statPresented} value={presented} />
          <Stat label={ui.statSelected} value={`${selected}/${req.headcount || 0}`} />
          <Stat label={ui.statInterviews} value={interviewCount} />
          <Stat label={ui.statOffers} value={`${offerCount} (${accepted})`} />
        </div>
        {counts != null && selectionAtHeadcount(counts.selected, Number(req.headcount) || counts.headcount) ? (
          <p role="status" className="text-xs font-semibold text-foreground">{t.selectionExceedsHeadcount}</p>
        ) : null}

        <Card title={ui.status}>
          <p className="text-xs text-slate-600">{t.statusAutoNote}</p>
          <div className="text-sm font-extrabold text-slate-900">{requestStatusLabel(t, normalizeDemandStatus(req.status) || req.status)}</div>
          {req.closed_reason ? (
            <p className="text-xs text-slate-700"><span className="font-bold">{ui.closeReason}:</span> {req.closed_reason}</p>
          ) : null}
          {mayChangeStatus ? (
            <div className="border-t border-line pt-3 space-y-2">
              <h3 className="text-xs font-extrabold uppercase text-slate-700">{t.statusManualTitle}</h3>
              <RequestStatusChangeForm t={t} currentStatus={req.status} onSubmit={changeStatus} />
            </div>
          ) : null}
        </Card>

        <Card title={ui.requestInfo}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TEXT_FIELDS.map(([key, type]) => key === 'contract_type' ? (
              <ContractDurationField
                key={`${key}-${req.id}`}
                label={ui.requestFields[key] || key}
                value={req.contract_type}
                t={t}
                onChange={(next, valid) => { setForm((prev) => ({ ...prev, contract_type: next })); setDurationInvalid(!valid); }}
              />
            ) : (
              <Field key={key} label={ui.requestFields[key] || key} type={type} value={form[key] == null ? '' : String(form[key]).substring(0, type === 'date' ? 10 : undefined)} onChange={(v) => setForm({ ...form, [key]: v })} />
            ))}
            {/* job_requests.salary_currency: EUR (default) or USD; offers copy it. */}
            <label className="block text-xs font-bold text-slate-600 space-y-1">
              <span>{ui.offerCurrency}</span>
              <select
                value={requestCurrency(form)}
                onChange={(e) => setForm({ ...form, salary_currency: salaryCurrency(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-900 bg-white"
              >
                {SALARY_CURRENCIES.map((code) => <option key={code} value={code}>{code} ({SALARY_CURRENCY_SYMBOL[code]})</option>)}
              </select>
              {form.monthly_net_salary != null && String(form.monthly_net_salary).trim() !== '' ? (
                <span className="block text-[11px] font-semibold text-slate-600">{formatSalary(form.monthly_net_salary, requestCurrency(form), dateLocale[currentLang])}</span>
              ) : null}
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['accommodation_provided', 'food_provided'] as const).map((key) => (
              <label key={key} className="block text-xs font-bold text-slate-600 space-y-1">
                <span>{key === 'accommodation_provided' ? t.facilityAccommodation : t.facilityFood} *</span>
                <select
                  required
                  aria-required="true"
                  value={form[key] === true ? 'yes' : form[key] === false ? 'no' : ''}
                  onChange={(e) => setForm({
                    ...form,
                    [key]: e.target.value === 'yes' ? true : e.target.value === 'no' ? false : null,
                  })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-900 bg-white"
                >
                  <option value="">{t.benefitSelectPlaceholder}</option>
                  <option value="yes">{t.benefitProvided}</option>
                  <option value="no">{t.benefitNotProvided}</option>
                </select>
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            {BOOL_FIELDS.filter((key) => key !== 'accommodation_provided' && key !== 'food_provided').map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm font-bold text-slate-700 bg-slate-50 border rounded-xl px-3 py-2">
                <input type="checkbox" className="w-4 h-4" checked={!!form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} /> {ui.requestBools[key]}
              </label>
            ))}
            {EXTRA_BENEFIT_KEYS.map((key) => {
              const extras: string[] = Array.isArray(form.extra_benefits) ? form.extra_benefits : [];
              return (
                <label key={key} className="flex items-center gap-2 text-sm font-bold text-slate-700 bg-slate-50 border rounded-xl px-3 py-2">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    checked={extras.includes(key)}
                    onChange={(e) => setForm({ ...form, extra_benefits: e.target.checked ? [...extras, key] : extras.filter((x) => x !== key) })}
                  /> {benefitLabels[currentLang][key]}
                </label>
              );
            })}
          </div>
          <Field label={ui.specialTerms} textarea value={form.special_requirements || ''} onChange={(v) => setForm({ ...form, special_requirements: v })} />
        </Card>

        <Card title={`${ui.matchedCandidates} (${matches.length})`} right={<button onClick={() => setShowMatch(true)} className="text-xs font-bold text-emerald-700">{ui.manage} →</button>}>
          {matches.length === 0 ? <p className="text-xs text-muted-foreground">{ui.noneBound}</p> : (
            <ul className="divide-y">
              {matches.map((m) => {
                const c = cands[m.candidate_id];
                const ivs = interviews.filter((i) => i.candidate_id === m.candidate_id);
                const of = offers.find((o) => o.candidate_id === m.candidate_id);
                return (
                  <li key={m.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
                    <div>
                      <Link href={`/portal/candidates/${m.candidate_id}`} className="font-bold text-slate-900 hover:underline">{c?.full_name || ui.candidateWord}</Link>
                      <DemoBadge show={m.is_demo} />
                      <div className="text-[11px] text-muted-foreground">{candidateProfessionLabel(c?.profession, '—', currentLang)} · {c?.nationality || '—'} · {m.presented_at ? fill(ui.presentedOn, { date: fmtDate(m.presented_at) }) : ui.notPresented} · {ui.interview} {ivs.length}{of ? ` · ${ui.offer}: ${ui.offerStatus[of.status] || of.status}` : ''}</div>
                    </div>
                    <span className={`inline-flex w-fit shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold ${matchResultTone(m.employer_result)}`}>{resultLabel(ui, m.employer_result) || '—'}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title={`${ui.interviewsTitle} (${interviews.length})`}>
          {interviews.length === 0 ? <p className="text-xs text-muted-foreground">{ui.noInterviews}</p> : (
            <ul className="divide-y text-sm">
              {interviews.map((i) => (
                <li key={i.id} className="py-2">🤝 <strong>{cands[i.candidate_id]?.full_name || ui.candidateWord}</strong><DemoBadge show={i.is_demo} /> <span className="text-[11px] text-muted-foreground">· {i.scheduled_at ? new Date(i.scheduled_at).toLocaleString(dateLocale[currentLang]) : '—'} · {ui.intStatus[i.status] || i.status || '—'}{i.result ? ` · ${resultLabel(ui, i.result) || i.result}` : ''}</span></li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function RequestFilePage() {
  return (
    <AuthGuard role="staff">
      <RequestFileInner />
    </AuthGuard>
  );
}
