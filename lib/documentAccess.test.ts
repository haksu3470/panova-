import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

/**
 * Who can reach whose document (portal downloads and PDFs). Reads the
 * migrations in order and checks the LAST definition of each rule, so a
 * later migration that opens a file to employers or other candidates fails
 * here. Live-database checks are in the PR report.
 */
const dir = new URL('../supabase/migrations/', import.meta.url);
const sql = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');

function last(pattern: RegExp): string {
  const all = [...sql.matchAll(pattern)];
  assert.ok(all.length, `missing: ${pattern}`);
  return all[all.length - 1][0];
}

test('storage: own candidate, scoped staff, or an employer only through employer_can_read_candidate_file', () => {
  const select = last(/create policy candidate_files_select on storage\.objects[\s\S]*?\);\n/g);
  assert.match(select, /can_access_candidate_file\(name\)/);
  assert.match(select, /is_staff\(\) and public\.field_officer_owns_candidate_id/);
  assert.equal(select.replace(/public\.employer_can_read_candidate_file\(name\)/, '').match(/employer/i), null, select);
  const file = last(/create or replace function public\.employer_can_read_candidate_file[\s\S]*?\$\$;/g);
  assert.match(file, /d\.candidate_id = public\.candidate_file_owner\(p_name\)/);
  assert.match(file, /public\.employer_can_read_document\(d\.id\)/);
  const fn = last(/create or replace function public\.can_access_candidate_file[\s\S]*?\$\$;/g);
  assert.match(fn, /candidate_file_owner\(p_name\) = public\.my_candidate_id\(\)/);
  assert.match(fn, /is_staff\(\)\s+and public\.staff_can_read_candidate/);
  assert.equal(/employer/i.test(fn), false);
  assert.match(sql, /revoke all on function public\.can_access_candidate_file\(text\) from public, anon;/);
});

test('download address: log_document_access refuses anyone but the owner and scoped staff', () => {
  const fn = last(/create or replace function public\.log_document_access[\s\S]*?\$\$;/g);
  // coalesce(..., false): for a non-candidate my_candidate_id() is null, and plpgsql skips an IF whose test is null.
  assert.match(fn, /if not coalesce\(\s+v_candidate = public\.my_candidate_id\(\)\s+or \(public\.is_staff\(\) and public\.staff_can_read_candidate\(v_candidate\)\),\s+false\s+\) then/);
  assert.match(fn, /raise exception 'forbidden'/);
  // The only employer path is employer_can_read_document, and it is logged.
  assert.match(fn, /v_employer := coalesce\(public\.employer_can_read_document\(p_document_id\), false\);\s+if not v_employer then\s+raise exception 'forbidden'/);
  assert.match(fn, /'Belge işveren tarafından görüntülendi'/);
});

test('employer document rule: selected match on own request, approved file, candidate not archived', () => {
  const fn = last(/create or replace function public\.employer_can_read_document[\s\S]*?\$\$;/g);
  assert.match(fn, /public\.my_employer_id\(\) is not null/);
  assert.match(fn, /r\.employer_id = public\.my_employer_id\(\)/);
  assert.match(fn, /m\.presented_at is not null/);
  assert.match(fn, /m\.employer_decision = 'selected'/);
  assert.match(fn, /d\.status = 'approved'/);
  assert.match(fn, /c\.archived_at is null/);
  const list = last(/create or replace function public\.employer_candidate_documents[\s\S]*?\$\$;/g);
  assert.match(list, /public\.employer_can_read_document\(d\.id\)/);
  assert.equal(/notes|review_note/.test(list), false, list);
  for (const f of ['employer_can_read_document(uuid)', 'employer_can_read_candidate_file(text)', 'employer_candidate_documents(uuid)']) {
    assert.ok(sql.includes(`revoke all on function public.${f} from public, anon;`), f);
  }
});

test('document rows: candidates write only their own; staff policies are scoped', () => {
  assert.match(last(/create policy cand_docs_insert[\s\S]*?;\n/g), /candidate_id = public\.my_candidate_id\(\)/);
  assert.match(last(/create policy cand_docs_update[\s\S]*?;\n/g), /using \(candidate_id = public\.my_candidate_id\(\)/);
  for (const policy of sql.match(/create policy \w+ on public\.candidate_documents[\s\S]*?;\n/g) || []) {
    assert.equal(/employer/i.test(policy), false, policy);
  }
});

test('employer candidate list: own presented matches only, no passport, phone, e-mail or files', () => {
  const fn = last(/create (or replace )?function public\.employer_browse_candidates\(\)[\s\S]*?\$\$;/g);
  assert.match(fn, /r\.employer_id = public\.my_employer_id\(\)/);
  assert.match(fn, /m\.presented_at is not null/);
  const columns = fn.slice(0, fn.indexOf(')\n'));
  for (const secret of ['passport', 'phone', 'email', 'file_url', 'documents', 'birth', 'address']) {
    assert.equal(columns.includes(secret), false, secret);
  }
  assert.match(sql, /revoke all on function public\.employer_browse_candidates\(\) from public, anon;/);
});
