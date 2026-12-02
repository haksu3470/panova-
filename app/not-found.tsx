'use client';

import Link from 'next/link';
import type { Language } from '@/lib/dictionary';
import { HeaderActions, PageHeader } from '@/components/site/PageHeader';
import { useSiteLanguage } from '@/lib/site-language';

const COPY: Record<Language, { title: string; text: string; home: string; logo: string }> = {
  tr: { title: 'Sayfa bulunamadı', text: 'Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.', home: 'Ana Sayfaya Dön', logo: 'Ana sayfa' },
  en: { title: 'Page not found', text: 'The page you are looking for may have moved or never existed.', home: 'Back to home', logo: 'Home' },
  sq: { title: 'Faqja nuk u gjet', text: 'Faqja që kërkoni mund të jetë zhvendosur ose nuk ka ekzistuar kurrë.', home: 'Kthehu në faqen kryesore', logo: 'Faqja kryesore' },
  ar: { title: 'الصفحة غير موجودة', text: 'ربما نُقلت الصفحة التي تبحث عنها أو لم تكن موجودة أصلًا.', home: 'العودة إلى الصفحة الرئيسية', logo: 'الصفحة الرئيسية' },
  mk: { title: 'Страницата не е пронајдена', text: 'Страницата што ја барате можеби е преместена или никогаш не постоела.', home: 'Назад на почетна', logo: 'Почетна' },
};

export default function NotFound() {
  const { currentLang, changeLanguage, isRtl } = useSiteLanguage();
  const c = COPY[currentLang] ?? COPY.en;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900" dir={isRtl ? 'rtl' : 'ltr'}>
      <PageHeader
        variant="bar"
        start={
          <Link href="/" title={c.logo} className="inline-flex items-center gap-2 font-black tracking-tight text-slate-900">
            <img src="/logo.png" alt="" width={1051} height={725} className="h-9 w-auto object-contain" />
            PANOVA
          </Link>
        }
        actions={<HeaderActions lang={currentLang} onLanguageChange={changeLanguage} homeLabel={c.home} />}
      />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-6xl font-black text-brand" dir="ltr">404</p>
        <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">{c.title}</h1>
        <p className="mt-3 text-sm text-slate-700">{c.text}</p>
        <Link href="/" className="mt-8 inline-flex items-center rounded-xl bg-brand-solid px-5 py-3 text-sm font-bold text-white shadow hover:bg-brand">
          {c.home}
        </Link>
      </main>
    </div>
  );
}
