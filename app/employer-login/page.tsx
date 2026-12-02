'use client';

import Link from 'next/link';
import OAuthButtons from '@/components/auth/OAuthButtons';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { signOut } from '@/lib/auth';
import { AccountExistsNotice } from '@/components/auth/AccountExistsNotice';
import EmailVerifyNotice from '@/components/auth/EmailVerifyNotice';
import ForgotPasswordPanel, { ForgotPasswordLink } from '@/components/auth/ForgotPasswordPanel';
import {
  beginPasswordSignup,
  emailGateListenerPaused,
  gateSession,
  isEmailNotConfirmedMessage,
  pauseEmailGateListener,
  rememberVerifyEmail,
  storedVerifyEmail,
} from '@/lib/emailVerification';
import { Building2, ShieldCheck } from 'lucide-react';
import { Language, translations } from '@/lib/dictionary';
import { HeaderActions, PageHeader } from '@/components/site/PageHeader';
import { homeCopy } from '@/lib/home-copy';
import { readStoredLanguage, syncDocumentLanguage, writeStoredLanguage } from '@/lib/site-language';
import { AuthFooter } from '@/components/site/AuthFooter';
import { EuropeanCountryOptions } from '@/components/site/EuropeanCountryOptions';
import { phoneForStorage, phoneWithCountryDial } from '@/lib/europeanCountries';
import KvkkConsent from '@/components/site/KvkkConsent';
import EmployerConsentCard from '@/components/auth/EmployerConsentCard';
import { needsEmployerConsent } from '@/lib/employerInvite';
import { kvkkMetadata } from '@/lib/kvkk';
import { releaseCopy } from '@/lib/release-copy';

export default function EmployerLoginPage() {
  const [currentLang, setCurrentLang] = useState<Language>('tr');

  const t = translations[currentLang] || translations.tr;
  const ui = homeCopy[currentLang];
  const isRtl = currentLang === 'ar';

  useEffect(() => {
    const apply = () => {
      const next = readStoredLanguage();
      setCurrentLang(next);
      syncDocumentLanguage(next);
    };
    apply();
    window.addEventListener('storage', apply);
    return () => window.removeEventListener('storage', apply);
  }, []);

  const changeLanguage = (lang: Language) => {
    setCurrentLang(lang);
    writeStoredLanguage(lang);
  };

  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'verify' | 'forgot' | 'consent' | 'exists'>('signin');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regCompanyName, setRegCompanyName] = useState('');
  const [regContactPerson, setRegContactPerson] = useState('');
  const [regCountry, setRegCountry] = useState('North Macedonia');
  const [regPhone, setRegPhone] = useState(() => phoneWithCountryDial('', 'North Macedonia'));
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [kvkkAccepted, setKvkkAccepted] = useState(false);


  const loadEmployerProfile = async (employerId: string, fallbackEmail: string) => {
    const { data: emp } = await supabase.from('employers').select('*').eq('id', employerId).maybeSingle();
    const formattedEmp = {
      id: employerId,
      companyName: emp?.company_name || '',
      contactPerson: emp?.contact_person || '',
      email: emp?.email || fallbackEmail,
      phone: emp?.phone || '',
      country: emp?.country || '',
      companyLogo: emp?.logo || ''
    };
    if (typeof window !== 'undefined') {
      // Sadece görüntü önbelleği; yetki kontrolü Supabase Auth oturumu ile yapılır
      localStorage.setItem('panova_employer_profile', JSON.stringify(formattedEmp));
    }
  };

  const openEmployer = async (email: string) => {
    const storedKvkk = sessionStorage.getItem('panova_kvkk');
    if (storedKvkk) {
      try { await supabase.auth.updateUser({ data: JSON.parse(storedKvkk) }); } catch { /* link reports missing consent */ }
    }
    const linked = await supabase.rpc('link_my_employer');
    if (linked.error?.message?.includes('kvkk_required')) {
      alert(releaseCopy[currentLang].kvkkRequired);
      return false;
    }
    // Tekil index (aynı firma adı / e-posta) yeni işveren satırını reddetti.
    if (linked.error?.message?.includes('Employer already registered')) {
      await signOut();
      alert(releaseCopy[currentLang].employerCompanyTaken);
      return null;
    }
    const employerId = (linked.data as string | null) ?? null;
    if (!employerId) return false;
    const consent = await supabase.from('employers').select('invited_at, kvkk_accepted_at').eq('id', employerId).maybeSingle();
    if (!consent.error && needsEmployerConsent(consent.data)) {
      setAuthMode('consent');
      return false;
    }
    await loadEmployerProfile(employerId, email);
    window.location.href = '/employer';
    return true;
  };

  const showVerify = (email: string) => {
    setVerifyEmail(email);
    setAuthMode('verify');
  };

  // Google dönüşü veya doğrulanmış oturum: işverene bağla. Şifre kaydı önce e-posta kanıtı ister.
  useEffect(() => {
    const pending = storedVerifyEmail();
    if (pending && new URLSearchParams(window.location.search).get('verify') === '1') showVerify(pending);
    let alive = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== 'INITIAL_SESSION' && event !== 'SIGNED_IN') return;
      setTimeout(async () => {
        if (!alive || emailGateListenerPaused() || !session) return;
        const gate = await gateSession();
        if (!alive) return;
        if (gate.status === 'verify') {
          showVerify(gate.email);
          return;
        }
        if (gate.status === 'ready') await openEmployer(session.user.email || '');
      }, 0);
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    const resume = pauseEmailGateListener();
    const email = loginEmail.trim().toLowerCase();
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: loginPassword });
      if (error || !data.user) {
        if (isEmailNotConfirmedMessage(error?.message)) {
          rememberVerifyEmail(email, 'signup');
          showVerify(email);
          return;
        }
        alert(t.invalidCompanyCredentials);
        return;
      }
      const gate = await gateSession();
      if (gate.status === 'verify') {
        showVerify(gate.email || email);
        return;
      }
      const opened = await openEmployer(email);
      if (opened === false) {
        await signOut();
        alert(t.employerRecordMissing);
      }
    } finally {
      resume();
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regCompanyName || !regEmail || !regPassword) return;
    if (regPassword.length < 8) {
      alert(releaseCopy[currentLang].passwordMin);
      return;
    }
    if (!kvkkAccepted) {
      alert(releaseCopy[currentLang].kvkkRequired);
      return;
    }
    const email = regEmail.trim().toLowerCase();
    // Ön kontrol; fonksiyon yoksa veya hata verirse kayda devam (son kontrol veritabanındaki tekil index).
    const conflict = await supabase.rpc('employer_signup_conflict', { p_email: email, p_company: regCompanyName });
    if (!conflict.error && conflict.data === 'email') {
      alert(releaseCopy[currentLang].employerEmailTaken);
      setLoginEmail(email);
      setAuthMode('signin');
      return;
    }
    if (!conflict.error && conflict.data === 'company') {
      alert(releaseCopy[currentLang].employerCompanyTaken);
      return;
    }
    const consent = kvkkMetadata();
    sessionStorage.setItem('panova_kvkk', JSON.stringify(consent));
    const resume = pauseEmailGateListener();
    try {
      const result = await beginPasswordSignup({
        email,
        password: regPassword,
        redirectPath: '/employer-login',
        metadata: {
          role: 'employer',
          full_name: regContactPerson || regCompanyName,
          company_name: regCompanyName,
          contact_person: regContactPerson,
          phone: phoneForStorage(regPhone, regCountry),
          country: regCountry,
          ...consent,
        },
        locale: currentLang,
      });
      if (result.status === 'exists') {
        setLoginEmail(email);
        setAuthMode('exists');
        return;
      }
      if (result.status === 'error') {
        alert((t.signupError || '{message}').replace('{message}', result.message));
        return;
      }
      showVerify(result.email);
    } finally {
      resume();
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans ${isRtl ? 'rtl' : 'ltr'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <PageHeader
        variant="bar"
        className="max-w-7xl mx-auto md:p-6"
        start={
          <Link href="/" title={homeCopy[currentLang].kvkk.home} className="inline-flex items-center gap-3">
            <img src="/logo.png" alt="PANOVA" width={1051} height={725} className="h-10 w-auto object-contain shrink-0" />
            <div className="text-lg font-black text-slate-900 tracking-tight">PANOVA PORTAL</div>
          </Link>
        }
        actions={<HeaderActions lang={currentLang} onLanguageChange={changeLanguage} homeLabel={t.returnHome} />}
      />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-2xl p-8 border border-slate-200 w-full">
          {(authMode === 'signin' || authMode === 'signup') && <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
            <button
              type="button"
              onClick={() => setAuthMode('signin')}
              className={`flex-1 py-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                authMode === 'signin' ? 'bg-white text-slate-900 shadow-md' : 'text-muted-foreground hover:text-slate-800'
              }`}
            >
              {t.signInMenu || t.signInBtn}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`flex-1 py-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                authMode === 'signup' ? 'bg-emerald-700 text-white shadow-md' : 'text-muted-foreground hover:text-slate-800'
              }`}
            >
              {t.signUpMenu || t.signUpBtn}
            </button>
          </div>}

          {(authMode === 'signin' || authMode === 'signup') && <div className="text-center mb-6">
            <div className="inline-block p-3 bg-blue-50 text-blue-700 rounded-2xl mb-2 text-xl font-bold shadow-sm">
              🏢
            </div>
            <h1 className="text-xl font-black text-slate-900">
              {authMode === 'signup' ? (t.employerRegTitle || t.signUpPortalTitle) : (t.loginPortalTitle || t.empPortalTitle)}
            </h1>
            <p className="text-muted-foreground text-xs mt-1">{authMode === 'signup' ? (t.employerRegSub || t.signUpPortalSub) : (t.loginPortalSub || t.empPortalSub)}</p>
          </div>}

          {authMode === 'consent' ? (
            <EmployerConsentCard
              lang={currentLang}
              onAccepted={async () => {
                const { data } = await supabase.auth.getUser();
                const opened = await openEmployer(data.user?.email || loginEmail);
                if (!opened && authMode === 'consent') return;
              }}
            />
          ) : authMode === 'verify' ? (
            <div className="space-y-4">
              <EmailVerifyNotice
                email={verifyEmail}
                lang={currentLang}
                redirectPath="/employer-login"
                onVerified={async () => {
                  const opened = await openEmployer(verifyEmail);
                  if (opened === false) alert(t.employerVerifiedUnlinked);
                }}
                onSignIn={() => { setLoginEmail(verifyEmail); setAuthMode('signin'); }}
                onResetPassword={() => { setLoginEmail(verifyEmail); setAuthMode('forgot'); }}
              />
              <button type="button" onClick={() => setAuthMode('signin')} className="w-full text-xs font-bold text-muted-foreground cursor-pointer">
                {t.verifyEmailBack}
              </button>
            </div>
          ) : authMode === 'exists' ? (
            <AccountExistsNotice
              message={t.accountExists || ''}
              signInLabel={t.signInMenu || ''}
              resetLabel={t.forgotPassword || ''}
              onSignIn={() => setAuthMode('signin')}
              onReset={() => setAuthMode('forgot')}
            />
          ) : authMode === 'forgot' ? (
            <ForgotPasswordPanel
              lang={currentLang}
              initialEmail={loginEmail}
              audience="employer"
              onBack={() => setAuthMode('signin')}
            />
          ) : authMode === 'signin' ? (
            <><form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">{t.companyEmailLabel} *</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50 text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">{t.passwordLabel} *</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-3 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50 text-slate-900 font-medium"
                />
              </div>

              <ForgotPasswordLink label={t.forgotPassword || ''} rememberLabel={t.rememberMe} onClick={() => setAuthMode('forgot')} />

              <button
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl transition text-xs shadow-lg cursor-pointer mt-2"
              >
                {t.signInBtn}
              </button>
            </form>
              <div className="mt-4"><OAuthButtons redirectPath="/employer-login" orLabel={ui.oauthOr} googleLabel={ui.oauthGoogle} /></div></>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4" autoComplete="off">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">{t.companyNameLabel} *</label>
                  <input type="text" required value={regCompanyName} onChange={(e) => setRegCompanyName(e.target.value)} className="w-full px-3 py-2.5 border rounded-xl text-xs bg-slate-50 text-slate-900 font-medium" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">{t.contactPersonLabel} *</label>
                  <input type="text" required value={regContactPerson} onChange={(e) => setRegContactPerson(e.target.value)} className="w-full px-3 py-2.5 border rounded-xl text-xs bg-slate-50 text-slate-900 font-medium" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">{t.phoneLabel}</label>
                  <input
                    type="tel"
                    dir="ltr"
                    inputMode="tel"
                    autoComplete="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    onBlur={() => setRegPhone((current) => phoneWithCountryDial(current, regCountry))}
                    className="w-full px-3 py-2.5 border rounded-xl text-xs bg-slate-50 text-slate-900 font-medium text-left"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">{t.countryLabel}</label>
                  <select
                    value={regCountry}
                    onChange={(e) => {
                      const next = e.target.value;
                      setRegCountry(next);
                      setRegPhone((current) => phoneWithCountryDial(current, next));
                    }}
                    className="w-full px-3 py-2.5 border rounded-xl text-xs bg-slate-50 text-slate-900 font-medium cursor-pointer"
                  >
                    <EuropeanCountryOptions lang={currentLang} currentValue={regCountry} />
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">{t.emailLabel} *</label>
                <input type="email" required placeholder={t.contactEmailPlaceholder} value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full px-3 py-2.5 border rounded-xl text-xs bg-slate-50 text-slate-900 font-medium" />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">{t.passwordLabel} *</label>
                <input type="password" required minLength={8} placeholder="••••••••" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="w-full px-3 py-2.5 border rounded-xl text-xs bg-slate-50 text-slate-900 font-medium" />
                <p className="text-[11px] text-muted-foreground mt-1">{releaseCopy[currentLang].passwordMin}</p>
              </div>

              <KvkkConsent id="employer-kvkk" checked={kvkkAccepted} onChange={(checked) => {
                setKvkkAccepted(checked);
                if (checked) sessionStorage.setItem('panova_kvkk', JSON.stringify(kvkkMetadata()));
                else sessionStorage.removeItem('panova_kvkk');
              }} copy={releaseCopy[currentLang]} />

              <button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl transition text-xs shadow-lg cursor-pointer mt-2">
                {t.signUpBtn}
              </button>
            </form>
          )}
        </div>
      </main>

      <AuthFooter tone="slate" lang={currentLang} />
    </div>
  );
}