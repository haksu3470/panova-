import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { isSelectionHeadcountError, selectionAtHeadcount } from './headcount.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('selection is blocked only once the request is already full', () => {
  assert.equal(selectionAtHeadcount(0, 1), false);
  assert.equal(selectionAtHeadcount(1, 1), true);
  assert.equal(selectionAtHeadcount(2, 5), false);
  assert.equal(selectionAtHeadcount(5, 5), true);
  assert.equal(selectionAtHeadcount(6, 5), true);
  assert.equal(selectionAtHeadcount(Number.NaN, 5), false);
  assert.equal(selectionAtHeadcount(1, 0), false);
  assert.equal(isSelectionHeadcountError('selection_exceeds_headcount'), true);
  assert.equal(isSelectionHeadcountError('accepted_offers_exceed_headcount'), false);
  assert.equal(isSelectionHeadcountError(''), false);
});

test('employer Seç and the portal request detail use the headcount message', () => {
  const employer = read('../app/employer/page.tsx');
  const browser = read('../app/employer/components/EmployerCandidateBrowser.tsx');
  const detail = read('../app/portal/requests/[id]/page.tsx');
  const panel = read('../components/portal/MatchPanel.tsx');
  assert.match(employer, /selectionFullFor/);
  assert.match(employer, /selectionExceedsHeadcount/);
  assert.match(employer, /isSelectionHeadcountError/);
  assert.match(browser, /selectionBlocked/);
  assert.match(browser, /labels\.headcountFull/);
  assert.match(browser, /text-foreground/);
  assert.match(detail, /selectionAtHeadcount/);
  assert.match(detail, /selectionExceedsHeadcount/);
  assert.match(panel, /selectionBlocked/);
  assert.match(panel, /selectionExceedsHeadcount/);
  assert.equal(browser.includes('text-slate-400'), false);
  const message = browser.slice(browser.indexOf('headcount-full-'), browser.indexOf('labels.headcountFull') + 40);
  assert.equal(message.includes('opacity'), false);
});

test('the headcount migration blocks new writes and does not rewrite existing rows', () => {
  const sql = read('../supabase/migrations/20261201120000_request_headcount_caps.sql');
  const rollback = read('../supabase/rollback/20261201120000_request_headcount_caps_rollback.sql');
  const verify = read('../supabase/verification/request_headcount_caps.sql');
  assert.match(sql, /selection_exceeds_headcount/);
  assert.match(sql, /accepted_offers_exceed_headcount/);
  assert.match(sql, /Offers with request_id null are exempt/);
  assert.match(sql, /request_id is not null/);
  assert.match(sql, /23514/);
  assert.equal(sql.includes('delete from'), false);
  assert.match(rollback, /drop index if exists public.job_offers_accepted_request_idx/);
  assert.match(rollback, /before update on public.job_offers/);
  assert.equal(rollback.includes('selection_exceeds_headcount'), false);
  assert.equal(rollback.includes('accepted_offers_exceed_headcount'), false);
  assert.match(verify, /rollback;/);
  assert.equal(/^\s*commit\s*;/im.test(verify), false);
});
