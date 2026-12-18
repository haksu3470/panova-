import type { Language } from './dictionary';

/**
 * /sosyal-projeler (Panova Sosyal Projeler) sayfa metinleri (tek yer).
 * Diller: TR, EN, MK. Arnavutça ve Arapça şimdilik İngilizce metni gösterir.
 * Kaynak: kullanıcı (18.12) + 5.12 taslağındaki 3 proje ve 2 hedef ("teke düşmesin"). Ana hedef yetimler ve yaşam koşulları zor olanlara yardım; Somali'de desteği süren yetimhane var (ayrıntılar sonra gelecek).
 * Kurum adı, yer ve rakam bilerek yok. Galeri (#282, 18.12): yalnız geniş/kalabalık kareler; tek çocuğa yakın çekim ve ev videosu kullanılmadı.
 * Makedonca metin Claude çevirisidir — yayından önce anadili Makedonca biri kontrol etmeli.
 */
type Item = { title: string; text: string };

export const SOSYAL_PHOTOS = ['yetimhane-karsilama', 'yetimhane-yemek', 'yetimler-bulusma', 'yetimhane-hos-geldiniz', 'yetimhane-yemek-masa', 'kamp-zor-kosullar'] as const;
type SosyalPhoto = (typeof SOSYAL_PHOTOS)[number];

export type SosyalCopy = {
  metaTitle: string;
  metaDesc: string;
  hero: { eyebrow: string; title: string; lead: string; cta: string };
  approach: { eyebrow: string; title: string; text: string };
  areas: { eyebrow: string; title: string; ongoing: string; items: Item[] };
  gallery: { title: string; captions: Record<SosyalPhoto, string> };
  projects: { eyebrow: string; title: string; lead: string; items: Item[] };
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
    ],
  },
  gallery: {
    title: 'Sahadan kareler',
    captions: {
      'yetimhane-karsilama': 'Yetimhane ziyaretinde çocukların karşılaması',
      'yetimhane-yemek': 'Yetimhanede birlikte yemek',
      'yetimler-bulusma': 'Çocuklarla buluşma',
      'yetimhane-hos-geldiniz': 'Desteklediğimiz yetimhanede "Hoş geldiniz"',
      'yetimhane-yemek-masa': 'Yemek dağıtımı',
      'kamp-zor-kosullar': 'Zor koşullarda yaşayan ailelerin kampı',
    },
  },
  projects: {
    eyebrow: 'Diğer projelerimiz',
    title: 'Yardımı kalıcı kılan projeler',
    lead: 'Yardımın yanında, insanların kendi ayakları üzerinde durmasına katkı sağlayan çalışmalar.',
    items: [
      { title: 'Kırsal kalkınma ve modern tarım desteği', text: 'Yerel üreticilerle su tasarruflu sulama, toprak analizi ve verimli üretim teknikleri üzerine saha bilgisi paylaşıyoruz.' },
      { title: 'Mesleki yeterlilik ve işgücü uyumu', text: 'Yurt dışında çalışacak adaylara becerilerini belgelendirme, iş güvenliği ve çalışma kültürüne uyum konusunda rehberlik ediyoruz.' },
      { title: 'Eğitim ve gençlik iş birlikleri', text: 'Okullar ve eğitim kurumlarıyla çocukların ve gençlerin gelişimine katkı sağlayan dayanışma çalışmaları yürütüyoruz.' },
    ],
  },
  goals: {
    eyebrow: 'Hedeflerimiz',
    title: 'Önümüzdeki dönem',
    items: [
      'Desteğimiz süren yetimhanelerle iş birliğini sürdürmek ve güçlendirmek.',
      'Yaşam koşulları zor olan daha çok aileye ulaşmak.',
      'Desteklediğimiz yetimhanelerin sayısını artırmak ve kapasitelerini genişletmek.',
      'Yerel çiftçilerle bilgi paylaşımını artırarak sürdürülebilir tarımı yaygınlaştırmak.',
      'Adayların haklarını koruyan, şeffaf ve güvenli istihdamı örnek bir modele dönüştürmek.',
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
    ],
  },
  gallery: {
    title: 'From the field',
    captions: {
      'yetimhane-karsilama': 'Children welcoming us at the orphanage',
      'yetimhane-yemek': 'A shared meal at the orphanage',
      'yetimler-bulusma': 'Meeting the children',
      'yetimhane-hos-geldiniz': '"Welcome" at an orphanage we support',
      'yetimhane-yemek-masa': 'Meal distribution',
      'kamp-zor-kosullar': 'A camp of families living in hardship',
    },
  },
  projects: {
    eyebrow: 'Our other projects',
    title: 'Projects that make help last',
    lead: 'Alongside aid, work that helps people stand on their own feet.',
    items: [
      { title: 'Rural development and modern farming', text: 'We share field knowledge with local growers on water-saving irrigation, soil analysis and efficient production.' },
      { title: 'Vocational skills and workforce integration', text: 'We guide candidates preparing to work abroad in certifying their skills and adapting to workplace safety and work culture.' },
      { title: 'Education and youth partnerships', text: 'We work with schools and educational institutions on solidarity initiatives that support children and young people.' },
    ],
  },
  goals: {
    eyebrow: 'Our goals',
    title: 'The period ahead',
    items: [
      'Continue and strengthen our work with the orphanages we support.',
      'Reach more families living in difficult conditions.',
      'Increase the number of orphanages we support and expand their capacity.',
      'Spread sustainable farming by sharing more knowledge with local farmers.',
      'Make transparent, safe and rights-based employment a model in our sector.',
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
    ],
  },
  gallery: {
    title: 'Од теренот',
    captions: {
      'yetimhane-karsilama': 'Децата нè пречекуваат во сиропиталиштето',
      'yetimhane-yemek': 'Заеднички оброк во сиропиталиштето',
      'yetimler-bulusma': 'Средба со децата',
      'yetimhane-hos-geldiniz': '„Добредојдовте“ во сиропиталиште што го поддржуваме',
      'yetimhane-yemek-masa': 'Делење оброци',
      'kamp-zor-kosullar': 'Камп на семејства кои живеат во тешки услови',
    },
  },
  projects: {
    eyebrow: 'Наши други проекти',
    title: 'Проекти што ја прават помошта трајна',
    lead: 'Покрај помошта, активности што им помагаат на луѓето да застанат на свои нозе.',
    items: [
      { title: 'Рурален развој и современо земјоделство', text: 'Со локалните производители споделуваме теренско знаење за наводнување што штеди вода, анализа на почва и ефикасно производство.' },
      { title: 'Стручни вештини и работна интеграција', text: 'Ги советуваме кандидатите за работа во странство при сертифицирање на вештините и прилагодување кон безбедноста и културата на работа.' },
      { title: 'Партнерства за образование и млади', text: 'Со училишта и образовни институции спроведуваме иницијативи за солидарност што го поддржуваат развојот на децата и младите.' },
    ],
  },
  goals: {
    eyebrow: 'Наши цели',
    title: 'Наредниот период',
    items: [
      'Да ја продолжиме и зајакнеме соработката со домовите за сираци што ги поддржуваме.',
      'Да стигнеме до повеќе семејства што живеат во тешки услови.',
      'Да го зголемиме бројот на домовите за сираци што ги поддржуваме и да го прошириме нивниот капацитет.',
      'Да го прошириме одржливото земјоделство преку поголема размена на знаење со локалните земјоделци.',
      'Транспарентното, безбедно вработување што ги штити правата на кандидатите да стане пример во секторот.',
    ],
  },
};

export const sosyalCopy: Record<Language, SosyalCopy> = { tr, en, mk, sq: en, ar: en };
