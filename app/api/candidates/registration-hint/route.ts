import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { duplicateFlags, duplicateLookup, registrationHint } from '@/lib/duplicateCandidate';
import { validUrl } from '@/lib/supabase';

export const runtime = 'nodejs';

const WINDOW_SECONDS = 10 * 60;
const MAX_PER_IP = 5;
const MAX_PER_IDENTITY = 3;

const noStore = { 'Cache-Control': 'no-store' };

function unavailable() {
  return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: noStore });
}

function invalid() {
  return NextResponse.json({ error: 'invalid' }, { status: 400, headers: noStore });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || 'unknown';
}

function hashed(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/** Shared DB counter. The key is hashed so the table stores no e-mail, passport, phone, or IP. */
async function attemptAllowed(admin: SupabaseClient, key: string, max: number): Promise<boolean | null> {
  const { data, error } = await admin.rpc('login_attempt_allowed', {
    p_key: hashed(key),
    p_max: max,
    p_window_seconds: WINDOW_SECONDS,
  });
  if (error) return null;
  return data !== false;
}

/**
 * Anonymous duplicate hint for candidate signup, before the OTP is sent.
 * The body is only `{ exists: boolean }`. It never says which field matched
 * and never returns a row. A rate limit uses that same body with exists false.
 * Both counters and the lookup always run, so a limit and a miss take the same path.
 */
export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declaredLength) && declaredLength > 4_000) return invalid();

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!validUrl || !serviceKey) return unavailable();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalid();
  }

  const raw = body && typeof body === 'object' ? body as { email?: unknown; passport?: unknown; phone?: unknown } : {};
  const lookup = duplicateLookup(raw);
  const admin = createClient(validUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const ip = clientIp(request);
  const identity = `${lookup.email ?? ''}|${lookup.passport ?? ''}|${lookup.phone ?? ''}`;
  const [ipAllowed, idAllowed] = await Promise.all([
    attemptAllowed(admin, `registration-hint:ip:${ip}`, MAX_PER_IP),
    attemptAllowed(admin, `registration-hint:id:${identity}`, MAX_PER_IDENTITY),
  ]);
  const limited = ipAllowed !== true || idAllowed !== true;

  const { data, error } = await admin.rpc('candidate_duplicate_flags', {
    p_email: lookup.email,
    p_passport: lookup.passport,
    p_phone: lookup.phone,
  });
  if (error) {
    console.error('registration hint failed', error.code || 'rpc');
    if (limited) return NextResponse.json(registrationHint(null, true), { headers: noStore });
    return unavailable();
  }

  let payload: unknown = data;
  if (typeof data === 'string') {
    try {
      payload = JSON.parse(data);
    } catch {
      if (limited) return NextResponse.json(registrationHint(null, true), { headers: noStore });
      return unavailable();
    }
  }
  const flags = duplicateFlags(payload);
  if (!flags) {
    if (limited) return NextResponse.json(registrationHint(null, true), { headers: noStore });
    return unavailable();
  }
  return NextResponse.json(registrationHint(flags, limited), { headers: noStore });
}
