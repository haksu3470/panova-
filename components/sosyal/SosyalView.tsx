'use client';

import { useRef, type CSSProperties } from 'react';
import { ArrowRight, HeartHandshake, Home, HandHeart, Sprout, CheckCircle2, Briefcase, GraduationCap } from 'lucide-react';
import { SiteFooter } from '@/components/home/HomeSections';
import { useHomeMotion } from '@/components/home/HomeMotion';
import { LanguageSwitcher } from '@/components/site/LanguageSwitcher';
import { GroupBrand, GroupStrip } from '@/components/site/GroupSwitcher';
import { Photo, SectionTitle } from '@/components/tarim/TarimView';
import { SOSYAL_PHOTOS, sosyalCopy } from '@/lib/sosyal-copy';
import { useSiteLanguage } from '@/lib/site-language';

const AREA_ICONS = [Home, HandHeart];
const PROJECT_ICONS = [Sprout, Briefcase, GraduationCap];
const revealDelay = (index: number) => ({ '--reveal-delay': `${index * 90}ms` }) as CSSProperties;

export default function SosyalView() {
  const { currentLang, changeLanguage } = useSiteLanguage();
  const c = sosyalCopy[currentLang] ?? sosyalCopy.en;
  // Sayfa TR/EN/MK; SQ ve AR İngilizce açılır (Tarım, İnşaat ve Trade sayfalarıyla aynı kural).
  const pageLang = currentLang === 'tr' || currentLang === 'mk' ? currentLang : 'en';
  const rootRef = useRef<HTMLDivElement>(null);
  useHomeMotion(rootRef, [currentLang]);

  return (
    <div ref={rootRef} dir="ltr" className="min-h-screen overflow-x-clip bg-slate-50 font-sans text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <GroupStrip active="social" lang={pageLang} />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:h-20 sm:px-6 lg:px-8">
          <GroupBrand active="social" lang={pageLang} />
          <LanguageSwitcher currentLang={currentLang} onChange={changeLanguage} />
        </div>
      </header>

      <section className="relative overflow-hidden bg-slate-900 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-4 py-14 text-white sm:px-6 sm:py-24 lg:px-8">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(46,125,50,0.4),transparent_60%)]" />
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-950 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-300">
            <HeartHandshake aria-hidden className="h-3.5 w-3.5" /> {c.hero.eyebrow}
          </span>
          <h1 className="mb-4 text-3xl font-black leading-tight tracking-tight text-balance sm:mb-6 sm:text-5xl">{c.hero.title}</h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-on-dark-muted sm:text-lg">{c.hero.lead}</p>
          <a href="#alanlar" className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-900 hover:bg-slate-100">
            {c.hero.cta} <ArrowRight aria-hidden className="h-4 w-4" />
          </a>
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-brand">{c.approach.eyebrow}</span>
          <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">{c.approach.title}</h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">{c.approach.text}</p>
        </div>
      </section>

      <section id="alanlar" className="scroll-mt-28 bg-slate-50 px-4 py-16 sm:scroll-mt-32 sm:px-6 sm:py-24 lg:px-8">
        <SectionTitle eyebrow={c.areas.eyebrow} title={c.areas.title} />
        <div className="mx-auto grid max-w-7xl gap-4 sm:gap-6 md:grid-cols-2">
          {c.areas.items.map((s, i) => {
            const Icon = AREA_ICONS[i];
            return (
              <div key={s.title} style={revealDelay(i)} className="home-reveal rounded-2xl border border-slate-200 bg-white p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50"><Icon aria-hidden className="h-6 w-6 text-brand" /></span>
                  {i === 0 && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">{c.areas.ongoing}</span>}
                </div>
                <h3 className="text-lg font-extrabold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </div>
            );
          })}
        </div>
        <h3 className="mx-auto mt-12 max-w-7xl text-lg font-extrabold sm:mt-16">{c.gallery.title}</h3>
        <div className="mx-auto mt-4 grid max-w-7xl auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-3">
          {SOSYAL_PHOTOS.map((name) => (
            <Photo key={name} dir="sosyal" name={name} caption={c.gallery.captions[name]} />
          ))}
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <SectionTitle eyebrow={c.projects.eyebrow} title={c.projects.title} desc={c.projects.lead} />
        <div className="mx-auto grid max-w-7xl gap-4 sm:gap-6 md:grid-cols-3">
          {c.projects.items.map((s, i) => {
            const Icon = PROJECT_ICONS[i];
            return (
              <div key={s.title} style={revealDelay(i)} className="home-reveal rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50"><Icon aria-hidden className="h-6 w-6 text-brand" /></span>
                <h3 className="text-lg font-extrabold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-brand bg-gradient-to-br from-brand to-emerald-800 px-4 py-16 text-on-dark sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">{c.goals.eyebrow}</span>
          <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">{c.goals.title}</h2>
          <ul className="mt-6 space-y-3">
            {c.goals.items.map((g) => (
              <li key={g} className="flex items-start gap-3 text-sm leading-relaxed text-emerald-50 sm:text-base">
                <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" /> {g}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SiteFooter lang={currentLang} />
    </div>
  );
}
