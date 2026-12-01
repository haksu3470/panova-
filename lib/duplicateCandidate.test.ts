import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
import test from 'node:test';
import { translations, type Language } from './dictionary.ts';

await register(new URL('./test-resolve-hook.mjs', import.meta.url), import.meta.url);

const {
  authErrorMeansExistingAccount,
  confirmedSignupObfuscated,
  duplicateFlags,
  flagsFor,
  registrationBlock,
  registrationHint,
  registrationHintBody,
} = await import('./duplicateCandidate.ts');

const LOCALES: Language[] = ['tr', 'en', 'mk', 'sq', 'ar'];

test('an obfuscated confirmed signup is an existing account and is not sent to OTP', () => {
  assert.equal(confirmedSignupObfuscated({ identities: [] }), true);
  assert.equal(confirmedSignupObfuscated({ identities: [{ provider: 'email' }] }), false);
  assert.equal(confirmedSignupObfuscated({ identities: null }), false);
  assert.equal(confirmedSignupObfuscated(undefined), false);
  assert.equal(authErrorMeansExistingAccount({ message: 'User already registered', code: 'user_already_exists' }), true);
  assert.equal(authErrorMeansExistingAccount({ message: 'A user with this email address has already been registered' }), true);
  assert.equal(authErrorMeansExistingAccount({ code: 'email_exists' }), true);
  assert.equal(authErrorMeansExistingAccount({ message: 'Email rate limit exceeded' }), false);
  assert.equal(authErrorMeansExistingAccount(null), false);
});

test('duplicate flags are only the three booleans', () => {
  assert.deepEqual(duplicateFlags({ email: true, passport: false, phone: false }), {
    email: true,
    passport: false,
    phone: false,
  });
  assert.equal(duplicateFlags({ email: true, passport: false, phone: false, email_address: 'secret@example.com' }), null);
  assert.equal(duplicateFlags({ email: 'yes', passport: false, phone: false }), null);
  assert.equal(duplicateFlags({ email: true, passport: false }), null);
  assert.equal(duplicateFlags(null), null);
  assert.equal(duplicateFlags(['email']), null);
});

test('passport and phone duplicates use the same folding as sign-in', () => {
  const existing = {
    emails: ['Ada@Example.com'],
    passports: ['u 1234567'],
    phones: ['+905324615035'],
  };
  assert.deepEqual(flagsFor({
    email: ' ada@example.com ',
    passport: 'U1234567',
    phone: '0532 461 50 35',
  }, existing), { email: true, passport: true, phone: true });
  assert.deepEqual(flagsFor({
    email: 'ada@example.com',
    passport: 'U1234567',
    phone: '+90 532 461 50 35',
  }, existing), { email: true, passport: true, phone: true });
  assert.deepEqual(flagsFor({
    email: 'other@example.com',
    passport: 'X9999999',
    phone: '5324615035',
  }, existing), { email: false, passport: false, phone: true });
  assert.deepEqual(flagsFor({
    email: 'not-an-email',
    passport: '12',
    phone: 'nope',
  }, existing), { email: false, passport: false, phone: false });
});

test('an existing email is reported before a passport or phone collision', () => {
  assert.equal(registrationBlock({ email: true, passport: true, phone: true }), 'email');
  assert.equal(registrationBlock({ email: false, passport: true, phone: true }), 'passport');
  assert.equal(registrationBlock({ email: false, passport: false, phone: true }), 'phone');
  assert.equal(registrationBlock({ email: false, passport: false, phone: false }), null);
});

test('the account-exists copy is the same generic sentence in TR, EN, MK, SQ, and AR', () => {
  const generic: Record<Language, string> = {
    tr: 'Bu bilgilerle kayıtlı bir hesap olabilir. Giriş yapın veya şifremi unuttum.',
    en: 'An account may already be registered with these details. Sign in or use Forgot password.',
    sq: 'Me këto të dhëna mund të ketë një llogari të regjistruar. Hyni ose përdorni "Kam harruar fjalëkalimin".',
    ar: 'قد يكون هناك حساب مسجّل بهذه البيانات. سجّل الدخول أو استخدم نسيت كلمة المرور.',
    mk: 'Со овие податоци можеби веќе има регистрирана сметка. Најавете се или користете „Ја заборавив лозинката“.',
  };
  const namesAField = /e-posta|email|pasaport|passport|telefon|phone|البريد|جواز|е-пошта|пасош/i;
  for (const lang of LOCALES) {
    assert.equal(translations[lang].accountExists, generic[lang]);
    assert.equal(namesAField.test(translations[lang].accountExists || ''), false, lang);
    assert.equal(typeof translations[lang].passportExists, 'string');
    assert.equal(typeof translations[lang].phoneExists, 'string');
    assert.equal(typeof translations[lang].signInUnavailable, 'string');
    assert.equal(typeof translations[lang].duplicateCheckFailed, 'string');
    assert.ok((translations[lang].selectionExceedsHeadcount || '').length > 8, lang);
  }
});

test('the anonymous hint is only { exists } and a limit looks like a miss', () => {
  const hinted = registrationHint({ email: true, passport: false, phone: true }, false);
  assert.deepEqual(Object.keys(hinted), ['exists']);
  assert.equal(hinted.exists, true);
  assert.equal('email' in hinted, false);
  assert.equal('passport' in hinted, false);
  assert.equal('phone' in hinted, false);
  assert.deepEqual(registrationHint({ email: false, passport: false, phone: false }, false), { exists: false });
  assert.deepEqual(registrationHint({ email: true, passport: true, phone: true }, true), { exists: false });
  assert.deepEqual(registrationHint(null, false), { exists: false });
  assert.equal(registrationHintBody({ exists: true, email: 'secret@example.com' }), null);
  assert.equal(registrationHintBody({ exists: true, passport: true }), null);
  assert.equal(registrationHintBody({ exists: 'yes' }), null);
  assert.deepEqual(registrationHintBody({ exists: false }), { exists: false });
});

test('candidate registration asks for an anonymous hint before the OTP and does not probe the staff duplicate API', () => {
  const page = readFileSync(new URL('../app/candidate/page.tsx', import.meta.url), 'utf8');
  const signup = page.slice(page.indexOf('const handleCandidateSignup'), page.indexOf('const saveCandidateFix'));
  assert.equal(signup.includes('checkCandidateDuplicate'), false);
  assert.match(signup, /fetchRegistrationHint/);
  assert.ok(signup.indexOf('fetchRegistrationHint') < signup.indexOf('beginPasswordSignup'));
  assert.match(signup, /hint === true/);
  assert.match(signup, /beginPasswordSignup/);
  assert.match(signup, /status === 'exists'/);
  assert.equal(signup.includes("showDuplicate('email')"), false);
  assert.equal(signup.includes('showVerify(result.email)'), true);
  const beforeVerify = signup.slice(0, signup.indexOf('showVerify(result.email)'));
  assert.match(beforeVerify, /status === 'exists'/);
  assert.match(beforeVerify, /fetchRegistrationHint/);

  const existsUi = page.slice(page.indexOf("authMode === 'exists'"), page.indexOf("authMode === 'forgot'"));
  assert.match(existsUi, /accountExists/);
  assert.match(existsUi, /signInMenu/);
  assert.match(existsUi, /forgotPassword/);
  assert.equal(existsUi.includes('phoneExists'), false);
  assert.equal(existsUi.includes('passportExists'), false);
  // The post-OTP passport/phone correction form is unchanged.
  assert.match(page, /candidatePassportTaken/);
  assert.match(page, /candidatePhoneTaken/);

  const route = readFileSync(new URL('../app/api/candidates/check-duplicate/route.ts', import.meta.url), 'utf8');
  assert.match(route, /candidate_duplicate_flags/);
  assert.match(route, /is_staff/);
  assert.match(route, /Authorization/);
  assert.match(route, /status: 401/);
  assert.match(route, /email: flags\.email, passport: flags\.passport, phone: flags\.phone/);
  assert.equal(route.includes('.select('), false);
  assert.equal(route.includes('serviceKey'), true);
  assert.equal(route.includes('registration-hint'), false);

  const hintRoute = readFileSync(new URL('../app/api/candidates/registration-hint/route.ts', import.meta.url), 'utf8');
  assert.match(hintRoute, /candidate_duplicate_flags/);
  assert.match(hintRoute, /duplicateLookup/);
  assert.match(hintRoute, /login_attempt_allowed/);
  assert.match(hintRoute, /createHash\('sha256'\)/);
  assert.match(hintRoute, /MAX_PER_IP = 5/);
  assert.match(hintRoute, /MAX_PER_IDENTITY = 3/);
  assert.match(hintRoute, /WINDOW_SECONDS = 10 \* 60/);
  assert.match(hintRoute, /registrationHint\(/);
  assert.equal(hintRoute.includes('is_staff'), false);
  assert.equal(hintRoute.includes('status: 401'), false);
  assert.equal(/NextResponse\.json\(\s*\{[^}]*\b(email|passport|phone)\b/.test(hintRoute), false);
  assert.equal(hintRoute.includes('.select('), false);

  const sendMail = readFileSync(new URL('../app/api/send-email/route.ts', import.meta.url), 'utf8');
  assert.match(sendMail, /is_staff/);
  assert.match(sendMail, /Authorization/);
  assert.match(sendMail, /status: 401/);
  // Recipient is resolved under RLS from candidateId, not taken from the request body.
  assert.match(sendMail, /from\('job_candidates'\)/);
  assert.equal(sendMail.includes('body.email'), false);
  assert.match(sendMail, /status: 429/);

  const supabaseClient = readFileSync(new URL('../lib/supabase.ts', import.meta.url), 'utf8');
  assert.equal(supabaseClient.includes('eyJ'), false);
  assert.equal(supabaseClient.includes('vptcihlhkzfmwxpaituf'), false);

  const login = readFileSync(new URL('../app/api/auth/candidate-login/route.ts', import.meta.url), 'utf8');
  assert.match(login, /resolve_candidate_login_email/);
  // Attempts are counted in the DB (shared across instances) with a hashed key.
  assert.match(login, /login_attempt_allowed/);
  assert.match(login, /createHash\('sha256'\)/);
  assert.match(login, /candidate login lookup failed/);
  assert.match(login, /status: 503/);

  const notice = readFileSync(new URL('../components/auth/EmailVerifyNotice.tsx', import.meta.url), 'utf8');
  assert.match(notice, /result\.code === 'exists'/);
  assert.match(notice, /accountExists/);
  assert.equal(notice.includes('text-slate-400'), false);
});
