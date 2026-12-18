import type { Language } from './dictionary';

/**
 * /sosyal-projeler (Panova Sosyal Projeler) sayfa metinleri (tek yer).
 * Diller: TR, EN, MK. Arnavutça ve Arapça şimdilik İngilizce metni gösterir.
 * Kaynak: kullanıcı (18.12): ana hedef yetimler ve yaşam koşulları zor olanlara yardım; Somali'de desteği süren yetimhane var (ayrıntılar sonra gelecek).
 * Kurum adı, yer, rakam ve çocuk fotoğrafı bilerek yok (kullanıcı vermedi, çocukların mahremiyeti).
 * Makedonca metin Claude çevirisidir — yayından önce anadili Makedonca biri kontrol etmeli.
 */
type Item = { title: string; text: string };

export type SosyalCopy = {
  metaTitle: string;
  metaDesc: string;
  hero: { eyebrow: string; title: string; lead: string; cta: string };
  approach: { eyebrow: string; title: string; text: string };
  areas: { eyebrow: string; title: string; ongoing: string; items: Item[] };
  goals: { eyebrow: string; title: string; items: string[] };
};

const tr: SosyalCopy = {
  metaTitle: 'Panova Sosyal Projeler | Yetimlere ve zor şartlarda yaşayanlara destek',
  metaDesc: 'Panova Group, yetimhanelere düzenli destek veriyor ve yaşam koşulları zor olan ailelere yardım ediyor. Yardımı kalıcı projelerle destekliyoruz.',
  hero: {
    eyebrow: 'Panova Sosyal Projeler',
    title: 'Yetimlere ve zor şartlarda yaşayanlara destek',
    lead: 'Ticari işlerimizin yanında, çalıştığımız bölgelerde yetimlere ve yaşam koşulları zor olan insanlara yardım ediyoruz. Desteğimiz bugün de devam ediyor.',
    cta: 'Neler yapıyoruz?',
  },
  approach: {
    eyebrow: 'Yaklaşımımız',
    title: 'Bir kerelik değil, süren destek',
    text: 'Önceliğimiz yetimler ve ihtiyaç sahibi aileler. Yardımı düzenli sürdürüyor, mümkün olan yerde insanların kendi ayakları üzerinde durmasını sağlayacak kalıcı projelerle destekliyoruz.',
  },
  areas: {
    eyebrow: 'Neler yapıyoruz?',
    title: 'Destek alanlarımız',
    ongoing: 'Devam ediyor',
    items: [
      { title: 'Yetimhanelere düzenli destek', text: 'Somali\'de desteğimiz süren bir yetimhane var; yetimhanelerin ihtiyaçlarına düzenli olarak katkı sağlıyoruz.' },
      { title: 'Zor şartlarda yaşayan ailelere yardım', text: 'Yaşam koşulları zor olan aile ve bireylerin temel ihtiyaçlarına destek oluyoruz.' },
      { title: 'Kendini çeviren projeler', text: 'Tarım tecrübemizle, yardımın kalıcı olması için üretime ve geçime katkı sağlayan projeler geliştiriyoruz.' },
    ],
  },
  goals: {
    eyebrow: 'Hedeflerimiz',
    title: 'Önümüzdeki dönem',
    items: [
      'Desteğimiz süren yetimhanelerle iş birliğini sürdürmek ve güçlendirmek.',
      'Yaşam koşulları zor olan daha çok aileye ulaşmak.',
      'Desteklediğimiz yetimhanelerin sayısını artırmak ve kapasitelerini genişletmek.',
    ],
  },
};

const en: SosyalCopy = {
  metaTitle: 'Panova Social Projects | Support for orphans and people in hardship',
  metaDesc: 'Panova Group gives ongoing support to orphanages and helps families living in difficult conditions, backed by projects that last.',
  hero: {
    eyebrow: 'Panova Social Projects',
    title: 'Support for orphans and people living in hardship',
    lead: 'Alongside our business, we help orphans and people living in difficult conditions in the regions where we work. Our support continues today.',
    cta: 'What we do',
  },
  approach: {
    eyebrow: 'Our approach',
    title: 'Support that continues, not a one-off',
    text: 'Our priority is orphans and families in need. We keep our help regular and, where we can, back it with lasting projects that help people stand on their own feet.',
  },
  areas: {
    eyebrow: 'What we do',
    title: 'Where we help',
    ongoing: 'Ongoing',
    items: [
      { title: 'Regular support for orphanages', text: 'We support an orphanage in Somalia on an ongoing basis and contribute regularly to the needs of the orphanages we help.' },
      { title: 'Help for families in hardship', text: 'We support the basic needs of families and individuals living in difficult conditions.' },
      { title: 'Self-sustaining projects', text: 'With our farming experience, we develop projects that support production and livelihoods so that help lasts.' },
    ],
  },
  goals: {
    eyebrow: 'Our goals',
    title: 'The period ahead',
    items: [
      'Continue and strengthen our work with the orphanages we support.',
      'Reach more families living in difficult conditions.',
      'Increase the number of orphanages we support and expand their capacity.',
    ],
  },
};

const mk: SosyalCopy = {
  metaTitle: 'Panova Социјални проекти | Поддршка за сираци и луѓе во тешки услови',
  metaDesc: 'Panova Group дава постојана поддршка на домови за сираци и им помага на семејства што живеат во тешки услови, со проекти што траат.',
  hero: {
    eyebrow: 'Panova Социјални проекти',
    title: 'Поддршка за сираци и луѓе што живеат во тешки услови',
    lead: 'Покрај нашата дејност, им помагаме на сираците и на луѓето што живеат во тешки услови во регионите каде што работиме. Нашата поддршка продолжува и денес.',
    cta: 'Што правиме?',
  },
  approach: {
    eyebrow: 'Нашиот пристап',
    title: 'Постојана поддршка, не еднократна',
    text: 'Наш приоритет се сираците и семејствата во потреба. Помошта ја даваме редовно и, каде што е можно, ја поддржуваме со трајни проекти што им помагаат на луѓето да застанат на свои нозе.',
  },
  areas: {
    eyebrow: 'Што правиме?',
    title: 'Каде помагаме',
    ongoing: 'Во тек',
    items: [
      { title: 'Редовна поддршка за домови за сираци', text: 'Постојано поддржуваме дом за сираци во Сомалија и редовно придонесуваме за потребите на домовите за сираци.' },
      { title: 'Помош за семејства во тешки услови', text: 'Ги поддржуваме основните потреби на семејства и поединци што живеат во тешки услови.' },
      { title: 'Самоодржливи проекти', text: 'Со нашето земјоделско искуство развиваме проекти што придонесуваат за производство и егзистенција, за помошта да биде трајна.' },
    ],
  },
  goals: {
    eyebrow: 'Наши цели',
    title: 'Наредниот период',
    items: [
      'Да ја продолжиме и зајакнеме соработката со домовите за сираци што ги поддржуваме.',
      'Да стигнеме до повеќе семејства што живеат во тешки услови.',
      'Да го зголемиме бројот на домовите за сираци што ги поддржуваме и да го прошириме нивниот капацитет.',
    ],
  },
};

export const sosyalCopy: Record<Language, SosyalCopy> = { tr, en, mk, sq: en, ar: en };
