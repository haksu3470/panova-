'use client';

import { useRef, type CSSProperties } from 'react';
import { ArrowRight, Apple, ArrowLeftRight, Handshake, Tractor, Mail, Phone, MapPin, Factory, ShieldCheck, Languages } from 'lucide-react';
import { SiteFooter } from '@/components/home/HomeSections';
import { useHomeMotion } from '@/components/home/HomeMotion';
import { LanguageSwitcher } from '@/components/site/LanguageSwitcher';
import { GroupBrand, GroupStrip } from '@/components/site/GroupSwitcher';
import { Photo, SectionTitle } from '@/components/tarim/TarimView';
import { company } from '@/lib/company';
import { tarimCopy } from '@/lib/tarim-copy';
import { tradeCopy } from '@/lib/trade-copy';
import { useSiteLanguage } from '@/lib/site-language';

const SERVICE_ICONS = [Apple, ArrowLeftRight, Handshake, Tractor];
const WHY_ICONS = [MapPin, Factory, ShieldCheck, Languages];
const CARD_HOVER = 'transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0';
const revealDelay = (index: number) => ({ '--reveal-delay': `${index * 90}ms` }) as CSSProperties;
// Karar (5.12): Trade iletişimi yalnız e-posta + Kuzey Makedonya hattı, form yok.
const TRADE_PHONE = company.phones[0];
// Karar Tablosu #265 (18.12): Trade görselleri depodaki kendi Tarım fotoğraflarımız; alt metinler tarim-copy'den.
const PRODUCE_STRIP = ['kavun-kasa', 'kapya-biber-hasat', 'kapya-biber-tarlasi'];

export default function TradeView() {
  const { currentLang, changeLanguage } = useSiteLanguage();
  const c = tradeCopy[currentLang] ?? tradeCopy.en;
  // Sayfa TR/EN/MK; SQ ve AR İngilizce açılır (Tarım ve İnşaat sayfalarıyla aynı kural).
  const pageLang = currentLang === 'tr' || currentLang === 'mk' ? currentLang : 'en';
  const cap = tarimCopy[pageLang].produce.captions;
  const rootRef = useRef<HTMLDivElement>(null);
  useHomeMotion(rootRef, [currentLang]);

  return (
    <div ref={rootRef} dir="ltr" className="min-h-screen overflow-x-clip bg-slate-50 font-sans text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <GroupStrip active="trade" lang={pageLang} />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:h-20 sm:px-6 lg:px-8">
          <GroupBrand active="trade" lang={pageLang} />
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher currentLang={currentLang} onChange={changeLanguage} />
            <a href="#iletisim" className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 sm:inline-flex">
              <Mail aria-hidden className="h-3.5 w-3.5" /> {c.hero.cta}
            </a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-slate-900 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-4 py-14 text-white sm:px-6 sm:py-24 lg:px-8">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(46,125,50,0.4),transparent_60%)]" />
        <div className="relative z-10 mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
        <div className="text-center lg:text-start">
          <span className="mb-4 inline-block rounded-full border border-emerald-800 bg-emerald-950 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-300">
            {c.hero.eyebrow}
          </span>
          <h1 className="mb-4 text-3xl font-black leading-tight tracking-tight text-balance sm:mb-6 sm:text-5xl">{c.hero.title}</h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-on-dark-muted sm:text-lg lg:mx-0">{c.hero.lead}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <a href="#iletisim" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-solid px-6 py-3.5 text-sm font-bold text-on-dark hover:bg-brand">
              <Mail aria-hidden className="h-4 w-4" /> {c.hero.cta}
            </a>
            <a href="#hizmetler" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-900 hover:bg-slate-100">
              {c.hero.ctaSecondary} <ArrowRight aria-hidden className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
          <img src="/tarim/kavun-hasat-yigini.jpg" alt={cap['kavun-hasat-yigini']} className="aspect-[4/3] w-full object-cover" />
        </div>
        </div>
        <nav aria-label={c.nav.services} className="relative z-10 mx-auto mt-12 max-w-7xl">
          <ul className="flex flex-nowrap gap-x-5 overflow-x-auto whitespace-nowrap pb-2 text-xs font-semibold text-on-dark-muted sm:justify-center sm:text-sm">
            <li><a href="#hizmetler" className="hover:text-white">{c.nav.services}</a></li>
            <li><a href="#surec" className="hover:text-white">{c.nav.process}</a></li>
            <li><a href="#neden" className="hover:text-white">{c.nav.why}</a></li>
            <li><a href="#iletisim" className="hover:text-white">{c.nav.contact}</a></li>
          </ul>
        </nav>
      </section>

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
        <div className="mx-auto mt-8 grid max-w-7xl grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-3">
          {PRODUCE_STRIP.map((name, i) => (
            <Photo key={name} dir="tarim" name={name} caption={cap[name]} className={`aspect-[4/3] ${i === 0 ? 'col-span-2 lg:col-span-1' : ''}`} />
          ))}
        </div>
      </section>

      <section id="surec" className="scroll-mt-28 bg-slate-50 px-4 py-16 sm:scroll-mt-32 sm:px-6 sm:py-24 lg:px-8">
        <SectionTitle eyebrow={c.process.eyebrow} title={c.process.title} />
        <ol className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {c.process.items.map((s, i) => (
            <li key={s.title} style={revealDelay(i)} className="home-reveal rounded-2xl border border-slate-200 bg-white p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-solid text-sm font-black text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-extrabold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="neden" className="scroll-mt-28 bg-brand bg-gradient-to-br from-brand to-emerald-800 px-4 py-16 text-on-dark sm:scroll-mt-32 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">{c.why.eyebrow}</span>
          <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">{c.why.title}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {c.why.items.map((s, i) => {
              const Icon = WHY_ICONS[i];
              return (
                <li key={s.title} className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/20">
                  <Icon aria-hidden className="h-6 w-6 text-emerald-200" />
                  <h3 className="mt-3 text-lg font-extrabold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-50">{s.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="iletisim" className="scroll-mt-28 bg-slate-50 px-4 py-16 sm:scroll-mt-32 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-brand">{c.contact.eyebrow}</span>
          <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">{c.contact.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{c.contact.lead}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <a href={`mailto:${company.email}`} className={`flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-start ${CARD_HOVER}`}>
              <Mail aria-hidden className="h-6 w-6 shrink-0 text-brand" />
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase text-slate-700">{c.contact.email}</span>
                <span className="block break-all font-semibold text-brand">{company.email}</span>
              </span>
            </a>
            <a href={`tel:${TRADE_PHONE.tel}`} className={`flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-start ${CARD_HOVER}`}>
              <Phone aria-hidden className="h-6 w-6 shrink-0 text-brand" />
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase text-slate-700">{c.contact.phone}</span>
                <span className="block whitespace-nowrap font-semibold text-brand">{TRADE_PHONE.display}</span>
              </span>
            </a>
          </div>
        </div>
      </section>

      <SiteFooter lang={currentLang} />
    </div>
  );
}
