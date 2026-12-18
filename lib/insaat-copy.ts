import type { Language } from './dictionary';

/**
 * /insaat (Panova İnşaat) sayfa metinleri ve fotoğraf alt metinleri (tek yer).
 * Diller: TR, EN, MK. Arnavutça ve Arapça şimdilik İngilizce metni gösterir.
 * Makedonca metin Claude çevirisidir — yayından önce anadili Makedonca biri kontrol etmeli.
 */
export const INSAAT_PHOTOS = {
  somali: ['somali-hastane-deniz', 'somali-kalip-deniz', 'somali-vinc', 'somali-saha-kosullari', 'somali-hastane-bina'],
  /** Somali proje galerisi (kapak ve "saha tecrübesi" bölümünde olmayanlar). */
  somaliGallery: ['somali-sondaj', 'somali-temel-ekip', 'somali-perde-duvar', 'somali-kolon-dokum', 'somali-karkas', 'somali-cephe', 'somali-koridor', 'somali-proje-toplantisi'],
  florya: ['florya-havuz', 'florya-yemekhane', 'florya-bilgisayar', 'florya-sinema', 'florya-trafik-bahcesi'],
  /** Sivas hayvancılık çiftliği (2019, Karar Tablosu #271). */
  sivas: ['sivas-celik-cati', 'sivas-temel-beton', 'sivas-saha', 'sivas-celik-montaj', 'sivas-ahir-iskelet', 'sivas-konstruksiyon', 'sivas-is-makinesi'],
  akhisar: ['akhisar-tadilat', 'akhisar-kaba-insaat', 'akhisar-yerden-isitma', 'akhisar-cati', 'akhisar-ev', 'akhisar-salon', 'akhisar-mutfak', 'akhisar-banyo'],
} as const;

type PhotoName = (typeof INSAAT_PHOTOS)[keyof typeof INSAAT_PHOTOS][number] | 'florya-once' | 'florya-sonra';
type Project = { tag: string; title: string; text: string; points: string[] };

export type InsaatCopy = {
  metaTitle: string;
  metaDesc: string;
  hero: { eyebrow: string; title: string; lead: string; cta: string; ctaSecondary: string; facts: { value: string; label: string }[] };
  nav: { projects: string; services: string; contact: string };
  harsh: { eyebrow: string; title: string; text: string };
  projects: { eyebrow: string; title: string; lead: string; somali: Project; florya: Project & { before: string; after: string }; akhisar: Project; sivas: Project };
  services: { eyebrow: string; title: string; lead: string; items: { title: string; text: string }[] };
  captions: Record<PhotoName, string>;
  contact: {
    eyebrow: string; title: string; lead: string; type: string; typePh: string; place: string; placePh: string;
    timing: string; timingPh: string; name: string; email: string; phone: string; notes: string;
    submit: string; submitting: string; successTitle: string; successText: string; error: string; direct: string;
  };
};

const tr: InsaatCopy = {
  metaTitle: 'Panova İnşaat — zor koşullarda da anahtar teslim',
  metaDesc: 'Somali\'de hastane, İstanbul Florya\'da okul yenilemesi, Akhisar\'da konut tadilatı. Arsadan anahtar teslimine proje yönetimi, tadilat ve ekip.',
  hero: {
    eyebrow: 'Panova İnşaat',
    title: 'Olumsuz şartlarda da inşa ederiz.',
    lead: 'Somali\'de bir hastaneyi arsa alımından anahtar teslimine kadar yürüttük; İstanbul\'da okul binalarını baştan yeniledik, Akhisar\'da eski bir evi bugünün konforuna taşıdık.',
    cta: 'Teklif isteyin',
    ctaSecondary: 'Projeleri görün',
    facts: [
      { value: 'Somali', label: 'hastane, anahtar teslim' },
      { value: 'Florya', label: 'okul binası yenileme' },
      { value: 'Başakşehir', label: 'okul kampüsü inşaatı' },
      { value: 'Akhisar', label: 'konut tadilatı' },
    ],
  },
  nav: { projects: 'Projeler', services: 'Neler yaparız', contact: 'Teklif' },
  harsh: {
    eyebrow: 'Saha tecrübesi',
    title: 'Malzemenin, suyun ve ekibin zor bulunduğu yerde',
    text: 'Somali\'de malzemeyi uzaktan getirdik, yerel ustaları sahada yetiştirdik ve işi yarım bırakmadık. Zor koşullarda çözüm üretip hedefi tutturuyoruz; yerel halkı organize ederek en düşük maliyetle iyi sonuç alıyoruz.',
  },
  projects: {
    eyebrow: 'Projeler',
    title: 'Yaptığımız işler',
    lead: 'Fotoğraflar kendi sahalarımızdan.',
    somali: {
      tag: 'Somali · Sağlık',
      title: 'Hastane, arsadan anahtar teslime',
      text: 'Bir yardım kuruluşunun desteğiyle kurulan hastanenin arsa alımından teslimine kadar tüm sürecini yürüttük. Bugün bölgede çok tercih edilen bir hastane.',
      points: ['Arsa ve izin süreci', 'Betonarme karkas ve kaba inşaat', 'Yerel ekiplerin eğitimi', 'Anahtar teslim'],
    },
    florya: {
      tag: 'İstanbul Florya · Eğitim',
      title: 'Okul binası, baştan yenileme',
      text: 'Bir konut binasını okula dönüştürdük: havuz, yemekhane, bilgisayar sınıfı, sinema salonu ve trafik eğitim bahçesi.',
      points: ['Kullanım değişikliğine uygun yenileme', 'Islak hacim ve havuz', 'Çocuğa uygun iç mekân', 'Bahçe düzenleme'],
      before: 'Önce',
      after: 'Sonra',
    },
    akhisar: {
      tag: 'Manisa Akhisar · Konut',
      title: 'Ev, kaba inşaattan iç mimariye',
      text: 'Kaba inşaattan çatıya, yerden ısıtmadan mutfak ve banyoya kadar tüm işleri yürüttük.',
      points: ['Kaba inşaat ve çatı', 'Yerden ısıtma ve tesisat', 'Mutfak ve banyo', 'Bahçe ve peyzaj'],
    },
    sivas: {
      tag: 'Sivas · Hayvancılık',
      title: 'Hayvancılık çiftliği, temelden çelik ahıra',
      text: '2019\'da Sivas\'ta bir hayvancılık çiftliğinin inşaatını yürüttük: temel betonundan çelik konstrüksiyon ahırlara ve çiftlik binasına kadar.',
      points: ['Temel ve saha hazırlığı', 'Çelik konstrüksiyon ahır', 'Briket duvar ve beton zemin', 'Çiftlik binası'],
    },
  },
  services: {
    eyebrow: 'Neler yaparız',
    title: 'Projenin her adımında',
    lead: 'Küçük bir tadilattan yurt dışındaki bir tesise kadar.',
    items: [
      { title: 'Anahtar teslim proje', text: 'Arsa, izin, yapım ve teslim: tek muhatap.' },
      { title: 'Tadilat ve yenileme', text: 'Eski binayı yeni kullanıma ve bugünün konforuna taşıyoruz.' },
      { title: 'Tesisat ve iç mekân', text: 'Yerden ısıtma, ıslak hacim, mutfak ve aydınlatma.' },
      { title: 'Ekip ve şantiye', text: 'Grubun İnsan Kaynakları koluyla ustayı ve ekibi biz kuruyoruz.' },
    ],
  },
  captions: {
    'somali-hastane-deniz': 'Somali\'de hastane inşaatı, kıyıda',
    'somali-kalip-deniz': 'Temel kalıbı ve donatı',
    'somali-vinc': 'Vinçle malzeme taşıma',
    'somali-saha-kosullari': 'Sahada zor koşullar',
    'somali-hastane-bina': 'Kaba inşaatı biten hastane binası',
    'somali-sondaj': 'Zemin sondajı',
    'somali-temel-ekip': 'Yerel ekiple temel işleri',
    'somali-perde-duvar': 'Perde duvarlar ve kolon filizleri',
    'somali-kolon-dokum': 'Kolon betonu dökümü',
    'somali-karkas': 'Yükselen betonarme karkas',
    'somali-cephe': 'Duvarları örülen cephe',
    'somali-koridor': 'Hastane koridoru, iç işler',
    'somali-proje-toplantisi': 'Sahada proje toplantısı',
    'florya-once': 'Florya: yenilemeden önce bina',
    'florya-sonra': 'Florya: yenilemeden sonra okul',
    'florya-havuz': 'Okul havuzu',
    'florya-yemekhane': 'Yemekhane',
    'florya-bilgisayar': 'Bilgisayar sınıfı',
    'florya-sinema': 'Sinema salonu',
    'florya-trafik-bahcesi': 'Trafik eğitim bahçesi',
    'akhisar-tadilat': 'Akhisar: tadilat sürüyor',
    'akhisar-kaba-insaat': 'Kaba inşaat',
    'akhisar-yerden-isitma': 'Yerden ısıtma döşemesi',
    'akhisar-cati': 'Çatı kaplaması',
    'akhisar-ev': 'Biten ev ve bahçe',
    'akhisar-salon': 'Manzaralı salon',
    'akhisar-mutfak': 'Mutfak',
    'akhisar-banyo': 'Banyo',
    'sivas-celik-cati': 'Sivas: çelik ahır iskeleti',
    'sivas-temel-beton': 'Temel betonu dökümü',
    'sivas-saha': 'Çiftlik sahası',
    'sivas-celik-montaj': 'Vinçle çelik montajı',
    'sivas-ahir-iskelet': 'Ahır iskeleti ve beton zemin',
    'sivas-konstruksiyon': 'Çelik konstrüksiyon',
    'sivas-is-makinesi': 'İş makinesi ve malzeme',
  },
  contact: {
    eyebrow: 'İletişim',
    title: 'Teklif isteyin',
    lead: 'Projenizi kısaca anlatın; size dönüş yapalım.',
    type: 'Proje türü', typePh: 'Örn. tadilat, konut, okul, sağlık tesisi',
    place: 'Konum', placePh: 'Örn. İstanbul, Üsküp',
    timing: 'Zaman', timingPh: 'Örn. 2027 bahar',
    name: 'Ad soyad / Firma', email: 'E-posta', phone: 'Telefon', notes: 'Notunuz',
    submit: 'Gönder', submitting: 'Gönderiliyor…',
    successTitle: 'Talebiniz alındı', successText: 'En kısa sürede size dönüş yapacağız.',
    error: 'Talebiniz gönderilemedi. Lütfen tekrar deneyin ya da e-posta ile yazın.',
    direct: 'Doğrudan iletişim',
  },
};

const en: InsaatCopy = {
  metaTitle: 'Panova Construction — turnkey, even in tough conditions',
  metaDesc: 'A hospital in Somalia, a school renovation in Florya, Istanbul, a house renovation in Akhisar. Project management from land to handover, renovation and crews.',
  hero: {
    eyebrow: 'Panova Construction',
    title: 'We build, even in tough conditions.',
    lead: 'We ran a hospital project in Somalia from buying the land to handing over the keys; we fully renovated school buildings in Istanbul and brought an old house in Akhisar up to today\'s comfort.',
    cta: 'Request a quote',
    ctaSecondary: 'See the projects',
    facts: [
      { value: 'Somalia', label: 'hospital, turnkey' },
      { value: 'Florya', label: 'school renovation' },
      { value: 'Başakşehir', label: 'school campus build' },
      { value: 'Akhisar', label: 'house renovation' },
    ],
  },
  nav: { projects: 'Projects', services: 'What we do', contact: 'Quote' },
  harsh: {
    eyebrow: 'Field experience',
    title: 'Where materials, water and crews are hard to find',
    text: 'In Somalia we brought materials from far away, trained local builders on site and saw the job through. In tough conditions we find solutions and hit the target; by organising local people we get good results at the lowest cost.',
  },
  projects: {
    eyebrow: 'Projects',
    title: 'Our work',
    lead: 'Photos from our own sites.',
    somali: {
      tag: 'Somalia · Health',
      title: 'A hospital, from land to handover',
      text: 'Backed by an aid organisation, we ran the whole process from buying the land to handover. Today it is one of the most used hospitals in the area.',
      points: ['Land and permits', 'Reinforced concrete frame', 'Training local crews', 'Turnkey handover'],
    },
    florya: {
      tag: 'Istanbul Florya · Education',
      title: 'A school building, fully renovated',
      text: 'We turned a residential building into a school: pool, dining hall, computer room, cinema room and a road-safety garden.',
      points: ['Renovation for a change of use', 'Wet areas and pool', 'Child-friendly interiors', 'Landscaping'],
      before: 'Before',
      after: 'After',
    },
    akhisar: {
      tag: 'Manisa Akhisar · Housing',
      title: 'A house, from shell to interiors',
      text: 'We handled everything from the shell and roof to underfloor heating, kitchen and bathroom.',
      points: ['Shell and roof', 'Underfloor heating and plumbing', 'Kitchen and bathroom', 'Garden and landscaping'],
    },
    sivas: {
      tag: 'Sivas · Livestock',
      title: 'Livestock farm, from foundations to steel barns',
      text: 'In 2019 we built a livestock farm in Sivas, from the foundation concrete to the steel-frame barns and the farm building.',
      points: ['Foundations and site preparation', 'Steel-frame barns', 'Block walls and concrete floors', 'Farm building'],
    },
  },
  services: {
    eyebrow: 'What we do',
    title: 'At every step of the project',
    lead: 'From a small renovation to a facility abroad.',
    items: [
      { title: 'Turnkey projects', text: 'Land, permits, construction and handover: one point of contact.' },
      { title: 'Renovation', text: 'We bring old buildings to a new use and to today\'s comfort.' },
      { title: 'Building services and interiors', text: 'Underfloor heating, wet areas, kitchens and lighting.' },
      { title: 'Crews and site', text: 'With the group\'s Human Resources unit we put together the builders and the crew.' },
    ],
  },
  captions: {
    'somali-hastane-deniz': 'Hospital construction on the coast, Somalia',
    'somali-kalip-deniz': 'Foundation formwork and rebar',
    'somali-vinc': 'Lifting materials by crane',
    'somali-saha-kosullari': 'Tough conditions on site',
    'somali-hastane-bina': 'Hospital building with the shell complete',
    'somali-sondaj': 'Soil drilling',
    'somali-temel-ekip': 'Foundation work with a local crew',
    'somali-perde-duvar': 'Shear walls and column starters',
    'somali-kolon-dokum': 'Pouring column concrete',
    'somali-karkas': 'The concrete frame going up',
    'somali-cephe': 'Facade with the walls built',
    'somali-koridor': 'Hospital corridor, interior works',
    'somali-proje-toplantisi': 'Project meeting on site',
    'florya-once': 'Florya: the building before renovation',
    'florya-sonra': 'Florya: the school after renovation',
    'florya-havuz': 'School pool',
    'florya-yemekhane': 'Dining hall',
    'florya-bilgisayar': 'Computer room',
    'florya-sinema': 'Cinema room',
    'florya-trafik-bahcesi': 'Road-safety garden',
    'akhisar-tadilat': 'Akhisar: renovation under way',
    'akhisar-kaba-insaat': 'Shell construction',
    'akhisar-yerden-isitma': 'Underfloor heating',
    'akhisar-cati': 'Roof tiling',
    'akhisar-ev': 'The finished house and garden',
    'akhisar-salon': 'Living room with a view',
    'akhisar-mutfak': 'Kitchen',
    'akhisar-banyo': 'Bathroom',
    'sivas-celik-cati': 'Sivas: steel barn frame',
    'sivas-temel-beton': 'Pouring the foundation concrete',
    'sivas-saha': 'The farm site',
    'sivas-celik-montaj': 'Steel erection with a crane',
    'sivas-ahir-iskelet': 'Barn frame and concrete floor',
    'sivas-konstruksiyon': 'Steel structure',
    'sivas-is-makinesi': 'Machinery and materials',
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Request a quote',
    lead: 'Tell us briefly about your project; we will get back to you.',
    type: 'Project type', typePh: 'e.g. renovation, house, school, health facility',
    place: 'Location', placePh: 'e.g. Istanbul, Skopje',
    timing: 'Timing', timingPh: 'e.g. spring 2027',
    name: 'Full name / Company', email: 'Email', phone: 'Phone', notes: 'Your note',
    submit: 'Send', submitting: 'Sending…',
    successTitle: 'Request received', successText: 'We will get back to you shortly.',
    error: 'Your request could not be sent. Please try again or email us.',
    direct: 'Direct contact',
  },
};

const mk: InsaatCopy = {
  metaTitle: 'Panova градежништво — до клуч, и во тешки услови',
  metaDesc: 'Болница во Сомалија, реновирање училиште во Флорја, Истанбул, реновирање куќа во Акхисар. Водење проекти од земјиште до предавање, реновирање и екипи.',
  hero: {
    eyebrow: 'Panova градежништво',
    title: 'Градиме и во тешки услови.',
    lead: 'Во Сомалија водевме проект за болница од купување на земјиштето до предавање на клучот; целосно реновиравме училишни згради во Истанбул и стара куќа во Акхисар ја доведовме до денешен комфор.',
    cta: 'Побарајте понуда',
    ctaSecondary: 'Погледнете ги проектите',
    facts: [
      { value: 'Сомалија', label: 'болница, до клуч' },
      { value: 'Флорја', label: 'реновирање училиште' },
      { value: 'Башакшехир', label: 'изградба училиштен кампус' },
      { value: 'Акхисар', label: 'реновирање куќа' },
    ],
  },
  nav: { projects: 'Проекти', services: 'Што правиме', contact: 'Понуда' },
  harsh: {
    eyebrow: 'Искуство на терен',
    title: 'Таму каде што материјалот, водата и екипата тешко се наоѓаат',
    text: 'Во Сомалија носевме материјал од далеку, обучувавме локални мајстори на градилиштето и работата ја завршивме. Во тешки услови наоѓаме решенија и ја постигнуваме целта; со организирање на локалното население постигнуваме добри резултати со најниски трошоци.',
  },
  projects: {
    eyebrow: 'Проекти',
    title: 'Нашата работа',
    lead: 'Фотографиите се од нашите градилишта.',
    somali: {
      tag: 'Сомалија · Здравство',
      title: 'Болница, од земјиште до клуч',
      text: 'Со поддршка од хуманитарна организација го водевме целиот процес, од купување на земјиштето до предавање. Денес е една од најпосетуваните болници во регионот.',
      points: ['Земјиште и дозволи', 'Армиранобетонска конструкција', 'Обука на локални екипи', 'Предавање до клуч'],
    },
    florya: {
      tag: 'Истанбул Флорја · Образование',
      title: 'Училиштна зграда, целосно реновирана',
      text: 'Станбена зграда ја претворивме во училиште: базен, трпезарија, компјутерска училница, кино сала и градина за сообраќајна едукација.',
      points: ['Реновирање за нова намена', 'Санитарни простории и базен', 'Ентериер прилагоден за деца', 'Уредување на дворот'],
      before: 'Пред',
      after: 'Потоа',
    },
    akhisar: {
      tag: 'Маниса Акхисар · Домување',
      title: 'Куќа, од груба градба до ентериер',
      text: 'Ги водевме сите работи, од грубата градба и покривот до подното греење, кујната и бањата.',
      points: ['Груба градба и покрив', 'Подно греење и инсталации', 'Кујна и бања', 'Двор и озеленување'],
    },
    sivas: {
      tag: 'Сивас · Сточарство',
      title: 'Сточарска фарма, од темели до челични штали',
      text: 'Во 2019 година изградивме сточарска фарма во Сивас, од бетонските темели до челичните штали и зградата на фармата.',
      points: ['Темели и подготовка на теренот', 'Челични штали', 'Ѕидови од блокови и бетонски подови', 'Зграда на фармата'],
    },
  },
  services: {
    eyebrow: 'Што правиме',
    title: 'Во секој чекор од проектот',
    lead: 'Од мало реновирање до објект во странство.',
    items: [
      { title: 'Проекти до клуч', text: 'Земјиште, дозволи, градба и предавање: еден соговорник.' },
      { title: 'Реновирање', text: 'Старите згради ги носиме до нова намена и денешен комфор.' },
      { title: 'Инсталации и ентериер', text: 'Подно греење, санитарни простории, кујни и осветлување.' },
      { title: 'Екипи и градилиште', text: 'Со одделот за човечки ресурси на групата ги обезбедуваме мајсторите и екипата.' },
    ],
  },
  captions: {
    'somali-hastane-deniz': 'Изградба на болница на брегот, Сомалија',
    'somali-kalip-deniz': 'Оплата и арматура за темелот',
    'somali-vinc': 'Пренесување материјал со кран',
    'somali-saha-kosullari': 'Тешки услови на терен',
    'somali-hastane-bina': 'Зграда на болницата со завршена груба градба',
    'somali-sondaj': 'Геомеханичко дупчење',
    'somali-temel-ekip': 'Работа на темелите со локална екипа',
    'somali-perde-duvar': 'Ѕидни платна и арматура за столбови',
    'somali-kolon-dokum': 'Бетонирање столбови',
    'somali-karkas': 'Армиранобетонската конструкција расте',
    'somali-cephe': 'Фасада со ѕидани ѕидови',
    'somali-koridor': 'Ходник на болницата, внатрешни работи',
    'somali-proje-toplantisi': 'Состанок за проектот на градилиштето',
    'florya-once': 'Флорја: зградата пред реновирањето',
    'florya-sonra': 'Флорја: училиштето по реновирањето',
    'florya-havuz': 'Училиштен базен',
    'florya-yemekhane': 'Трпезарија',
    'florya-bilgisayar': 'Компјутерска училница',
    'florya-sinema': 'Кино сала',
    'florya-trafik-bahcesi': 'Градина за сообраќајна едукација',
    'akhisar-tadilat': 'Акхисар: реновирањето е во тек',
    'akhisar-kaba-insaat': 'Груба градба',
    'akhisar-yerden-isitma': 'Подно греење',
    'akhisar-cati': 'Покривање на покривот',
    'akhisar-ev': 'Завршената куќа и дворот',
    'akhisar-salon': 'Дневна соба со поглед',
    'akhisar-mutfak': 'Кујна',
    'akhisar-banyo': 'Бања',
    'sivas-celik-cati': 'Сивас: челична конструкција на штала',
    'sivas-temel-beton': 'Леење бетон за темели',
    'sivas-saha': 'Теренот на фармата',
    'sivas-celik-montaj': 'Монтажа на челик со кран',
    'sivas-ahir-iskelet': 'Конструкција на штала и бетонски под',
    'sivas-konstruksiyon': 'Челична конструкција',
    'sivas-is-makinesi': 'Градежна машина и материјал',
  },
  contact: {
    eyebrow: 'Контакт',
    title: 'Побарајте понуда',
    lead: 'Накратко опишете го вашиот проект; ќе ви се јавиме.',
    type: 'Вид на проект', typePh: 'пр. реновирање, куќа, училиште, здравствен објект',
    place: 'Локација', placePh: 'пр. Истанбул, Скопје',
    timing: 'Време', timingPh: 'пр. пролет 2027',
    name: 'Име и презиме / Фирма', email: 'Е-пошта', phone: 'Телефон', notes: 'Ваша порака',
    submit: 'Испрати', submitting: 'Се испраќа…',
    successTitle: 'Барањето е примено', successText: 'Наскоро ќе ви се јавиме.',
    error: 'Барањето не може да се испрати. Обидете се повторно или пишете ни по е-пошта.',
    direct: 'Директен контакт',
  },
};

export const insaatCopy: Record<Language, InsaatCopy> = { tr, en, mk, sq: en, ar: en };
