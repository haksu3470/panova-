'use client';

import { useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, CheckCircle2, MapPin, Send, KeyRound, Hammer, Wrench, Users, Mountain } from 'lucide-react';
import { SiteFooter } from '@/components/home/HomeSections';
import { useHomeMotion } from '@/components/home/HomeMotion';
import { LanguageSwitcher } from '@/components/site/LanguageSwitcher';
import { GroupBrand, GroupStrip } from '@/components/site/GroupSwitcher';
import KvkkConsent from '@/components/site/KvkkConsent';
import { Photo, SectionTitle } from '@/components/tarim/TarimView';
import { company } from '@/lib/company';
import { INSAAT_PHOTOS, insaatCopy } from '@/lib/insaat-copy';
import { releaseCopy } from '@/lib/release-copy';
import { useSiteLanguage } from '@/lib/site-language';

const SERVICE_ICONS = [KeyRound, Hammer, Wrench, Users];
const CARD_HOVER = 'transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0';
const revealDelay = (index: number) => ({ '--reveal-delay': `${index * 90}ms` }) as CSSProperties;

function ProjectText({ p }: { p: { tag: string; title: string; text: string; points: string[] } }) {
  return (
    <div>
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand">
        <MapPin aria-hidden className="h-3.5 w-3.5" /> {p.tag}
      </span>
      <h3 className="mt-2 text-xl font-black tracking-tight sm:text-3xl">{p.title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{p.text}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {p.points.map((pt) => (
          <li key={pt} className="flex items-start gap-2 text-sm font-semibold text-slate-700">
            <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {pt}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function InsaatView() {
  const { currentLang, changeLanguage } = useSiteLanguage();
  const c = insaatCopy[currentLang] ?? insaatCopy.en;
  // Sayfa TR/EN/MK; SQ ve AR İngilizce açılır (Tarım sayfasıyla aynı kural).
  const pageLang = currentLang === 'tr' || currentLang === 'mk' ? currentLang : 'en';
  const k = c.contact;
  const cap = c.captions;
  const rootRef = useRef<HTMLDivElement>(null);
  useHomeMotion(rootRef, [currentLang]);

  const [form, setForm] = useState({ type: '', place: '', timing: '', fullName: '', email: '', phone: '', notes: '' });
  const [kvkk, setKvkk] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kvkk) {
      setState('error');
      return;
    }
    setState('sending');
    const notes = [
      `${k.type}: ${form.type}`,
      `${k.place}: ${form.place}`,
      `${k.timing}: ${form.timing}`,
      form.notes ? `${k.notes}: ${form.notes}` : '',
    ].filter(Boolean).join('\n');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyKey: 'construction',
          companyName: 'Panova İnşaat',
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          notes,
          locale: currentLang,
          kvkkAccepted: true,
        }),
      });
      setState(res.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  };

  const input = 'w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 bg-white font-medium text-base sm:text-sm focus:ring-2 focus:ring-[#2e7d32] outline-none';
  const label = 'block text-xs font-bold text-slate-700 uppercase mb-1';

  return (
    <div ref={rootRef} dir="ltr" className="min-h-screen overflow-x-clip bg-slate-50 font-sans text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <GroupStrip active="construction" lang={pageLang} />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:h-20 sm:px-6 lg:px-8">
          <GroupBrand active="construction" lang={pageLang} />
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher currentLang={currentLang} onChange={changeLanguage} />
            <a href="#teklif" className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 sm:inline-flex">
              <Send aria-hidden className="h-3.5 w-3.5" /> {c.hero.cta}
            </a>
          </div>
        </div>
      </header>

      {/* Kapak: Somali (zor koşullar) ana vurgu */}
      <section className="relative overflow-hidden bg-slate-900 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-4 py-12 text-white sm:px-6 sm:py-20 lg:px-8">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(46,125,50,0.4),transparent_60%)]" />
        <div className="relative z-10 mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div className="text-center lg:text-start">
            <span className="mb-4 inline-block rounded-full border border-emerald-800 bg-emerald-950 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-300">
              {c.hero.eyebrow}
            </span>
            <h1 className="mb-4 text-3xl font-black leading-tight tracking-tight text-balance sm:mb-6 sm:text-5xl">{c.hero.title}</h1>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-on-dark-muted sm:text-lg lg:mx-0">{c.hero.lead}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <a href="#teklif" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-solid px-6 py-3.5 text-sm font-bold text-on-dark hover:bg-brand">
                <Send aria-hidden className="h-4 w-4" /> {c.hero.cta}
              </a>
              <a href="#projeler" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-900 hover:bg-slate-100">
                {c.hero.ctaSecondary} <ArrowRight aria-hidden className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
              <img src="/insaat/somali-hastane-deniz.jpg" alt={cap['somali-hastane-deniz']} className="aspect-[4/3] w-full object-cover" />
            </div>
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
              <MapPin aria-hidden className="h-3.5 w-3.5 text-emerald-300" /> {c.projects.somali.tag.split(' · ')[0]}
            </span>
          </div>
        </div>
        <nav aria-label={c.nav.projects} className="relative z-10 mx-auto mt-12 max-w-7xl">
          <ul className="flex flex-nowrap gap-x-5 overflow-x-auto whitespace-nowrap pb-2 text-xs font-semibold text-on-dark-muted sm:justify-center sm:text-sm">
            <li><a href="#projeler" className="hover:text-white">{c.nav.projects}</a></li>
            <li><a href="#hizmetler" className="hover:text-white">{c.nav.services}</a></li>
            <li><a href="#teklif" className="hover:text-white">{c.nav.contact}</a></li>
          </ul>
        </nav>
      </section>

      {/* Proje yerleri bandı */}
      <section className="border-b border-slate-200 bg-white">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-8 sm:gap-6 sm:px-6 lg:grid-cols-4 lg:px-8">
          {c.hero.facts.map((f) => (
            <li key={f.value} className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
              <div className="truncate text-lg font-black text-brand sm:text-2xl">{f.value}</div>
              <div className="text-xs font-semibold text-slate-700 sm:text-sm">{f.label}</div>
            </li>
          ))}
        </ul>
      </section>

      {/* Zor koşullar vurgusu */}
      <section className="bg-brand bg-gradient-to-br from-brand to-emerald-800 px-4 py-16 text-on-dark sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-200">
              <Mountain aria-hidden className="h-4 w-4" /> {c.harsh.eyebrow}
            </span>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">{c.harsh.title}</h2>
            <p className="mt-4 text-sm leading-relaxed text-emerald-50 sm:text-base">{c.harsh.text}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {(['somali-saha-kosullari', 'somali-kalip-deniz', 'somali-vinc', 'somali-hastane-bina'] as const).map((name, i) => (
              <div key={name} style={revealDelay(i)} className="home-reveal">
                <Photo dir="insaat" name={name} caption={cap[name]} className="aspect-[4/3] ring-1 ring-white/20" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projeler */}
      <section id="projeler" className="scroll-mt-28 bg-slate-50 px-4 py-16 sm:scroll-mt-32 sm:px-6 sm:py-24 lg:px-8">
        <SectionTitle eyebrow={c.projects.eyebrow} title={c.projects.title} desc={c.projects.lead} />
        <div className="mx-auto max-w-7xl space-y-16 sm:space-y-24">
          {/* Somali */}
          <article className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <ProjectText p={c.projects.somali} />
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {([['somali-hastane-deniz', c.projects.somali.before], ['somali-hastane-bugun', c.projects.somali.after]] as const).map(([name, tag]) => (
                <div key={name} className="relative">
                  <Photo dir="insaat" name={name} caption={cap[name]} className="aspect-[4/3]" />
                  <span className="absolute left-2 top-2 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">{tag}</span>
                </div>
              ))}
            </div>
          </article>
          <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-4">
            {INSAAT_PHOTOS.somaliGallery.map((name, i) => (
              <Photo key={name} dir="insaat" name={name} caption={cap[name]} className={i === 0 ? 'col-span-2 row-span-2' : ''} />
            ))}
          </div>

          {/* Florya: önce / sonra */}
          <article className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="lg:order-2">
              <ProjectText p={c.projects.florya} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {([['florya-once', c.projects.florya.before], ['florya-sonra', c.projects.florya.after]] as const).map(([name, tag]) => (
                <div key={name} className="relative">
                  <Photo dir="insaat" name={name} caption={cap[name]} className="aspect-[4/3]" />
                  <span className="absolute left-2 top-2 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">{tag}</span>
                </div>
              ))}
            </div>
          </article>
          <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-4">
            {INSAAT_PHOTOS.florya.map((name, i) => (
              <Photo key={name} dir="insaat" name={name} caption={cap[name]} className={i === 0 ? 'col-span-2 row-span-2' : ''} />
            ))}
          </div>

          {/* Sivas çiftlik */}
          <article className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="lg:order-2">
              <ProjectText p={c.projects.sivas} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {([['sivas-saha', c.projects.sivas.before], ['sivas-sonra', c.projects.sivas.after]] as const).map(([name, tag]) => (
                <div key={name} className="relative">
                  <Photo dir="insaat" name={name} caption={cap[name]} className="aspect-[4/3]" />
                  <span className="absolute left-2 top-2 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">{tag}</span>
                </div>
              ))}
            </div>
          </article>
          <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-4">
            {INSAAT_PHOTOS.sivas.map((name) => (
              <Photo key={name} dir="insaat" name={name} caption={cap[name]} />
            ))}
          </div>

          {/* Akhisar */}
          <article className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <ProjectText p={c.projects.akhisar} />
            <Photo dir="insaat" name="akhisar-ev" caption={cap['akhisar-ev']} className="aspect-[4/3]" />
          </article>
          <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-4">
            {INSAAT_PHOTOS.akhisar.filter((n) => n !== 'akhisar-ev').map((name) => (
              <Photo key={name} dir="insaat" name={name} caption={cap[name]} />
            ))}
          </div>
        </div>
      </section>

      {/* Hizmetler */}
      <section id="hizmetler" className="scroll-mt-28 bg-white px-4 py-16 sm:scroll-mt-32 sm:px-6 sm:py-24 lg:px-8">
        <SectionTitle eyebrow={c.services.eyebrow} title={c.services.title} desc={c.services.lead} />
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {c.services.items.map((s, i) => {
            const Icon = SERVICE_ICONS[i];
            return (
              <div key={s.title} style={revealDelay(i)} className={`home-reveal rounded-2xl border border-slate-200 bg-white p-6 hover:border-emerald-200 ${CARD_HOVER}`}>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50"><Icon aria-hidden className="h-6 w-6 text-brand" /></div>
                <h3 className="text-lg font-extrabold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Teklif formu */}
      <section id="teklif" className="scroll-mt-28 bg-slate-50 px-4 py-16 sm:scroll-mt-32 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-brand">{k.eyebrow}</span>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">{k.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{k.lead}</p>
            <div className="mt-6 space-y-1.5 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
              <p className="font-extrabold text-slate-900">{k.direct}</p>
              <p>{company.shortName}</p>
              <p><a className="break-all font-semibold text-brand" href={`mailto:${company.email}`}>{company.email}</a></p>
              {company.phones.map((p) => (
                <p key={p.tel}><a className="whitespace-nowrap font-semibold text-brand" href={`tel:${p.tel}`}>{p.display}</a></p>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7">
            {state === 'done' ? (
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <CheckCircle2 aria-hidden className="mx-auto mb-3 h-12 w-12 text-brand" />
                <p className="text-lg font-extrabold text-emerald-900">{k.successTitle}</p>
                <p className="text-sm text-emerald-800">{k.successText}</p>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:grid-cols-2 sm:p-8">
                <div className="sm:col-span-2">
                  <label htmlFor="i-type" className={label}>{k.type}</label>
                  <input id="i-type" required value={form.type} onChange={set('type')} placeholder={k.typePh} className={input} />
                </div>
                <div>
                  <label htmlFor="i-place" className={label}>{k.place}</label>
                  <input id="i-place" value={form.place} onChange={set('place')} placeholder={k.placePh} className={input} />
                </div>
                <div>
                  <label htmlFor="i-timing" className={label}>{k.timing}</label>
                  <input id="i-timing" value={form.timing} onChange={set('timing')} placeholder={k.timingPh} className={input} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="i-name" className={label}>{k.name}</label>
                  <input id="i-name" required value={form.fullName} onChange={set('fullName')} className={input} />
                </div>
                <div>
                  <label htmlFor="i-email" className={label}>{k.email}</label>
                  <input id="i-email" type="email" required value={form.email} onChange={set('email')} className={input} />
                </div>
                <div>
                  <label htmlFor="i-phone" className={label}>{k.phone}</label>
                  <input id="i-phone" type="tel" required value={form.phone} onChange={set('phone')} className={input} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="i-notes" className={label}>{k.notes}</label>
                  <textarea id="i-notes" rows={3} value={form.notes} onChange={set('notes')} className={input} />
                </div>
                <div className="sm:col-span-2">
                  <KvkkConsent id="insaat-kvkk" checked={kvkk} onChange={setKvkk} copy={releaseCopy[pageLang]} />
                </div>
                {state === 'error' && (
                  <p role="alert" className="text-sm font-semibold text-red-700 sm:col-span-2">
                    {kvkk ? k.error : releaseCopy[currentLang].kvkkRequired}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={state === 'sending'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-solid py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-brand disabled:bg-disabled disabled:text-on-dark sm:col-span-2"
                >
                  <Send aria-hidden className="h-4 w-4" /> {state === 'sending' ? k.submitting : k.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <SiteFooter lang={currentLang} />
    </div>
  );
}
