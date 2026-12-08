// Ünite (konu başlığı) tanımları. Yeni bir ünite eklemek için bu listeye bir öğe ekleyin
// ve src/content/lessons/<unite-slug>/ altına MDX dersleri oluşturun.
export type Track = 'lise' | 'universite' | 'ortak';

export interface Unit {
  slug: string;
  title: string;
  description: string;
  icon: string;
  level: 'Lise' | 'Üniversite' | 'Lise & Üniversite';
  track: Track;
  curriculumTag: string; // ör. "TYT · 9. Sınıf" veya "Üniversite · Fizik I"
  color: string;
}

export const units: Unit[] = [
  {
    slug: 'madde-ve-ozellikleri',
    title: 'Madde ve Özellikleri',
    description:
      'Özkütle karışımları, suyun ince boruda tırmanışı (kılcallık) ve dev canlıların neden dev kemiklere ihtiyaç duyduğu.',
    icon: '🧪',
    level: 'Lise',
    track: 'lise',
    curriculumTag: 'TYT · 9. Sınıf',
    color: '#099268',
  },
  {
    slug: 'isi-ve-sicaklik',
    title: 'Isı, Sıcaklık ve Genleşme',
    description:
      'Buz erirken sıcaklık neden sabit kalır, tren raylarında neden boşluk bırakılır? Özısı, hâl değişimi ve genleşme.',
    icon: '🌡️',
    level: 'Lise',
    track: 'lise',
    curriculumTag: 'TYT · 9. Sınıf',
    color: '#f76707',
  },
  {
    slug: 'kinematik',
    title: 'Kinematik (Hareket)',
    description:
      'Cisimlerin nasıl hareket ettiğini konum, hız ve ivme kavramlarıyla tanımlamayı öğren.',
    icon: '🏃',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Fizik I',
    color: '#3b5bdb',
  },
  {
    slug: 'newton-yasalari',
    title: 'Newton’un Hareket Yasaları',
    description:
      'Kuvvet nedir, cisimler neden hızlanır veya yavaşlar? Dinamiğin temelini oluşturan üç yasa.',
    icon: '🍎',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Fizik I',
    color: '#e8590c',
  },
  {
    slug: 'is-ve-enerji',
    title: 'İş, Enerji ve Güç',
    description:
      'Enerjinin biçimleri, iş–enerji teoremi ve evrenin en güçlü ilkelerinden biri: enerjinin korunumu.',
    icon: '⚡',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Fizik I',
    color: '#2b8a3e',
  },
  {
    slug: 'momentum',
    title: 'Momentum ve Çarpışmalar',
    description:
      'Hava yastıkları nasıl hayat kurtarır? İtme, momentumun korunumu, geri tepme ve çarpışmalar.',
    icon: '🎱',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizik I',
    color: '#9c36b5',
  },
  {
    slug: 'dairesel-hareket',
    title: 'Dairesel Hareket ve Kütle Çekimi',
    description:
      'Virajda arabalar neden savrulur, uydular neden yere düşmez? Merkezcil kuvvet ve yörünge fiziği.',
    icon: '🛰️',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizik I',
    color: '#0c8599',
  },
  {
    slug: 'donme-ve-tork',
    title: 'Dönme Hareketi ve Tork',
    description:
      'Kapı kolu neden menteşeden uzakta, buz patencisi kollarını kapatınca neden hızlanır? Tork ve açısal momentum.',
    icon: '⚖️',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizik I',
    color: '#5f3dc4',
  },
  {
    slug: 'akiskanlar',
    title: 'Akışkanlar Mekaniği',
    description:
      'Dev çelik gemiler neden batmaz, uçaklar nasıl uçar? Pascal prensibi, Arşimet ve Bernoulli yasası.',
    icon: '💧',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT · Fizik I',
    color: '#1098ad',
  },
  {
    slug: 'harmonik-hareket',
    title: 'Basit Harmonik Hareket ve Rezonans',
    description:
      'Salıncağı ne zaman itmeli, rüzgâr bir köprüyü nasıl yıkar? Salınımlar, sarkaçlar ve rezonans.',
    icon: '〰️',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizik I',
    color: '#ae3ec9',
  },
  {
    slug: 'elektrik',
    title: 'Elektrik ve Devreler',
    description:
      'Yükler birbirini uzaktan nasıl iter? Elektrik alanı, Ohm yasası ve seri–paralel devreler.',
    icon: '🔌',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Fizik II',
    color: '#d9480f',
  },
  {
    slug: 'manyetizma',
    title: 'Manyetizma ve İndüksiyon',
    description:
      'Parçacık hızlandırıcıları, elektrik motorları ve santraller nasıl çalışır? Lorentz kuvveti ve Faraday yasası.',
    icon: '🧲',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizik II',
    color: '#c2255c',
  },
  {
    slug: 'alternatif-akim',
    title: 'Sığaçlar, Alternatif Akım ve EM Dalgalar',
    description:
      'Telefon şarjı 220 V’u 5 V’a nasıl düşürür, Wi-Fi sinyali boşlukta nasıl yayılır? Sığaçlar, AC ve Maxwell.',
    icon: '📡',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizik II',
    color: '#7048e8',
  },
  {
    slug: 'dalgalar-ve-optik',
    title: 'Dalgalar ve Optik',
    description:
      'Ambulans sireni neden incelir, fiber optik ışığı nasıl hapseder? Dalgalar, Doppler ve kırılma.',
    icon: '🌊',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Fizik II',
    color: '#1971c2',
  },
  {
    slug: 'geometrik-optik',
    title: 'Geometrik Optik: Aynalar ve Mercekler',
    description:
      'Kaşığın içi neden görüntünü ters çevirir, gözlük miyopu nasıl düzeltir? Çukur ayna, mercek ve insan gözü.',
    icon: '🔍',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'TYT / AYT · Fizik II',
    color: '#0b7285',
  },
  {
    slug: 'dalga-optigi',
    title: 'Dalga Optiği: Girişim, Kırınım ve Polarizasyon',
    description:
      'Işık nasıl karanlık şeritler oluşturur, güneş gözlüğü parlamayı nasıl keser? Young deneyi, kırınım ve Malus yasası.',
    icon: '🌈',
    level: 'Lise & Üniversite',
    track: 'ortak',
    curriculumTag: 'AYT · Fizik II',
    color: '#862e9c',
  },
  {
    slug: 'termodinamik-modern',
    title: 'Termodinamik ve Modern Fizik',
    description:
      'Sıcaklık aslında nedir, motorlar neden %100 verimli olamaz ve ışık nasıl elektron koparır? Gazlar, Carnot ve fotonlar.',
    icon: '🔥',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'AYT · Fizik II / Modern',
    color: '#e67700',
  },
  {
    slug: 'ozel-gorelilik',
    title: 'Özel Görelilik',
    description:
      'Işık hızına yaklaşınca zaman neden yavaşlar, boy neden kısalır? Einstein’ın ışık saati ve E = mc².',
    icon: '🚀',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Modern Fizik',
    color: '#364fc7',
  },
  {
    slug: 'kuantum',
    title: 'Kuantum Mekaniğine Giriş',
    description:
      'Elektronlar neden hem parçacık hem dalgadır? de Broglie, Heisenberg belirsizliği ve enerji seviyeleri.',
    icon: '⚛️',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Kuantum Fiziği',
    color: '#6741d9',
  },
  {
    slug: 'nukleer-fizik',
    title: 'Nükleer Fizik ve Radyoaktivite',
    description:
      'Atom çekirdeğini bir arada ne tutar? Yarı ömür, bağlanma enerjisi, fisyon zinciri ve yıldızlardaki füzyon.',
    icon: '☢️',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'AYT · Modern / Nükleer',
    color: '#2f9e44',
  },
  {
    slug: 'astrofizik',
    title: 'Astrofizik ve Kozmoloji',
    description:
      'Yıldızlar nasıl doğup ölür, kara delikler ve genişleyen evren nasıl ölçülür? Kepler, H–R diyagramı ve Hubble yasası.',
    icon: '🌌',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Astrofizik',
    color: '#1864ab',
  },
  {
    slug: 'yari-iletkenler',
    title: 'Katıhâl Fiziği ve Yarı İletkenler',
    description:
      'Mikroçipler, LED ekranlar ve havada süzülen süperiletken trenler nasıl çalışır? Bant teorisi, p–n diyot ve Meissner.',
    icon: '💻',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'AYT · Katıhâl / Elektronik',
    color: '#0ca678',
  },
  {
    slug: 'parcacik-fizigi',
    title: 'Parçacık Fiziği ve Standart Model',
    description:
      'Proton ve nötronun içinde ne var? Kuarklar, 4 temel kuvvetin aracı bozonları, CERN çarpıştırıcısı ve Higgs alanı.',
    icon: '🧬',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'AYT · Parçacık Fiziği',
    color: '#a61e4d',
  },
  {
    slug: 'genel-gorelilik',
    title: 'Genel Görelilik ve Kütle Çekim Dalgaları',
    description:
      'Kütle uzay-zamanı nasıl büker, kara delik yanında zaman neden yavaşlar? Eşdeğerlik ilkesi, ışık bükülmesi ve LIGO.',
    icon: '🕳️',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · Genel Görelilik',
    color: '#1c2541',
  },
  {
    slug: 'kaos-ve-entropi',
    title: 'Kaos Teorisi ve İstatistiksel Entropi',
    description:
      'Zamanın oku neden geriye akmaz ve bir kelebeğin kanat çırpışı fırtına başlatır mı? Boltzmann entropisi ve çift sarkaç.',
    icon: '🦋',
    level: 'Üniversite',
    track: 'universite',
    curriculumTag: 'Üniversite · İleri Fizik',
    color: '#d6336c',
  },
];

export const getUnit = (slug: string) => units.find((u) => u.slug === slug);
