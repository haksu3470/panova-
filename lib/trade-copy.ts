import type { Language } from './dictionary';

/**
 * /trade (Panova Trade) sayfa metinleri (tek yer).
 * Diller: TR, EN, MK. Arnavutça ve Arapça şimdilik İngilizce metni gösterir.
 * Kaynak: 2026-12-05 Trade taslağı + kullanıcı kararları (5.12): gümrük/lojistik hizmeti yok,
 * makine/sulama/gübre yalnız "buluşturma + bayilik, satış ve pazarlama", Arnavutça iletişim iddiası yok, form yok.
 * Makedonca metin Claude çevirisidir — yayından önce anadili Makedonca biri kontrol etmeli.
 */
type Item = { title: string; text: string };

export type TradeCopy = {
  metaTitle: string;
  metaDesc: string;
  hero: { eyebrow: string; title: string; lead: string; cta: string; ctaSecondary: string };
  nav: { services: string; process: string; why: string; contact: string };
  services: { eyebrow: string; title: string; lead: string; items: Item[] };
  process: { eyebrow: string; title: string; items: Item[] };
  why: { eyebrow: string; title: string; items: Item[] };
  contact: { eyebrow: string; title: string; lead: string; email: string; phone: string };
};

const tr: TradeCopy = {
  metaTitle: 'Panova Trade | Türkiye, Kuzey Makedonya ve Balkanlar arası ticaret',
  metaDesc: 'Tarım ve gıda ürünleri ticareti, ülkeler arası alıcı-satıcı ve üretici buluşturma; tarım makinesi, sulama ve gübrede bayilik, satış ve pazarlama.',
  hero: {
    eyebrow: 'Panova Trade',
    title: 'Bölgesel ticaret ve tedarik köprüsü',
    lead: 'Kuzey Makedonya merkezli yapımızla Türkiye, Balkanlar ve uluslararası pazarlar arasında şeffaf, planlı ve sürdürülebilir ticaret yürütüyoruz.',
    cta: 'İletişime geçin',
    ctaSecondary: 'Hizmetleri görün',
  },
  nav: { services: 'Hizmetler', process: 'Nasıl çalışırız', why: 'Neden Panova', contact: 'İletişim' },
  services: {
    eyebrow: 'Hizmetlerimiz',
    title: 'Ne yapıyoruz?',
    lead: 'Ürünü, alıcıyı ve üreticiyi doğru ülkede buluşturuyoruz.',
    items: [
      { title: 'Tarım ve gıda ürünleri ticareti', text: 'Panova Tarım DOO saha tecrübesiyle desteklenen yaş meyve-sebze, işlenmiş gıda ve temel tarım ürünleri ticareti.' },
      { title: 'Ülkeler arası alıcı ve satıcı buluşturma', text: 'Bir ülkede uygun fiyatlı olan ürünü ihtiyaç duyulan ülkedeki alıcıyla, iki yönlü olarak bir araya getiriyoruz.' },
      { title: 'Üreticiler arası ticaret ortamı', text: 'Türkiye ve Balkan ülkelerindeki üreticileri birbiriyle tanıştırıyor, doğrudan ve sözleşmeli iş birliği için ortam oluşturuyoruz.' },
      { title: 'Tarım makinesi, sulama sistemi ve gübre', text: 'Üretici ile alıcıyı buluşturuyor; bayilik, satış ve pazarlama hizmeti veriyoruz.' },
    ],
  },
  process: {
    eyebrow: 'Nasıl çalışırız?',
    title: 'Talepten anlaşmaya dört adım',
    items: [
      { title: 'Talep ve şartname', text: 'Ürün standardı, miktar, teslim süresi ve hedef pazar beklentisi netleştirilir.' },
      { title: 'Doğrulama ve teklif', text: 'Saha ağımızla uygun üretici veya alıcı belirlenir; numune, sertifika ve fiyat koşulları sunulur.' },
      { title: 'Sözleşme ve kalite kontrol', text: 'Ticari şartlar sözleşmeye bağlanır; yükleme öncesi ürün standartları ve belgeler kontrol edilir.' },
      { title: 'Anlaşma sonrası takip', text: 'İş tamamlanana kadar taraflarla iletişimi sürdürür, takvimi ve anlaşma şartlarını takip ederiz.' },
    ],
  },
  why: {
    eyebrow: 'Neden Panova Trade?',
    title: 'Aracı değil, sahada çalışan bir ortak',
    items: [
      { title: 'Stratejik bölgesel konum', text: 'Kuzey Makedonya (Struga) merkezimiz ve Türkiye ofisimizle Balkan ve Avrupa pazarlarına doğrudan erişim.' },
      { title: 'Saha ve üretim tecrübesi', text: 'Yalnız aracılık yapmıyor, tarımsal üretimi sahada kendimiz yürütüyoruz.' },
      { title: 'Şeffaf ve kayıtlı işleyiş', text: 'Ticari anlaşmalar, bankacılık işlemleri ve teslimat adımları uluslararası standartlarda ve izlenebilir şekilde yürütülür.' },
      { title: 'Çok dilli iletişim', text: 'Türkçe, İngilizce ve Makedonca iletişim; yerel mevzuata ve iş kültürüne uyum.' },
    ],
  },
  contact: {
    eyebrow: 'İletişim',
    title: 'Ticari iş birliği için yazın',
    lead: 'Tedarik zincirinizi güçlendirmek, ürün talebinizi iletmek veya iş birliği fırsatlarını konuşmak için ekibimize e-posta ya da telefonla ulaşın.',
    email: 'E-posta',
    phone: 'Telefon',
  },
};

const en: TradeCopy = {
  metaTitle: 'Panova Trade | Trade between Türkiye, North Macedonia and the Balkans',
  metaDesc: 'Agricultural and food trade, matching buyers, sellers and producers across borders; dealership, sales and marketing for machinery, irrigation and fertilizer.',
  hero: {
    eyebrow: 'Panova Trade',
    title: 'Regional trade and supply bridge',
    lead: 'Headquartered in North Macedonia, we run transparent, structured and sustainable trade between Türkiye, the Balkans and international markets.',
    cta: 'Contact us',
    ctaSecondary: 'See our services',
  },
  nav: { services: 'Services', process: 'How we work', why: 'Why Panova', contact: 'Contact' },
  services: {
    eyebrow: 'Our services',
    title: 'What we do',
    lead: 'We bring the product, the buyer and the producer together in the right country.',
    items: [
      { title: 'Agricultural and food trade', text: 'Trade in fresh produce, processed food and core agricultural products, backed by Panova Tarım DOO’s field experience.' },
      { title: 'Cross-border buyer and seller matching', text: 'We connect a product that is well priced in one country with the buyer who needs it in another, in both directions.' },
      { title: 'A trade network for producers', text: 'We introduce producers in Türkiye and the Balkans to each other and create the ground for direct, contract-based cooperation.' },
      { title: 'Agricultural machinery, irrigation and fertilizer', text: 'We match producers with buyers and provide dealership, sales and marketing.' },
    ],
  },
  process: {
    eyebrow: 'How we work',
    title: 'Four steps from request to agreement',
    items: [
      { title: 'Request and specification', text: 'Product standards, volumes, delivery schedule and target market requirements are defined.' },
      { title: 'Verification and quotation', text: 'Suitable producers or buyers are identified through our field network; samples, certificates and price terms are presented.' },
      { title: 'Contract and quality control', text: 'Commercial terms are put under contract; product standards and documents are checked before loading.' },
      { title: 'Follow-up after the agreement', text: 'We stay in touch with both sides and follow the schedule and terms until the deal is completed.' },
    ],
  },
  why: {
    eyebrow: 'Why Panova Trade?',
    title: 'Not just a broker, a partner in the field',
    items: [
      { title: 'Strategic regional base', text: 'Direct access to Balkan and European markets through our North Macedonia (Struga) headquarters and our Türkiye office.' },
      { title: 'Field and production experience', text: 'We do not only broker trade; we run agricultural production on the ground ourselves.' },
      { title: 'Transparent, recorded operations', text: 'Commercial agreements, banking transactions and delivery steps follow international standards and stay traceable.' },
      { title: 'Multilingual communication', text: 'Communication in Turkish, English and Macedonian, aligned with local regulations and business culture.' },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Write to us about trade cooperation',
    lead: 'Reach our team by email or phone to strengthen your supply chain, send a product request or discuss a partnership.',
    email: 'Email',
    phone: 'Phone',
  },
};

const mk: TradeCopy = {
  metaTitle: 'Panova Trade | Трговија меѓу Турција, Северна Македонија и Балканот',
  metaDesc: 'Трговија со земјоделски и прехранбени производи, поврзување купувачи, продавачи и производители; дилерство, продажба и маркетинг за механизација, наводнување и ѓубрива.',
  hero: {
    eyebrow: 'Panova Trade',
    title: 'Регионален мост за трговија и снабдување',
    lead: 'Со седиште во Северна Македонија, водиме транспарентна, планирана и одржлива трговија меѓу Турција, Балканот и меѓународните пазари.',
    cta: 'Контактирајте нè',
    ctaSecondary: 'Погледнете ги услугите',
  },
  nav: { services: 'Услуги', process: 'Како работиме', why: 'Зошто Panova', contact: 'Контакт' },
  services: {
    eyebrow: 'Наши услуги',
    title: 'Што правиме?',
    lead: 'Ги поврзуваме производот, купувачот и производителот во вистинската земја.',
    items: [
      { title: 'Трговија со земјоделски и прехранбени производи', text: 'Трговија со свежо овошје и зеленчук, преработена храна и основни земјоделски производи, поддржана од теренското искуство на Panova Tarım DOO.' },
      { title: 'Поврзување купувачи и продавачи меѓу земјите', text: 'Производот што е поволен во една земја го поврзуваме со купувачот на кому му треба во друга земја, во двете насоки.' },
      { title: 'Трговска мрежа за производители', text: 'Ги запознаваме производителите од Турција и Балканот меѓусебно и создаваме услови за директна, договорна соработка.' },
      { title: 'Земјоделска механизација, системи за наводнување и ѓубрива', text: 'Ги поврзуваме производителите со купувачите и нудиме дилерство, продажба и маркетинг.' },
    ],
  },
  process: {
    eyebrow: 'Како работиме?',
    title: 'Четири чекори од барање до договор',
    items: [
      { title: 'Барање и спецификација', text: 'Се дефинираат стандардите на производот, количините, рокот на испорака и барањата на целниот пазар.' },
      { title: 'Проверка и понуда', text: 'Преку нашата теренска мрежа се избираат соодветни производители или купувачи; се доставуваат мостри, сертификати и ценовни услови.' },
      { title: 'Договор и контрола на квалитет', text: 'Трговските услови се уредуваат со договор; пред утовар се проверуваат стандардите на производот и документите.' },
      { title: 'Следење по договорот', text: 'Остануваме во контакт со двете страни и ги следиме рокот и условите сè до завршување на работата.' },
    ],
  },
  why: {
    eyebrow: 'Зошто Panova Trade?',
    title: 'Не само посредник, туку партнер на терен',
    items: [
      { title: 'Стратешка регионална локација', text: 'Директен пристап до балканските и европските пазари преку седиштето во Северна Македонија (Струга) и канцеларијата во Турција.' },
      { title: 'Теренско и производствено искуство', text: 'Не само што посредуваме, туку и самите водиме земјоделско производство на терен.' },
      { title: 'Транспарентно и евидентирано работење', text: 'Трговските договори, банкарските трансакции и фазите на испорака се одвиваат според меѓународните стандарди и може да се следат.' },
      { title: 'Повеќејазична комуникација', text: 'Комуникација на турски, англиски и македонски јазик, усогласена со локалните прописи и деловната култура.' },
    ],
  },
  contact: {
    eyebrow: 'Контакт',
    title: 'Пишете ни за трговска соработка',
    lead: 'Контактирајте го нашиот тим по е-пошта или телефон за да го зајакнете синџирот на снабдување, да испратите барање за производ или да разговараме за соработка.',
    email: 'Е-пошта',
    phone: 'Телефон',
  },
};

export const tradeCopy: Record<Language, TradeCopy> = { tr, en, mk, sq: en, ar: en };
