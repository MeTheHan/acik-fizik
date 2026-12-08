// Açık Fizik — v2 SAT Tarzı Prosedürel, Görsel & Teşhisli Fizik Sınav Motoru
// • 69 yaratıcı parametrik jeneratör (23 ünite × 3 özgün soru tipi — grafik okuma dâhil)
// • Her yanlış şıkta Kişiselleştirilmiş Hata Teşhisi (Diagnostic Distractors)
// • Anlık sayılara göre çizilen Dinamik SVG Diyagramlar (examDiagrams.ts)
// • IRT-benzeri Adaptif Yetenek Tahmini (theta) + SAT 200–800 Puanlama & Rütbe Sistemi
// • KaTeX matematik desteği ($...$) + Deterministik Mulberry32 PRNG (Sınav Kodu paylaşımı)

import type { DiagramSpec } from './examDiagrams';

export type Difficulty = 1 | 2 | 3; // 1: Temel, 2: Orta, 3: İleri

export interface Choice {
  text: string;
  diagnosis: string; // Yanlış şıkkı seçerse öğrenciye gösterilen özel hata teşhisi
}

export interface GeneratedQuestion {
  id: string;
  unit: string;
  unitTitle: string;
  lessonId: string;
  difficulty: Difficulty;
  tag: string;
  prompt: string;
  hint: string;
  diagram?: DiagramSpec;
  choices: Choice[]; // 4 şık
  answer: number; // 0..3
  steps: string[]; // Bu sorunun kendi sayılarıyla adım adım özel çözümü
  mistakeNote: string;
}

export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = seed >>> 0 || 1;
  }
  next(): number {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}

export function hashSeed(code: string): number {
  let h = 2166136261;
  for (let i = 0; i < code.length; i++) {
    h ^= code.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function randomSeedCode(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return `AF-${letters[Math.floor(Math.random() * letters.length)]}${letters[Math.floor(Math.random() * letters.length)]}${n}`;
}

const fmt = (n: number, d = 1) => {
  const clean = Math.abs(n) < 1e-9 ? 0 : n;
  return Number(clean.toFixed(d)).toString().replace('.', ',');
};

type Distractor = { val: number; diag: string };

/** Doğru cevabı ve teşhisli çeldiricileri benzersiz 4 şık hâline getirip karıştırır. */
function packChoices(
  rng: Rng,
  correctVal: number,
  distractors: Distractor[],
  unit: string,
  digits = 1,
): { choices: Choice[]; answer: number } {
  const u = unit ? ` ${unit}` : '';
  const correctStr = fmt(correctVal, digits) + u;
  const seen = new Set<string>([correctStr]);
  const wrongs: Choice[] = [];

  for (const d of distractors) {
    if (!Number.isFinite(d.val) || (d.val < 0 && correctVal >= 0)) continue;
    const s = fmt(d.val, digits) + u;
    if (!seen.has(s)) {
      seen.add(s);
      wrongs.push({ text: s, diagnosis: d.diag });
    }
    if (wrongs.length === 3) break;
  }
  const fallbacks = [0.5, 2, 1.5, 0.25, 3, 1.25];
  for (const m of fallbacks) {
    if (wrongs.length === 3) break;
    const cand = correctVal === 0 ? m * 10 : correctVal * m;
    const s = fmt(cand, digits) + u;
    if (!seen.has(s)) {
      seen.add(s);
      wrongs.push({ text: s, diagnosis: 'İşlem katsayısında veya formül adımında bir çarpım/bölüm kayması yaptın.' });
    }
  }
  const correctChoice: Choice = { text: correctStr, diagnosis: 'Doğru akıl yürütme ve işlem!' };
  const all = rng.shuffle([correctChoice, ...wrongs.slice(0, 3)]);
  return { choices: all, answer: all.indexOf(correctChoice) };
}

type Generator = {
  id: string;
  unit: string;
  unitTitle: string;
  lessonId: string;
  difficulty: Difficulty;
  build: (rng: Rng) => Omit<GeneratedQuestion, 'id' | 'unit' | 'unitTitle' | 'lessonId' | 'difficulty'>;
};

// ============================================================================
// 75 YARATICI PARAMETRİK SORU JENERATÖRÜ (25 ÜNİTE × 3 ÖZGÜN TİP)
// ============================================================================
export const GENERATORS: Generator[] = [
  // ======================== 1. KİNEMATİK ========================
  {
    id: 'kin-vt-area',
    unit: 'kinematik',
    unitTitle: 'Kinematik',
    lessonId: 'kinematik/02-ivme',
    difficulty: 1,
    build: (rng) => {
      const t1 = rng.pick([4, 6, 8]);
      const tConst = rng.pick([4, 6, 8]);
      const t2 = t1 + tConst;
      const vMax = rng.pick([10, 15, 20, 25]);
      const areaTri = 0.5 * t1 * vMax;
      const areaRect = tConst * vMax;
      const total = areaTri + areaRect;
      const { choices, answer } = packChoices(
        rng,
        total,
        [
          { val: vMax * t2, diag: 'Tüm grafiği dikdörtgen gibi ($v_{\\text{maks}} \\cdot t_2$) çarptın; ilk bölüm bir üçgendir!' },
          { val: 0.5 * vMax * t2, diag: 'Tüm grafiği üçgen alanı gibi böldün; ikinci bölüm sabit hızlı dikdörtgendir.' },
          { val: areaRect, diag: 'Yalnızca sabit hızlı dikdörtgen kısmını hesapladın, hızlanma üçgenini eklemeyi unuttun.' },
          { val: vMax / t1, diag: 'Alan (yer değiştirme) yerine ilk aralığın eğimini (ivmeyi) buldun!' },
        ],
        'm',
        0,
      );
      return {
        tag: 'Grafik Okuma (v–t Alanı)',
        diagram: { type: 'vt-graph', t1, t2, vMax },
        prompt: `Hız–zaman ($v$–$t$) grafiği verilen bir metro treni, durgun hâlden başlayıp $t = ${t1}\\ \\text{s}$'de $${vMax}\\ \\text{m/s}$ hıza ulaşıyor ve $t = ${t2}\\ \\text{s}$'ye kadar bu hızla gidiyor. Trenin $0$–$${t2}\\ \\text{s}$ arasındaki toplam yer değiştirmesi kaç metredir?`,
        hint: '$v$–$t$ grafiğinin altında kalan alan (üçgen + dikdörtgen) yer değiştirmeyi verir.',
        choices,
        answer,
        steps: [
          `$v$–$t$ grafiğinin altındaki alan yer değiştirmeyi verir. Alanı üçgen + dikdörtgen diye ikiye böl.`,
          `Hızlanma üçgeni ($0$–$${t1}\\ \\text{s}$): $A_1 = \\frac{1}{2} \\cdot ${t1} \\cdot ${vMax} = ${areaTri}\\ \\text{m}$.`,
          `Sabit hız dikdörtgeni ($${t1}$–$${t2}\\ \\text{s}$): $A_2 = (${t2} - ${t1}) \\cdot ${vMax} = ${tConst} \\cdot ${vMax} = ${areaRect}\\ \\text{m}$.`,
          `Toplam yer değiştirme: $\\Delta x = ${areaTri} + ${areaRect} = ${total}\\ \\text{m}$.`,
        ],
        mistakeNote: '$v$–$t$ grafiğinin eğimi ivmeyi, altındaki alan yer değiştirmeyi verir.',
      };
    },
  },
  {
    id: 'kin-brake-kmsa',
    unit: 'kinematik',
    unitTitle: 'Kinematik',
    lessonId: 'kinematik/02-ivme',
    difficulty: 2,
    build: (rng) => {
      const vehicle = rng.pick(['elektrikli otomobil', 'hızlı tren', 'otobüs', 'kargo aracı']);
      const vMs = rng.pick([15, 20, 25, 30]);
      const vKm = Math.round(vMs * 3.6);
      const a = rng.pick([2, 4, 5]);
      const d = (vMs * vMs) / (2 * a);
      const { choices, answer } = packChoices(
        rng,
        d,
        [
          { val: (vKm * vKm) / (2 * a), diag: 'Hızı $\\text{km/sa}$’ten $3{,}6$’ya bölüp $\\text{m/s}$’ye çevirmeyi unuttun!' },
          { val: vMs / a, diag: 'Durma mesafesi yerine durma süresini ($t = v_0/a$) buldun!' },
          { val: d * 2, diag: '$v^2 = 2a\\Delta x$ denklemindeki $2$ katsayısına bölmeyi unuttun.' },
          { val: d / 2, diag: 'Gereksiz bir $1/2$ çarpanı daha uyguladın.' },
        ],
        'm',
        1,
      );
      return {
        tag: 'Fren Mesafesi & Birim Dönüşümü',
        prompt: `$${vKm}\\ \\text{km/sa}$ sabit hızla giden bir ${vehicle}, engeli görünce frene basıyor ve $${a}\\ \\text{m/s}^2$ sabit ivmeyle yavaşlayarak duruyor. Araç kaç metrede durur?`,
        hint: 'Önce $\\text{km/sa}$ hızını $3{,}6$’ya bölerek $\\text{m/s}$ yap, sonra $v^2 = v_0^2 + 2a\\Delta x$ kullan.',
        choices,
        answer,
        steps: [
          `Hızı SI birimine çevir: $v_0 = \\dfrac{${vKm}}{3{,}6} = ${vMs}\\ \\text{m/s}$.`,
          `Durduğu için $v = 0$, yavaşladığı için $a = -${a}\\ \\text{m/s}^2$.`,
          `Zamansız hız denklemi: $0 = ${vMs}^2 - 2(${a})\\Delta x \\Rightarrow \\Delta x = \\dfrac{${vMs * vMs}}{${2 * a}} = ${fmt(d, 1)}\\ \\text{m}$.`,
        ],
        mistakeNote: 'En sık hata: $\\text{km/sa}$ hızını $3{,}6$’ya bölüp $\\text{m/s}$’ye çevirmeyi unutmak!',
      };
    },
  },
  {
    id: 'kin-horiz-proj',
    unit: 'kinematik',
    unitTitle: 'Kinematik',
    lessonId: 'kinematik/04-egik-atis',
    difficulty: 3,
    build: (rng) => {
      const t = rng.int(2, 5);
      const h = 5 * t * t;
      const vx = rng.pick([10, 15, 20, 25, 30]);
      const x = vx * t;
      const { choices, answer } = packChoices(
        rng,
        x,
        [
          { val: vx * (h / 10), diag: 'Düşme süresini $t = h/g$ sandın; oysa $h = \\frac{1}{2}gt^2 \\Rightarrow t = \\sqrt{2h/g}$!' },
          { val: vx * t * 2, diag: 'Yatay uçuş süresini yanlışlıkla $2t$ ile çarptın (düşey atış simetrisi burada yok).' },
          { val: (vx * t) / 2, diag: 'Yatay harekette hız sabittir; $\\frac{1}{2}$ ile çarpılmaz!' },
        ],
        'm',
        0,
      );
      return {
        tag: 'Yatay Atış (2B Hareket)',
        diagram: { type: 'horiz-proj', h, vx },
        prompt: `$${h}\\ \\text{m}$ yükseklikten yatay olarak $${vx}\\ \\text{m/s}$ sabit hızla uçan bir kargo dronu, yardım paketini serbest bırakıyor ($g = 10\\ \\text{m/s}^2$). Paket bırakıldığı noktanın kaç metre ilerisine düşer?`,
        hint: 'Yatay ve düşey hareket bağımsızdır: önce $h = \\frac{1}{2}gt^2$ ile düşme süresini bul, sonra $x = v_0 t$.',
        choices,
        answer,
        steps: [
          `Düşeyde serbest düşme: $h = \\frac{1}{2}gt^2 \\Rightarrow ${h} = 5t^2 \\Rightarrow t = ${t}\\ \\text{s}$.`,
          `Yatayda kuvvet olmadığı için paket sabit $v_x = ${vx}\\ \\text{m/s}$ hızla ilerler.`,
          `Yatay menzil: $x = v_x \\cdot t = ${vx} \\cdot ${t} = ${x}\\ \\text{m}$.`,
        ],
        mistakeNote: 'Paketin yatay ilk hızı sıfır değildir; bırakıldığı anda dronun yatay hızına sahiptir.',
      };
    },
  },

  // ======================== 2. NEWTON YASALARI ========================
  {
    id: 'new-elevator',
    unit: 'newton-yasalari',
    unitTitle: 'Newton Yasaları',
    lessonId: 'newton-yasalari/02-ikinci-yasa',
    difficulty: 1,
    build: (rng) => {
      const m = rng.pick([50, 60, 70, 80]);
      const a = rng.pick([2, 3, 4]);
      const up = rng.next() > 0.45;
      const g = 10;
      const N = up ? m * (g + a) : m * (g - a);
      const { choices, answer } = packChoices(
        rng,
        N,
        [
          { val: up ? m * (g - a) : m * (g + a), diag: up ? 'Yukarı hızlanırken $g - a$ kullandın; oysa baskül daha fazla iter: $N = m(g + a)$!' : 'Aşağı hızlanırken $g + a$ kullandın; oysa kendini hafif hissedersin: $N = m(g - a)$!' },
          { val: m * g, diag: 'İvmeyi yok sayıp sadece durgun ağırlığı ($mg$) hesapladın.' },
          { val: m * a, diag: 'Sadece net kuvveti ($ma$) buldun; baskül $N = mg \\pm ma$ gösterir!' },
        ],
        'N',
        0,
      );
      return {
        tag: 'Asansör ve Görünür Ağırlık',
        diagram: { type: 'elevator', m, a, up },
        prompt: `$${m}\\ \\text{kg}$ kütleli bir öğrenci, asansör içindeki dijital baskülün üzerinde duruyor ($g = 10\\ \\text{m/s}^2$). Asansör **${up ? 'yukarı' : 'aşağı'} doğru** $${a}\\ \\text{m/s}^2$ ivmeyle hızlanırken baskül kaç Newton gösterir?`,
        hint: 'Baskülün gösterdiği değer normal kuvvettir ($N$). Net kuvvet $N - mg = ma$ (yukarı $+$) denklemini yaz.',
        choices,
        answer,
        steps: [
          `Kişinin gerçek ağırlığı: $mg = ${m} \\cdot 10 = ${m * g}\\ \\text{N}$.`,
          up
            ? `Yukarı hızlanırken $N - mg = ma \\Rightarrow N = m(g + a) = ${m}(10 + ${a}) = ${N}\\ \\text{N}$.`
            : `Aşağı hızlanırken $mg - N = ma \\Rightarrow N = m(g - a) = ${m}(10 - ${a}) = ${N}\\ \\text{N}$.`,
        ],
        mistakeNote: 'Yukarı hızlanırken ağır ($g+a$), aşağı hızlanırken hafif ($g-a$) hissedersin.',
      };
    },
  },
  {
    id: 'new-two-blocks',
    unit: 'newton-yasalari',
    unitTitle: 'Newton Yasaları',
    lessonId: 'newton-yasalari/03-ucuncu-yasa',
    difficulty: 3,
    build: (rng) => {
      const m1 = rng.int(2, 5);
      const m2 = rng.int(3, 7);
      const a = rng.int(2, 5);
      const F = (m1 + m2) * a;
      const T = m1 * a;
      const { choices, answer } = packChoices(
        rng,
        T,
        [
          { val: m2 * a, diag: 'İpin çektiği arkadaki $m_1$ yerine öndeki $m_2$ kütlesiyle çarptın!' },
          { val: F, diag: 'İpin tüm $F$ kuvvetini taşıdığını sandın; $F$’nin bir kısmı öndeki $m_2$’yi ivmelendirir.' },
          { val: F / 2, diag: 'Kütleler farklı olduğu için kuvvet iki kutuya yarı yarıya bölünmez.' },
          { val: a, diag: 'İp gerilmesini değil, sistemin ortak ivmesini ($a$) buldun!' },
        ],
        'N',
        0,
      );
      return {
        tag: 'İple Bağlı Sistemler',
        diagram: { type: 'two-blocks', m1, m2, F },
        prompt: `Sürtünmesiz yatay zeminde hafif bir iple birbirine bağlı $m_1 = ${m1}\\ \\text{kg}$ ve $m_2 = ${m2}\\ \\text{kg}$ kütleli iki kutu, öndeki kutudan $F = ${F}\\ \\text{N}$ yatay kuvvetle çekiliyor. Aradaki ipte oluşan gerilme kuvveti $T$ kaç Newton’dur?`,
        hint: 'Önce tüm sistemin ortak ivmesini $a = F/(m_1 + m_2)$ ile bul, sonra sadece arkadaki $m_1$ kutusuna $T = m_1 a$ uygula.',
        choices,
        answer,
        steps: [
          `Ortak ivme: $a = \\dfrac{F}{m_1 + m_2} = \\dfrac{${F}}{${m1} + ${m2}} = ${a}\\ \\text{m/s}^2$.`,
          `Arkadaki $m_1$ kutusunu yatayda çeken tek kuvvet iptir: $T = m_1 a = ${m1} \\cdot ${a} = ${T}\\ \\text{N}$.`,
        ],
        mistakeNote: 'İp yalnızca arkasında kalan kütleyi çeker ($T = m_{\\text{arka}} \\cdot a$).',
      };
    },
  },
  {
    id: 'new-incline',
    unit: 'newton-yasalari',
    unitTitle: 'Newton Yasaları',
    lessonId: 'newton-yasalari/04-surtunme-ve-egik-duzlem',
    difficulty: 2,
    build: (rng) => {
      const m = rng.pick([2, 4, 5, 10]);
      const mu = rng.pick([0.25, 0.5]);
      const a = 10 * (0.6 - mu * 0.8);
      const { choices, answer } = packChoices(
        rng,
        a,
        [
          { val: 6, diag: 'Sürtünmeyi ihmal edip sadece $g\\sin 37^\\circ$ hesapladın!' },
          { val: 10 * (0.8 - mu * 0.6), diag: '$\\sin 37^\\circ$ ile $\\cos 37^\\circ$ bileşenlerini ters yerleştirdin!' },
          { val: 10 * (0.6 + mu * 0.8), diag: 'Sürtünmeyi kaymaya zıt çıkarmak yerine topladın!' },
          { val: m * a, diag: 'İvmeyi değil, bloğa etki eden net kuvveti ($ma$) buldun!' },
        ],
        'm/s²',
        1,
      );
      return {
        tag: 'Sürtünmeli Eğik Düzlem',
        diagram: { type: 'incline', angle: 37, m, mu },
        prompt: `$${m}\\ \\text{kg}$ kütleli bir blok, yatayla $37^\\circ$ açı yapan sürtünmeli ($\\mu_k = ${fmt(mu, 2)}$) rampadan serbest bırakılıyor. Bloğun kayma ivmesi kaç $\\text{m/s}^2$’dir? ($\\sin 37^\\circ = 0{,}6$; $\\cos 37^\\circ = 0{,}8$; $g = 10\\ \\text{m/s}^2$)`,
        hint: 'Kütleler sadeleşir: $a = g(\\sin\\theta - \\mu_k\\cos\\theta)$.',
        choices,
        answer,
        steps: [
          `Eğime paralel bileşen: $mg\\sin 37^\\circ = ${m * 6}\\ \\text{N}$; Normal kuvvet: $N = mg\\cos 37^\\circ = ${m * 8}\\ \\text{N}$.`,
          `Kinetik sürtünme: $f_k = \\mu_k N = ${fmt(mu, 2)} \\cdot ${m * 8} = ${fmt(mu * m * 8, 1)}\\ \\text{N}$.`,
          `İvme: $a = g(\\sin 37^\\circ - \\mu_k\\cos 37^\\circ) = 10(0{,}6 - ${fmt(mu, 2)} \\cdot 0{,}8) = ${fmt(a, 1)}\\ \\text{m/s}^2$.`,
        ],
        mistakeNote: '$\\theta = 0^\\circ$ testi yap: kaydıran bileşen $mg\\sin\\theta$, bastıran $mg\\cos\\theta$ olmalı.',
      };
    },
  },

  // ======================== 3. İŞ, ENERJİ VE GÜÇ ========================
  {
    id: 'en-fx-graph',
    unit: 'is-ve-enerji',
    unitTitle: 'İş, Enerji ve Güç',
    lessonId: 'is-ve-enerji/01-is',
    difficulty: 2,
    build: (rng) => {
      const f1 = rng.pick([20, 30, 40]);
      const f2 = rng.pick([10, 15, 25]);
      const x1 = rng.pick([3, 4, 5]);
      const dx2 = rng.pick([3, 4, 6]);
      const x2 = x1 + dx2;
      const w1 = f1 * x1, w2 = f2 * dx2, W = w1 + w2;
      const { choices, answer } = packChoices(
        rng,
        W,
        [
          { val: f1 * x1 + f2 * x2, diag: 'İkinci bölgenin genişliğini $x_2 - x_1$ yerine tüm $x_2$ aldın!' },
          { val: f1 * x2, diag: 'Kuvveti tüm yol boyunca $F_1$ sabitmiş gibi çarptın.' },
          { val: Math.abs(w1 - w2), diag: 'İki pozitif alanı toplamak yerine çıkardın.' },
        ],
        'J',
        0,
      );
      return {
        tag: 'Grafik Okuma (F–x Alanı = İş)',
        diagram: { type: 'fx-graph', f1, f2, x1, x2 },
        prompt: `Doğrusal yolda giden bir cisme etki eden kuvvetin konuma göre grafiği verilmiştir. Kuvvetin $0$’dan $${x2}\\ \\text{m}$’ye kadar yaptığı toplam iş kaç Joule’dür?`,
        hint: '$F$–$x$ grafiğinin altında kalan alan yapılan işi verir (iki dikdörtgenin toplamı).',
        choices,
        answer,
        steps: [
          `$F$–$x$ grafiğinin altındaki alan yapılan işi verir.`,
          `1. bölge ($0$–$${x1}\\ \\text{m}$): $W_1 = ${f1} \\cdot ${x1} = ${w1}\\ \\text{J}$.`,
          `2. bölge ($${x1}$–$${x2}\\ \\text{m}$): $W_2 = ${f2} \\cdot (${x2} - ${x1}) = ${f2} \\cdot ${dx2} = ${w2}\\ \\text{J}$.`,
          `Toplam iş: $W = ${w1} + ${w2} = ${W}\\ \\text{J}$.`,
        ],
        mistakeNote: 'İkinci aralığın genişliği $x_2$ değil, $\\Delta x = x_2 - x_1$ kadardır!',
      };
    },
  },
  {
    id: 'en-rollercoaster',
    unit: 'is-ve-enerji',
    unitTitle: 'İş, Enerji ve Güç',
    lessonId: 'is-ve-enerji/03-potansiyel-enerji-ve-korunum',
    difficulty: 3,
    build: (rng) => {
      const v = rng.pick([10, 12, 14, 16, 20]);
      const dh = (v * v) / 20;
      const h2 = rng.pick([5, 8, 10]);
      const h1 = h2 + dh;
      const m = rng.pick([200, 350, 500]);
      const { choices, answer } = packChoices(
        rng,
        v,
        [
          { val: Math.sqrt(20 * h1), diag: 'Yükseklik farkı $(h_1 - h_2)$ yerine doğrudan $h_1$ kullandın!' },
          { val: Math.sqrt(10 * dh), diag: '$v = \\sqrt{2g\\Delta h}$ formülündeki $2$ çarpanını unuttun.' },
          { val: dh, diag: 'Hız yerine yalnızca yükseklik farkını buldun.' },
        ],
        'm/s',
        1,
      );
      return {
        tag: 'Enerjinin Korunumu',
        diagram: { type: 'rollercoaster', h1, h2 },
        prompt: `Sürtünmesiz bir rayda $${m}\\ \\text{kg}$ kütleli vagon, $h_1 = ${fmt(h1, 1)}\\ \\text{m}$ yükseklikten durgun hâlden bırakılıyor. Vagon $h_2 = ${h2}\\ \\text{m}$ yükseklikteki ikinci tepeden geçerken hızı kaç $\\text{m/s}$ olur? ($g = 10\\ \\text{m/s}^2$)`,
        hint: 'Kütle sadeleşir: $mgh_1 = mgh_2 + \\frac{1}{2}mv^2 \\Rightarrow v = \\sqrt{2g(h_1 - h_2)}$.',
        choices,
        answer,
        steps: [
          `Enerji korunumu: $mgh_1 = mgh_2 + \\frac{1}{2}mv^2$ (kütle $m = ${m}\\ \\text{kg}$ sadeleşir!).`,
          `Yükseklik farkı: $\\Delta h = ${fmt(h1, 1)} - ${h2} = ${fmt(dh, 1)}\\ \\text{m}$.`,
          `$v = \\sqrt{2 \\cdot 10 \\cdot ${fmt(dh, 1)}} = \\sqrt{${v * v}} = ${v}\\ \\text{m/s}$.`,
        ],
        mistakeNote: 'Sürtünmesiz rayda hız kütleden bağımsızdır; yalnızca $\\Delta h$ önemlidir.',
      };
    },
  },
  {
    id: 'en-power-crane',
    unit: 'is-ve-enerji',
    unitTitle: 'İş, Enerji ve Güç',
    lessonId: 'is-ve-enerji/04-guc',
    difficulty: 1,
    build: (rng) => {
      const m = rng.pick([100, 200, 300, 400]);
      const h = rng.pick([10, 15, 20]);
      const t = rng.pick([4, 5, 10]);
      const Pkw = (m * 10 * h) / t / 1000;
      const { choices, answer } = packChoices(
        rng,
        Pkw,
        [
          { val: Pkw * t, diag: 'Süreye ($t$) bölmeyi unuttun; bu değer güç değil yapılan iştir ($\\text{kJ}$)!' },
          { val: Pkw * 10, diag: 'Watt’ı kilowatt’a çevirirken basamak kaydırdın ($1\\ \\text{kW} = 1000\\ \\text{W}$).' },
          { val: Pkw / 10, diag: 'Ağırlığı bulurken $g = 10\\ \\text{m/s}^2$ ile çarpmayı unuttun!' },
        ],
        'kW',
        1,
      );
      return {
        tag: 'Mekanik Güç (kW)',
        prompt: `Bir şantiye vinci, $${m}\\ \\text{kg}$ kütleli çelik kirişi $${t}\\ \\text{s}$ içinde sabit hızla $${h}\\ \\text{m}$ yukarı kaldırıyor ($g = 10\\ \\text{m/s}^2$). Vincin mekanik gücü kaç kilowatt ($\\text{kW}$)’tır?`,
        hint: 'Önce $W = mgh$ ile işi bul, sonra $P = W/t$ (Watt) hesaplayıp $1000$’e böl.',
        choices,
        answer,
        steps: [
          `Yapılan iş: $W = mgh = ${m} \\cdot 10 \\cdot ${h} = ${m * 10 * h}\\ \\text{J}$.`,
          `Güç: $P = \\dfrac{W}{t} = \\dfrac{${m * 10 * h}}{${t}} = ${(m * 10 * h) / t}\\ \\text{W} = ${fmt(Pkw, 1)}\\ \\text{kW}$.`,
        ],
        mistakeNote: 'Kilowatt istendiğinde Watt sonucunu $1000$’e bölmeyi unutma.',
      };
    },
  },

  // ======================== 4. MOMENTUM VE ÇARPIŞMALAR ========================
  {
    id: 'mom-ft-graph',
    unit: 'momentum',
    unitTitle: 'Momentum ve Çarpışmalar',
    lessonId: 'momentum/01-momentum-ve-itme',
    difficulty: 1,
    build: (rng) => {
      const fMax = rng.pick([40, 60, 80, 100]);
      const dt = rng.pick([0.2, 0.4, 0.5]);
      const m = rng.pick([2, 4]);
      const J = 0.5 * fMax * dt;
      const v = J / m;
      const { choices, answer } = packChoices(
        rng,
        v,
        [
          { val: (fMax * dt) / m, diag: 'Üçgen alanı ($\\frac{1}{2}F_{\\text{maks}}\\Delta t$) yerine dikdörtgen alanı ($F_{\\text{maks}}\\Delta t$) aldın!' },
          { val: J, diag: 'Hızı değil, itmeyi ($J = \\Delta p$) buldun; kütleye ($m$) bölmeyi unuttun!' },
          { val: v / 2, diag: 'Gereksiz bir $1/2$ çarpanı daha kullandın.' },
        ],
        'm/s',
        1,
      );
      return {
        tag: 'Grafik Okuma (F–t Alanı = İtme)',
        diagram: { type: 'ft-graph', fMax, dtMs: dt },
        prompt: `Sürtünmesiz zeminde durgun hâldeki $${m}\\ \\text{kg}$ kütleli bir cisme etki eden kuvvetin zamana göre grafiği verilmiştir. $${fmt(dt, 1)}\\ \\text{s}$ sonunda cismin hızı kaç $\\text{m/s}$ olur?`,
        hint: '$F$–$t$ üçgeninin alanı itmeyi ($J = \\Delta p = mv$) verir.',
        choices,
        answer,
        steps: [
          `İtme, $F$–$t$ üçgeninin alanıdır: $J = \\frac{1}{2} \\cdot ${fMax} \\cdot ${fmt(dt, 1)} = ${fmt(J, 1)}\\ \\text{N}\\cdot\\text{s}$.`,
          `Durgun hâlden başladığı için $J = m \\cdot v \\Rightarrow v = \\dfrac{${fmt(J, 1)}}{${m}} = ${fmt(v, 1)}\\ \\text{m/s}$.`,
        ],
        mistakeNote: 'Üçgen grafikte tepe kuvveti yerine ortalama kuvvet ($F_{\\text{maks}}/2$) etkilidir.',
      };
    },
  },
  {
    id: 'mom-bounce',
    unit: 'momentum',
    unitTitle: 'Momentum ve Çarpışmalar',
    lessonId: 'momentum/01-momentum-ve-itme',
    difficulty: 3,
    build: (rng) => {
      const m = rng.pick([0.5, 1, 2]);
      const v1 = rng.pick([10, 12, 16, 20]);
      const v2 = rng.pick([6, 8, 10]);
      const dt = rng.pick([0.02, 0.04, 0.05]);
      const dp = m * (v1 + v2);
      const F = dp / dt;
      const { choices, answer } = packChoices(
        rng,
        F,
        [
          { val: (m * Math.abs(v1 - v2)) / dt, diag: 'Top geri sektiği için hızlar zıt yönlüdür! Çıkarmak yerine toplaman ($v_1 + v_2$) gerekirdi.' },
          { val: dp, diag: 'Kuvvet yerine momentum değişimini ($\\Delta p$) buldun; temas süresine ($\\Delta t$) bölmeyi unuttun!' },
          { val: (m * v1) / dt, diag: 'Sadece topun durmasını hesapladın, ters yönde sekmesini eklemedin.' },
        ],
        'N',
        0,
      );
      return {
        tag: 'Geri Sekme ve İtme',
        prompt: `$${fmt(m, 1)}\\ \\text{kg}$ kütleli bir top sert duvara dik olarak $${v1}\\ \\text{m/s}$ hızla çarpıyor ve $${v2}\\ \\text{m/s}$ hızla **ters yönde** geri sekiyor. Temas süresi $${fmt(dt, 2)}\\ \\text{s}$ ise duvarın uyguladığı ortalama kuvvet kaç Newton’dur?`,
        hint: 'Momentum vektöreldir: $v_{\\text{ilk}} = -v_1$, $v_{\\text{son}} = +v_2 \\Rightarrow \\Delta p = m(v_2 - (-v_1))$.',
        choices,
        answer,
        steps: [
          `Geliş yönü ($-$), sekme yönü ($+$): $\\Delta p = ${fmt(m, 1)} \\cdot (${v2} - (-${v1})) = ${fmt(dp, 1)}\\ \\text{kg}\\cdot\\text{m/s}$.`,
          `Ortalama kuvvet: $F = \\dfrac{\\Delta p}{\\Delta t} = \\dfrac{${fmt(dp, 1)}}{${fmt(dt, 2)}} = ${fmt(F, 0)}\\ \\text{N}$.`,
        ],
        mistakeNote: 'Geri sekmede yön değiştiği için hız büyüklükleri çıkarılmaz, toplanır!',
      };
    },
  },
  {
    id: 'mom-inelastic',
    unit: 'momentum',
    unitTitle: 'Momentum ve Çarpışmalar',
    lessonId: 'momentum/03-carpismalar',
    difficulty: 2,
    build: (rng) => {
      const sets = [
        [2, 6, 4, 0, 2],
        [3, 8, 1, 0, 6],
        [4, 9, 2, 0, 6],
        [6, 5, 4, 0, 3],
        [3, 10, 2, 0, 6],
      ];
      const [m1, v1, m2, v2, vO] = rng.pick(sets);
      const { choices, answer } = packChoices(
        rng,
        vO,
        [
          { val: v1 / 2, diag: 'Kütleler farklı olduğu için hız tam yarıya inmez!' },
          { val: (m1 * v1) / m2, diag: 'Toplam kütle ($m_1 + m_2$) yerine yalnızca $m_2$’ye böldün.' },
          { val: v1, diag: 'Momentumun korunduğunu unutup hızın değişmediğini varsaydın.' },
        ],
        'm/s',
        1,
      );
      return {
        tag: 'Yapışan Çarpışma (e = 0)',
        diagram: { type: 'collision', m1, v1, m2, v2, stick: true },
        prompt: `Sürtünmesiz rayda $m_1 = ${m1}\\ \\text{kg}$ kütleli vagon $${v1}\\ \\text{m/s}$ hızla giderken duran $m_2 = ${m2}\\ \\text{kg}$ kütleli vagona çarpıp kenetleniyor. Ortak hız kaç $\\text{m/s}$ olur?`,
        hint: 'Toplam momentum korunur: $m_1 v_1 = (m_1 + m_2) v_{\\text{ortak}}$.',
        choices,
        answer,
        steps: [
          `Momentumun korunumu: $${m1} \\cdot ${v1} + ${m2} \\cdot 0 = (${m1} + ${m2}) v_{\\text{ortak}}$.`,
          `$v_{\\text{ortak}} = \\dfrac{${m1 * v1}}{${m1 + m2}} = ${vO}\\ \\text{m/s}$.`,
        ],
        mistakeNote: 'Yapışan cisimlerde son momentumu mutlaka toplam kütleye ($m_1 + m_2$) böl.',
      };
    },
  },

  // ======================== 5. DAİRESEL HAREKET & KÜTLE ÇEKİMİ ========================
  {
    id: 'cir-centripetal',
    unit: 'dairesel-hareket',
    unitTitle: 'Dairesel Hareket ve Kütle Çekimi',
    lessonId: 'dairesel-hareket/01-duzgun-dairesel-hareket',
    difficulty: 1,
    build: (rng) => {
      const m = rng.pick([2, 3, 4]);
      const v = rng.pick([4, 6, 8, 10]);
      const r = rng.pick([2, 4]);
      const F = (m * v * v) / r;
      const { choices, answer } = packChoices(
        rng,
        F,
        [
          { val: (m * v) / r, diag: '$F_m = mv^2/r$ formülünde hızın karesini ($v^2$) almayı unuttun!' },
          { val: (v * v) / r, diag: 'Kuvvet ($mv^2/r$) yerine sadece merkezcil ivmeyi ($v^2/r$) hesapladın!' },
          { val: m * v * v * r, diag: 'Yarıçapa ($r$) bölmek yerine çarptın!' },
        ],
        'N',
        0,
      );
      return {
        tag: 'Merkezcil Kuvvet',
        prompt: `$${m}\\ \\text{kg}$ kütleli bir cisim, $${r}\\ \\text{m}$ uzunluğundaki bir iple yatay sürtünmesiz düzlemde $${v}\\ \\text{m/s}$ sabit süratle döndürülüyor. İpteki gerilme kuvveti kaç Newton’dur?`,
        hint: 'İp gerilmesi merkezcil kuvveti sağlar: $T = m v^2 / r$.',
        choices,
        answer,
        steps: [
          `Yatay düzlemde merkezcil kuvveti ip gerilmesi sağlar: $T = \\dfrac{mv^2}{r}$.`,
          `$T = \\dfrac{${m} \\cdot ${v}^2}{${r}} = \\dfrac{${m * v * v}}{${r}} = ${F}\\ \\text{N}$.`,
        ],
        mistakeNote: 'Hızın karesini almayı unutmak ($mv/r$) en sık yapılan hatadır.',
      };
    },
  },
  {
    id: 'cir-turn-vmax',
    unit: 'dairesel-hareket',
    unitTitle: 'Dairesel Hareket ve Kütle Çekimi',
    lessonId: 'dairesel-hareket/02-merkezcil-kuvvet-ve-virajlar',
    difficulty: 3,
    build: (rng) => {
      const p = rng.pick([
        { mu: 0.8, r: 50, v: 20 },
        { mu: 0.5, r: 80, v: 20 },
        { mu: 0.25, r: 90, v: 15 },
        { mu: 0.4, r: 40, v: 12.6 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        p.v,
        [
          { val: p.mu * 10 * p.r, diag: '$v_{\\text{maks}} = \\sqrt{\\mu_s g r}$ formülünde karekök almayı unuttun ($v^2$ bıraktın)!' },
          { val: Math.sqrt(10 * p.r), diag: 'Sürtünme katsayısı $\\mu_s$ ile çarpmayı unuttun!' },
          { val: p.v / 2, diag: 'Gereksiz bir $1/2$ faktörü kullandın.' },
        ],
        'm/s',
        1,
      );
      return {
        tag: 'Güvenli Viraj Hızı',
        prompt: `Yarıçapı $r = ${p.r}\\ \\text{m}$ olan yatay bir virajda lastik–asfalt statik sürtünme katsayısı $\\mu_s = ${fmt(p.mu, 2)}$’dir ($g = 10\\ \\text{m/s}^2$). Savrulmadan dönülebilecek en büyük hız kaç $\\text{m/s}$’dir?`,
        hint: '$mv^2/r \\le \\mu_s mg \\Rightarrow v_{\\text{maks}} = \\sqrt{\\mu_s g r}$.',
        choices,
        answer,
        steps: [
          `Kütleler sadeleşir: $v_{\\text{maks}} = \\sqrt{\\mu_s \\cdot g \\cdot r}$.`,
          `$v_{\\text{maks}} = \\sqrt{${fmt(p.mu, 2)} \\cdot 10 \\cdot ${p.r}} = \\sqrt{${Math.round(p.mu * 10 * p.r)}} \\approx ${fmt(p.v, 1)}\\ \\text{m/s}$.`,
        ],
        mistakeNote: 'Güvenli viraj hızı aracın kütlesinden bağımsızdır.',
      };
    },
  },
  {
    id: 'cir-gravity',
    unit: 'dairesel-hareket',
    unitTitle: 'Dairesel Hareket ve Kütle Çekimi',
    lessonId: 'dairesel-hareket/03-evrensel-kutle-cekimi-ve-yorungeler',
    difficulty: 2,
    build: (rng) => {
      const k = rng.pick([2, 3, 4]);
      const F2 = rng.pick([50, 100, 120, 200]);
      const F1 = F2 * k * k;
      const { choices, answer } = packChoices(
        rng,
        F2,
        [
          { val: F1 / k, diag: 'Ters kare ($1/r^2$) yerine sadece $1/r$’ye böldün!' },
          { val: F1 * k, diag: 'Uzaklaştıkça çekim kuvveti artmaz, azalır!' },
          { val: F1 / (2 * k), diag: '$k^2$ yerine $2k$’ye böldün.' },
        ],
        'N',
        0,
      );
      return {
        tag: 'Evrensel Kütle Çekimi (1/r²)',
        diagram: { type: 'orbit', k, F1 },
        prompt: `Dünya yüzeyinde ($r = R$) ağırlığı $${F1}\\ \\text{N}$ olan bir uydu, Dünya merkezinden $r = ${k}R$ uzaklıktaki yörüngeye çıkarılıyor. Bu yörüngede uyduya etki eden çekim kuvveti kaç Newton olur?`,
        hint: 'Kütle çekimi uzaklığın karesiyle ters orantılıdır: $F \\propto 1/r^2$.',
        choices,
        answer,
        steps: [
          `Uzaklık $R$’den $${k}R$’ye ($${k}$ katına) çıktığında kuvvet $${k}^2 = ${k * k}$ kat azalır.`,
          `$F' = \\dfrac{${F1}}{${k * k}} = ${F2}\\ \\text{N}$.`,
        ],
        mistakeNote: 'Ters kare yasasında uzaklık $k$ katına çıkınca kuvvet $k^2$ kat azalır.',
      };
    },
  },

  // ======================== 6. ELEKTRİK VE DEVRELER ========================
  {
    id: 'el-ohm-power',
    unit: 'elektrik',
    unitTitle: 'Elektrik ve Devreler',
    lessonId: 'elektrik/02-ohm-yasasi-ve-devreler',
    difficulty: 1,
    build: (rng) => {
      const I = rng.int(2, 6);
      const R = rng.pick([3, 4, 5, 6, 8]);
      const V = I * R;
      const P = V * I;
      const { choices, answer } = packChoices(
        rng,
        P,
        [
          { val: V * R, diag: '$P = V^2/R$ yerine yanlışlıkla $V \\cdot R$ çarptın!' },
          { val: I, diag: 'Güç (Watt) yerine devreden geçen akımı ($I = V/R$) buldun.' },
          { val: P / 2, diag: 'Kinetik enerjideki gibi $1/2$ ile çarptın; elektriksel güç doğrudan $P = VI$’dır.' },
        ],
        'W',
        0,
      );
      return {
        tag: 'Ohm Yasası & Güç',
        prompt: `Uçlarına $${V}\\ \\text{V}$ gerilim uygulanan $${R}\\ \\Omega$ dirençli bir ısıtıcı telin harcadığı elektriksel güç kaç Watt’tır?`,
        hint: 'Önce $I = V/R$ ile akımı bul, sonra $P = V \\cdot I$ hesapla.',
        choices,
        answer,
        steps: [
          `Ohm Yasası: $I = \\dfrac{V}{R} = \\dfrac{${V}}{${R}} = ${I}\\ \\text{A}$.`,
          `Elektriksel güç: $P = V \\cdot I = ${V} \\cdot ${I} = ${P}\\ \\text{W}$.`,
        ],
        mistakeNote: 'Güç formülleri: $P = VI = I^2R = V^2/R$.',
      };
    },
  },
  {
    id: 'el-series-vdrop',
    unit: 'elektrik',
    unitTitle: 'Elektrik ve Devreler',
    lessonId: 'elektrik/03-seri-ve-paralel-devreler',
    difficulty: 2,
    build: (rng) => {
      const R1 = rng.pick([2, 4, 6]);
      const R2 = rng.pick([4, 6, 8]);
      const I = rng.int(2, 4);
      const V = I * (R1 + R2);
      const V2 = I * R2;
      const { choices, answer } = packChoices(
        rng,
        V2,
        [
          { val: V, diag: 'Seri devrede gerilim paylaşılır; $R_2$’ye pilin tüm gerilimi düşmez!' },
          { val: I * R1, diag: '$R_2$ yerine $R_1$ üzerindeki gerilimi ($V_1$) hesapladın.' },
          { val: I, diag: 'Gerilim yerine devre akımını ($I$) buldun; $R_2$ ile çarpmayı unuttun!' },
        ],
        'V',
        0,
      );
      return {
        tag: 'Seri Devre (Gerilim Bölücü)',
        diagram: { type: 'circuit-ser', V, R1, R2 },
        prompt: `$R_1 = ${R1}\\ \\Omega$ ve $R_2 = ${R2}\\ \\Omega$ dirençleri $${V}\\ \\text{V}$’luk pile **seri** bağlanmıştır. $R_2$ direncinin uçları arasındaki gerilim ($V_2$) kaç Volt’tur?`,
        hint: 'Seride $R_{\\text{eş}} = R_1 + R_2$, akım her yerde aynı ($I = V/R_{\\text{eş}}$) ve $V_2 = I \\cdot R_2$.',
        choices,
        answer,
        steps: [
          `Eşdeğer direnç: $R_{\\text{eş}} = ${R1} + ${R2} = ${R1 + R2}\\ \\Omega$.`,
          `Devre akımı: $I = \\dfrac{${V}}{${R1 + R2}} = ${I}\\ \\text{A}$.`,
          `$R_2$ gerilimi: $V_2 = I \\cdot R_2 = ${I} \\cdot ${R2} = ${V2}\\ \\text{V}$.`,
        ],
        mistakeNote: 'Seri devrede büyük dirence büyük gerilim düşer ($V_1 + V_2 = V$).',
      };
    },
  },
  {
    id: 'el-parallel-req',
    unit: 'elektrik',
    unitTitle: 'Elektrik ve Devreler',
    lessonId: 'elektrik/03-seri-ve-paralel-devreler',
    difficulty: 3,
    build: (rng) => {
      const [R1, R2, Req] = rng.pick([
        [6, 3, 2],
        [12, 4, 3],
        [12, 6, 4],
        [15, 10, 6],
        [18, 9, 6],
      ]);
      const V = Req * rng.int(2, 5);
      const Itot = V / Req;
      const { choices, answer } = packChoices(
        rng,
        Itot,
        [
          { val: V / (R1 + R2), diag: 'Paralel dirençleri seri gibi doğrudan topladın ($R_1 + R_2$)!' },
          { val: V / R1, diag: 'Yalnızca $R_1$ kolundan geçen akımı ($I_1$) buldun, $I_2$’yi eklemedin.' },
          { val: Req, diag: 'Ana kol akımını değil, eşdeğer direnci ($R_{\\text{eş}}$) buldun!' },
        ],
        'A',
        1,
      );
      return {
        tag: 'Paralel Devre Analizi',
        diagram: { type: 'circuit-par', V, R1, R2 },
        prompt: `$R_1 = ${R1}\\ \\Omega$ ve $R_2 = ${R2}\\ \\Omega$ dirençleri $${V}\\ \\text{V}$’luk pile **paralel** bağlanıyor. Pilden çekilen ana kol akımı ($I_{\\text{top}}$) kaç Amper’dir?`,
        hint: 'Paralelde $R_{\\text{eş}} = \\dfrac{R_1 R_2}{R_1 + R_2}$ (veya her kol akımını ayrı ayrı bulup topla: $I_1 + I_2$).',
        choices,
        answer,
        steps: [
          `Paralel eşdeğer direnç: $R_{\\text{eş}} = \\dfrac{${R1} \\cdot ${R2}}{${R1} + ${R2}} = ${Req}\\ \\Omega$.`,
          `Ana kol akımı: $I_{\\text{top}} = \\dfrac{V}{R_{\\text{eş}}} = \\dfrac{${V}}{${Req}} = ${Itot}\\ \\text{A}$.`,
        ],
        mistakeNote: 'Paralel bağlantı eşdeğer direnci küçültür ($R_{\\text{eş}} \\lt \\min(R_1, R_2)$).',
      };
    },
  },

  // ======================== 7. DALGALAR VE OPTİK ========================
  {
    id: 'wav-basic',
    unit: 'dalgalar-ve-optik',
    unitTitle: 'Dalgalar ve Optik',
    lessonId: 'dalgalar-ve-optik/01-dalgalar-ve-ozellikleri',
    difficulty: 1,
    build: (rng) => {
      const lam = rng.pick([2, 3, 4, 5]);
      const f = rng.pick([4, 5, 6, 8]);
      const A = rng.pick([0.5, 1, 1.5]); // dikkat dağıtıcı — hız genliğe bağlı değil!
      const v = lam * f;
      const { choices, answer } = packChoices(
        rng,
        v,
        [
          { val: lam / f, diag: '$v = \\lambda \\cdot f$ yerine $\\lambda / f$ böldün!' },
          { val: v * A, diag: 'Genlik ($A$) dalganın hızını etkilemez, sadece enerjisini belirler!' },
          { val: f / lam, diag: 'Frekansı dalga boyuna böldün; oysa $v = \\lambda \\cdot f$.' },
        ],
        'm/s',
        1,
      );
      return {
        tag: 'Temel Dalga Denklemi',
        diagram: { type: 'wave', lam, A },
        prompt: `Dalga boyu $\\lambda = ${lam}\\ \\text{m}$ ve genliği $A = ${fmt(A, 1)}\\ \\text{m}$ olan bir su dalgasının kaynağının frekansı $f = ${f}\\ \\text{Hz}$’dir. Dalganın yayılma hızı kaç $\\text{m/s}$’dir?`,
        hint: 'Genlik hızı etkilemez; doğrudan $v = \\lambda \\cdot f$ kullan.',
        choices,
        answer,
        steps: [
          `Dalga hızı genlikten ($A$) bağımsızdır: $v = \\lambda \\cdot f$.`,
          `$v = ${lam} \\cdot ${f} = ${v}\\ \\text{m/s}$.`,
        ],
        mistakeNote: 'Genlik dalga hızını değiştirmez!',
      };
    },
  },
  {
    id: 'wav-doppler',
    unit: 'dalgalar-ve-optik',
    unitTitle: 'Dalgalar ve Optik',
    lessonId: 'dalgalar-ve-optik/02-ses-ve-doppler-olayi',
    difficulty: 3,
    build: (rng) => {
      const approach = rng.next() > 0.5;
      const vs = approach ? 68 : 85;
      const f0 = rng.pick([400, 600, 800]);
      const f = approach ? (f0 * 340) / (340 - vs) : (f0 * 340) / (340 + vs);
      const wrongSign = approach ? (f0 * 340) / (340 + vs) : (f0 * 340) / (340 - vs);
      const { choices, answer } = packChoices(
        rng,
        f,
        [
          { val: wrongSign, diag: approach ? 'Kaynak yaklaşırken paydada ($+$) kullandın; yaklaşan ses incelir ($-$ olmalı)!' : 'Kaynak uzaklaşırken paydada ($-$) kullandın; uzaklaşan ses kalınlaşır ($+$ olmalı)!' },
          { val: f0, diag: 'Doppler kaymasını yok sayıp kaynak frekansını ($f_0$) seçtin.' },
          { val: approach ? f0 + vs : f0 - vs, diag: 'Frekansa hızı doğrudan ekledin/çıkardın (birimler uyumsuz!).' },
        ],
        'Hz',
        0,
      );
      return {
        tag: 'Doppler Kayması',
        prompt: `$f_0 = ${f0}\\ \\text{Hz}$ frekansında siren çalan bir ambulans, durgun bir yayaya doğru $${vs}\\ \\text{m/s}$ hızla **${approach ? 'yaklaşıyor' : 'uzaklaşıyor'}**. Ses hızı $340\\ \\text{m/s}$ ise duyulan frekans kaç $\\text{Hz}$’dir?`,
        hint: 'Yaklaşırken frekans artar ($v_{\\text{ses}} - v_s$), uzaklaşırken azalır ($v_{\\text{ses}} + v_s$).',
        choices,
        answer,
        steps: [
          `Doppler formülü: $f' = f_0 \\dfrac{v_{\\text{ses}}}{v_{\\text{ses}} \\mp v_s}$.`,
          approach
            ? `Yaklaştığı için paydada ($-$): $f' = ${f0} \\cdot \\dfrac{340}{340 - ${vs}} = ${f}\\ \\text{Hz}$.`
            : `Uzaklaştığı için paydada ($+$): $f' = ${f0} \\cdot \\dfrac{340}{340 + ${vs}} = ${f}\\ \\text{Hz}$.`,
        ],
        mistakeNote: 'Sezgi kontrolü: Yaklaşıyorsa $f\' > f_0$, uzaklaşıyorsa $f\' < f_0$ çıkmalı!',
      };
    },
  },
  {
    id: 'wav-snell-angle',
    unit: 'dalgalar-ve-optik',
    unitTitle: 'Dalgalar ve Optik',
    lessonId: 'dalgalar-ve-optik/03-isigin-kirilmasi-ve-tam-yansima',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { n1: 1, n2: 1.5, th1: 53, sin1: '0,8', sin2: 0.533, th2: 32.2, clean: false },
        { n1: 1, n2: 2, th1: 90, sin1: '1', sin2: 0.5, th2: 30, clean: true },
        { n1: 2, n2: 1, th1: 30, sin1: '0,5', sin2: 1, th2: 90, clean: true },
        { n1: 1.5, n2: 1, th1: 37, sin1: '0,6', sin2: 0.9, th2: 64.2, clean: false },
      ]);
      // Temiz hız sorusu + diyagramlı sınır açısı sorusu:
      const n1 = rng.pick([2, 2.5]);
      const crit = n1 === 2 ? 30 : 23.6;
      const { choices, answer } = packChoices(
        rng,
        crit,
        [
          { val: 90 - crit, diag: 'Normalle yapılan açı yerine yüzeyle yapılan açıyı ($90^\\circ - \\theta$) buldun!' },
          { val: crit * 2, diag: '$\\sin\\theta$ değerini doğrudan dereceyle karıştırdın.' },
          { val: 45, diag: 'Sınır açısı ortamın kırılma indisine göre değişir ($\\sin\\theta_{\\text{sınır}} = n_2/n_1$).' },
        ],
        '°',
        1,
      );
      void cfg;
      return {
        tag: 'Sınır Açısı & Tam Yansıma',
        diagram: { type: 'snell', n1, n2: 1, th1: Math.round(crit) },
        prompt: `Kırılma indisi $n_1 = ${fmt(n1, 1)}$ olan yoğun bir cam prizmadan havaya ($n_2 = 1$) geçmeye çalışan lazer ışını için **sınır açısı** kaç derecedir? (${n1 === 2 ? '$\\sin 30^\\circ = 0{,}5$' : '$\\sin 23{,}6^\\circ \\approx 0{,}4$'})`,
        hint: 'Sınır açısında kırılma açısı $90^\\circ$ olur: $\\sin\\theta_{\\text{sınır}} = n_2 / n_1$.',
        choices,
        answer,
        steps: [
          `Snell yasasında $\\theta_2 = 90^\\circ$ yaz: $n_1 \\sin\\theta_{\\text{sınır}} = n_2 \\cdot 1$.`,
          `$\\sin\\theta_{\\text{sınır}} = \\dfrac{1}{${fmt(n1, 1)}} = ${fmt(1 / n1, 2)} \\Rightarrow \\theta_{\\text{sınır}} = ${fmt(crit, 1)}^\\circ$.`,
        ],
        mistakeNote: 'Gelme açısı daima yüzeyle değil, yüzeyin NORMALI ile yapılan açıdır.',
      };
    },
  },

  // ======================== 8. DÖNME HAREKETİ VE TORK ========================
  {
    id: 'rot-seesaw',
    unit: 'donme-ve-tork',
    unitTitle: 'Dönme Hareketi ve Tork',
    lessonId: 'donme-ve-tork/01-tork-ve-denge',
    difficulty: 1,
    build: (rng) => {
      const m2 = rng.pick([10, 15, 20, 25]);
      const r2 = rng.pick([2, 3, 4]);
      const r1 = rng.pick([1, 2]);
      const m1 = (m2 * r2) / r1;
      const { choices, answer } = packChoices(
        rng,
        m2,
        [
          { val: m1, diag: 'Uzaklıklar farklı olduğu için kütlelerin eşit olması denge sağlamaz!' },
          { val: (m1 * r2) / r1, diag: '$m_1 r_1 = m_2 r_2$ yerine uzaklıkları ters oranladın!' },
          { val: m1 * r1, diag: 'Torku hesapladın ama $r_2$’ye bölmeyi unuttun!' },
        ],
        'kg',
        0,
      );
      return {
        tag: 'Tahterevalli & Tork Dengesi',
        diagram: { type: 'seesaw', m1, r1, m2: '? kg', r2 },
        prompt: `Ağırlıksız bir tahterevallinin solunda destekten $r_1 = ${r1}\\ \\text{m}$ uzakta $m_1 = ${m1}\\ \\text{kg}$ kütleli bir yük vardır. Sağda destekten $r_2 = ${r2}\\ \\text{m}$ uzağa konulacak $m_2$ kütlesi kaç $\\text{kg}$ olursa sistem dengede kalır?`,
        hint: 'Dönme dengesi: $\\tau_1 = \\tau_2 \\Rightarrow m_1 g r_1 = m_2 g r_2$.',
        choices,
        answer,
        steps: [
          `Denge koşulu: $m_1 r_1 = m_2 r_2$ ($g$’ler sadeleşir).`,
          `$${m1} \\cdot ${r1} = m_2 \\cdot ${r2} \\Rightarrow m_2 = \\dfrac{${m1 * r1}}{${r2}} = ${m2}\\ \\text{kg}$.`,
        ],
        mistakeNote: 'Destekten daha uzaktaki bir kütle, daha küçük kütleyle büyük bir yükü dengeleyebilir.',
      };
    },
  },
  {
    id: 'rot-inertia-tau',
    unit: 'donme-ve-tork',
    unitTitle: 'Dönme Hareketi ve Tork',
    lessonId: 'donme-ve-tork/02-eylemsizlik-momenti',
    difficulty: 2,
    build: (rng) => {
      const m = rng.pick([2, 4, 6]);
      const R = rng.pick([1, 2]);
      const I = 0.5 * m * R * R; // dolu disk I = 1/2 m R²
      const alpha = rng.pick([2, 3, 4, 5]);
      const tau = I * alpha;
      const { choices, answer } = packChoices(
        rng,
        tau,
        [
          { val: m * R * R * alpha, diag: 'Dolu diskin eylemsizlik momenti $mR^2$ değil, $\\frac{1}{2}mR^2$’dir!' },
          { val: I, diag: 'Tork yerine yalnızca eylemsizlik momentini ($I$) buldun!' },
          { val: m * alpha, diag: '$F = ma$ gibi yaptın; dönmede $\\tau = I\\alpha$ kullanılır!' },
        ],
        'N·m',
        1,
      );
      return {
        tag: 'Dönme Dinamiği (τ = Iα)',
        prompt: `Kütlesi $m = ${m}\\ \\text{kg}$ ve yarıçapı $R = ${R}\\ \\text{m}$ olan **dolu bir diske** ($I = \\frac{1}{2}mR^2$) $\\alpha = ${alpha}\\ \\text{rad/s}^2$ açısal ivme kazandırmak için kaç $\\text{N}\\cdot\\text{m}$ net tork gerekir?`,
        hint: 'Önce $I = \\frac{1}{2}mR^2$ bul, sonra $\\tau = I \\cdot \\alpha$.',
        choices,
        answer,
        steps: [
          `Dolu diskin eylemsizlik momenti: $I = \\frac{1}{2}(${m})(${R})^2 = ${fmt(I, 1)}\\ \\text{kg}\\cdot\\text{m}^2$.`,
          `Dönme için Newton’un 2. yasası: $\\tau = I\\alpha = ${fmt(I, 1)} \\cdot ${alpha} = ${fmt(tau, 1)}\\ \\text{N}\\cdot\\text{m}$.`,
        ],
        mistakeNote: 'Cismin şekline göre $I$ katsayısına (dolu diskte $\\frac{1}{2}$, halkada $1$) dikkat et!',
      };
    },
  },
  {
    id: 'rot-angular-mom',
    unit: 'donme-ve-tork',
    unitTitle: 'Dönme Hareketi ve Tork',
    lessonId: 'donme-ve-tork/03-acisal-momentum',
    difficulty: 3,
    build: (rng) => {
      const w1 = rng.int(2, 5);
      const ratio = rng.pick([2, 3, 4]);
      const I2 = rng.int(2, 4);
      const I1 = I2 * ratio;
      const w2 = w1 * ratio;
      const { choices, answer } = packChoices(
        rng,
        w2,
        [
          { val: w1 / ratio, diag: '$I$ küçülürken $\\omega$ azalmaz, ARTAR (ters orantılı)!' },
          { val: I1 * w1, diag: 'Açısal hız yerine toplam açısal momentumu ($L = I\\omega$) buldun!' },
          { val: w1 + ratio, diag: 'Oranlamak yerine toplama yaptın.' },
        ],
        'rad/s',
        1,
      );
      return {
        tag: 'Açısal Momentumun Korunumu',
        prompt: `Sürtünmesiz buzda dönen bir patencinin kolları açıkken $I_1 = ${I1}\\ \\text{kg}\\cdot\\text{m}^2$ ve $\\omega_1 = ${w1}\\ \\text{rad/s}$’dir. Kollarını kapatarak $I_2 = ${I2}\\ \\text{kg}\\cdot\\text{m}^2$’ye düşürürse yeni açısal hızı kaç $\\text{rad/s}$ olur?`,
        hint: 'Dış tork sıfır: $I_1 \\omega_1 = I_2 \\omega_2$.',
        choices,
        answer,
        steps: [
          `Açısal momentum korunumu: $I_1\\omega_1 = I_2\\omega_2$.`,
          `$${I1} \\cdot ${w1} = ${I2} \\cdot \\omega_2 \\Rightarrow \\omega_2 = \\dfrac{${I1 * w1}}{${I2}} = ${w2}\\ \\text{rad/s}$.`,
        ],
        mistakeNote: '$I$ kaç kat küçülürse $\\omega$ tam o kadar kat büyür.',
      };
    },
  },

  // ======================== 9. MANYETİZMA VE İNDÜKSİYON ========================
  {
    id: 'mag-lorentz-radius',
    unit: 'manyetizma',
    unitTitle: 'Manyetizma ve İndüksiyon',
    lessonId: 'manyetizma/01-manyetik-alan-ve-lorentz',
    difficulty: 3,
    build: (rng) => {
      const m = rng.pick([1, 2, 3]);
      const v = rng.pick([4, 6, 8, 12]);
      const B = rng.pick([1, 2]);
      const q = rng.pick([1, 2]);
      const r = (m * v) / (q * B);
      const { choices, answer } = packChoices(
        rng,
        r,
        [
          { val: q * v * B, diag: 'Yarıçap yerine manyetik kuvveti ($F_B = qvB$) hesapladın!' },
          { val: (m * v * B) / q, diag: '$B$’ye bölmek yerine çarptın! Alan büyüdükçe çember DARALIR ($r = mv/qB$).' },
          { val: (m * v * v) / (q * B), diag: '$mv^2/r = qvB$ denkleminde $v$’lerin birini sadeleştirmeyi unuttun!' },
        ],
        'm',
        1,
      );
      return {
        tag: 'Manyetik Alanda Çember Yörünge',
        diagram: { type: 'lorentz', qSign: 1, v, B },
        prompt: `Kütlesi $m = ${m}\\ \\text{kg}$ ve yükü $q = +${q}\\ \\text{C}$ olan bir parçacık, sayfa içine dik $B = ${B}\\ \\text{T}$ manyetik alana $v = ${v}\\ \\text{m/s}$ hızla giriyor. Çizdiği çemberin yarıçapı kaç metredir?`,
        hint: 'Merkezcil kuvveti Lorentz kuvveti sağlar: $mv^2/r = |q|vB \\Rightarrow r = mv/(|q|B)$.',
        choices,
        answer,
        steps: [
          `Yörünge yarıçapı formülü: $r = \\dfrac{m v}{|q| B}$.`,
          `$r = \\dfrac{${m} \\cdot ${v}}{${q} \\cdot ${B}} = ${fmt(r, 1)}\\ \\text{m}$.`,
        ],
        mistakeNote: '$B$ arttıkça kuvvet artar ve parçacık daha keskin (küçük $r$) kıvrılır.',
      };
    },
  },
  {
    id: 'mag-wire-bil',
    unit: 'manyetizma',
    unitTitle: 'Manyetizma ve İndüksiyon',
    lessonId: 'manyetizma/02-akim-tasiyan-tel-ve-motor',
    difficulty: 1,
    build: (rng) => {
      const B = rng.pick([0.2, 0.4, 0.5, 0.8]);
      const I = rng.pick([5, 10, 15]);
      const L = rng.pick([0.5, 1, 2]);
      const F = B * I * L;
      const { choices, answer } = packChoices(
        rng,
        F,
        [
          { val: (B * I) / L, diag: 'Tel uzunluğu $L$’ye böldün; oysa $F = B I L$ (doğru orantılı)!' },
          { val: B * I, diag: 'Telin uzunluğu $L$ ile çarpmayı unuttun!' },
          { val: F * 2, diag: 'Gereksiz bir $2$ çarpanı kullandın.' },
        ],
        'N',
        1,
      );
      return {
        tag: 'Akım Taşıyan Tele Kuvvet',
        prompt: `$B = ${fmt(B, 1)}\\ \\text{T}$ düzgün manyetik alana dik yerleştirilmiş $L = ${fmt(L, 1)}\\ \\text{m}$ uzunluğundaki düz bakır telden $I = ${I}\\ \\text{A}$ akım geçiyor. Tele etki eden manyetik kuvvet kaç Newton’dur?`,
        hint: 'Alan tele dik ($\\sin 90^\\circ = 1$): $F = B \\cdot I \\cdot L$.',
        choices,
        answer,
        steps: [
          `Manyetik alandaki akım teline etki eden kuvvet: $F = B I L \\sin 90^\\circ$.`,
          `$F = ${fmt(B, 1)} \\cdot ${I} \\cdot ${fmt(L, 1)} = ${fmt(F, 1)}\\ \\text{N}$.`,
        ],
        mistakeNote: 'Tel manyetik alana paralel olsaydı ($\\theta = 0^\\circ$) kuvvet sıfır olurdu.',
      };
    },
  },
  {
    id: 'mag-faraday',
    unit: 'manyetizma',
    unitTitle: 'Manyetizma ve İndüksiyon',
    lessonId: 'manyetizma/03-faraday-induksiyonu',
    difficulty: 2,
    build: (rng) => {
      const N = rng.pick([40, 50, 80, 100]);
      const dt = rng.pick([0.2, 0.4, 0.5]);
      const phi1 = rng.pick([0.02, 0.04]);
      const dPhi = rng.pick([0.04, 0.08, 0.12]);
      const phi2 = phi1 + dPhi;
      const emf = (N * dPhi) / dt;
      const { choices, answer } = packChoices(
        rng,
        emf,
        [
          { val: (N * phi2) / dt, diag: 'Akı değişimi ($\\Delta\\Phi = \\Phi_2 - \\Phi_1$) yerine son akıyı ($\\Phi_2$) kullandın!' },
          { val: dPhi / dt, diag: 'Sarım sayısı $N$ ile çarpmayı unuttun!' },
          { val: N * dPhi * dt, diag: '$\\Delta t$’ye bölmek yerine çarptın! Akı ne kadar HIZLI değişirse emk o kadar büyük olur.' },
        ],
        'V',
        1,
      );
      return {
        tag: 'Faraday İndüksiyon Yasası',
        prompt: `$N = ${N}$ sarımlı bir jeneratör bobininden geçen manyetik akı $${fmt(dt, 1)}\\ \\text{s}$ içinde $${fmt(phi1, 2)}\\ \\text{Wb}$’den $${fmt(phi2, 2)}\\ \\text{Wb}$’ye çıkıyor. Bobinde indüklenen ortalama emk kaç Volt’tur?`,
        hint: 'Önce $\\Delta\\Phi = \\Phi_2 - \\Phi_1$ bul, sonra $|\\varepsilon| = N |\\Delta\\Phi| / \\Delta t$.',
        choices,
        answer,
        steps: [
          `Akı değişimi: $\\Delta\\Phi = ${fmt(phi2, 2)} - ${fmt(phi1, 2)} = ${fmt(dPhi, 2)}\\ \\text{Wb}$.`,
          `Faraday Yasası: $|\\varepsilon| = N\\dfrac{|\\Delta\\Phi|}{\\Delta t} = ${N} \\cdot \\dfrac{${fmt(dPhi, 2)}}{${fmt(dt, 1)}} = ${fmt(emf, 1)}\\ \\text{V}$.`,
        ],
        mistakeNote: 'İndüksiyon gerilimi akının kendisine değil, akının DEĞİŞİM HIZINA bağlıdır.',
      };
    },
  },

  // ======================== 10. TERMODİNAMİK & MODERN FİZİK ========================
  {
    id: 'thm-boyle',
    unit: 'termodinamik-modern',
    unitTitle: 'Termodinamik ve Modern Fizik',
    lessonId: 'termodinamik-modern/01-ideal-gaz-ve-kinetik-teori',
    difficulty: 1,
    build: (rng) => {
      const P2 = rng.pick([2, 3, 4, 6]);
      const V2 = rng.pick([2, 3, 4]);
      const V1 = V2 * rng.pick([2, 3]);
      const P1 = (P2 * V2) / V1;
      // Temiz olması için P1'den başlayalım:
      const pStart = rng.pick([1, 2, 3]);
      const mult = rng.pick([2, 3, 4]);
      const vEnd = rng.pick([2, 3]);
      const vStart = vEnd * mult;
      const pEnd = pStart * mult;
      void P2; void V2; void V1; void P1;
      const { choices, answer } = packChoices(
        rng,
        pEnd,
        [
          { val: pStart / mult, diag: 'Hacim küçülürken basınç azalmaz, ARTAR ($P \\propto 1/V$)!' },
          { val: pStart * vEnd, diag: '$P_1 V_1 = P_2 V_2$ oranını yanlış kurdun.' },
          { val: pStart + mult, diag: 'Basınç hacimle ters orantılıdır, toplama yapılmaz.' },
        ],
        'atm',
        1,
      );
      return {
        tag: 'İdeal Gaz (Boyle Yasası)',
        prompt: `Sabit sıcaklıkta $V_1 = ${vStart}\\ \\text{L}$ hacminde ve $P_1 = ${pStart}\\ \\text{atm}$ basınçtaki ideal bir gaz, pistonla $V_2 = ${vEnd}\\ \\text{L}$ hacmine sıkıştırılıyor. Gazın yeni basıncı kaç $\\text{atm}$ olur?`,
        hint: 'Sıcaklık sabitken $P_1 V_1 = P_2 V_2$.',
        choices,
        answer,
        steps: [
          `Boyle Yasası ($T = \\text{sabit}$): $P_1 V_1 = P_2 V_2$.`,
          `$${pStart} \\cdot ${vStart} = P_2 \\cdot ${vEnd} \\Rightarrow P_2 = \\dfrac{${pStart * vStart}}{${vEnd}} = ${pEnd}\\ \\text{atm}$.`,
        ],
        mistakeNote: 'Sıcaklık sabitken hacim kaç kat küçülürse basınç o kadar kat artar.',
      };
    },
  },
  {
    id: 'thm-carnot-celsius',
    unit: 'termodinamik-modern',
    unitTitle: 'Termodinamik ve Modern Fizik',
    lessonId: 'termodinamik-modern/02-termodinamik-yasalari-ve-verim',
    difficulty: 3,
    build: (rng) => {
      const cfg = rng.pick([
        { tcC: 27, thC: 327, eta: 50 },
        { tcC: 27, thC: 927, eta: 75 },
        { tcC: 127, thC: 527, eta: 50 },
        { tcC: 27, thC: 227, eta: 40 },
      ]);
      const TC = cfg.tcC + 273, TH = cfg.thC + 273;
      const wrongC = Math.round((1 - cfg.tcC / cfg.thC) * 100);
      const { choices, answer } = packChoices(
        rng,
        cfg.eta,
        [
          { val: wrongC, diag: `Büyük tuzak! Sıcaklıkları Kelvin’e ($+273$) çevirmeden doğrudan Santigrat ($1 - ${cfg.tcC}/${cfg.thC}$) oranladın!` },
          { val: 100 - cfg.eta, diag: 'Verim ($1 - T_C/T_H$) yerine atık ısı oranını ($T_C/T_H$) buldun!' },
          { val: cfg.eta / 2, diag: 'Oranlama adımında yarısını aldın.' },
        ],
        '%',
        0,
      );
      return {
        tag: 'Carnot Verimi (Kelvin Tuzağı!)',
        diagram: { type: 'carnot', thLabel: `${cfg.thC} °C`, tcLabel: `${cfg.tcC} °C` },
        prompt: `Bir termik santral $${cfg.thC}^\\circ\\text{C}$ sıcaklıktaki kazan ile $${cfg.tcC}^\\circ\\text{C}$ sıcaklıktaki soğutma suyu arasında çalışıyor. Bu santralin ulaşabileceği maksimum teorik (Carnot) verim yüzde kaçtır?`,
        hint: 'Önce her iki sıcaklığa $+273$ ekleyip Kelvin’e çevir, sonra $\\eta = (1 - T_C/T_H) \\times 100$.',
        choices,
        answer,
        steps: [
          `Kelvin dönüşümü: $T_H = ${cfg.thC} + 273 = ${TH}\\ \\text{K}$, $T_C = ${cfg.tcC} + 273 = ${TC}\\ \\text{K}$.`,
          `Carnot verimi: $\\eta = 1 - \\dfrac{T_C}{T_H} = 1 - \\dfrac{${TC}}{${TH}} = ${fmt(1 - TC / TH, 2)} = \\%${cfg.eta}$.`,
        ],
        mistakeNote: 'Carnot formülünde Santigrat asla kullanılmaz — her zaman Kelvin!',
      };
    },
  },
  {
    id: 'mod-photoelectric',
    unit: 'termodinamik-modern',
    unitTitle: 'Termodinamik ve Modern Fizik',
    lessonId: 'termodinamik-modern/03-fotoelektrik-olay-ve-fotonlar',
    difficulty: 2,
    build: (rng) => {
      const lam = rng.pick([200, 248, 310, 400]);
      const Ef = 1240 / lam;
      const metal = rng.pick([
        { name: 'sodyum', phi: 2.3 },
        { name: 'potasyum', phi: 2.0 },
        { name: 'sezyum', phi: 2.1 },
      ]);
      const Ek = Ef - metal.phi;
      const { choices, answer } = packChoices(
        rng,
        Ek,
        [
          { val: Ef, diag: 'Bağlanma enerjisi $\\phi$’yi çıkarmayı unutup doğrudan foton enerjisini seçtin!' },
          { val: Ef + metal.phi, diag: 'Bağlanma enerjisi $\\phi$’yi çıkarmak yerine topladın!' },
          { val: metal.phi, diag: 'Kinetik enerji yerine metalin eşik enerjisini seçtin.' },
        ],
        'eV',
        1,
      );
      return {
        tag: 'Einstein Fotoelektrik Denklemi',
        prompt: `Bağlanma enerjisi $\\phi = ${fmt(metal.phi, 1)}\\ \\text{eV}$ olan ${metal.name} metaline dalga boyu $\\lambda = ${lam}\\ \\text{nm}$ olan ışık düşürülüyor. Kopan elektronların maksimum kinetik enerjisi kaç $\\text{eV}$’dir? ($hc = 1240\\ \\text{eV}\\cdot\\text{nm}$)`,
        hint: 'Önce $E_{\\text{foton}} = 1240 / \\lambda$, sonra $E_{k,\\text{maks}} = E_{\\text{foton}} - \\phi$.',
        choices,
        answer,
        steps: [
          `Foton enerjisi: $E_{\\text{foton}} = \\dfrac{1240}{${lam}} = ${fmt(Ef, 1)}\\ \\text{eV}$.`,
          `Einstein denklemi: $E_{k,\\text{maks}} = ${fmt(Ef, 1)} - ${fmt(metal.phi, 1)} = ${fmt(Ek, 1)}\\ \\text{eV}$.`,
        ],
        mistakeNote: 'Foton enerjisinin $\\phi$ kadarı elektronu koparmaya harcanır, kalanı kinetik enerji olur.',
      };
    },
  },

  // ═══════════════════ 11. AKIŞKANLAR ═══════════════════
  {
    id: 'flu-pascal',
    unit: 'akiskanlar',
    unitTitle: 'Akışkanlar Mekaniği',
    lessonId: 'akiskanlar/01-basinc-ve-pascal',
    difficulty: 1,
    build: (rng) => {
      const F1 = rng.pick([50, 80, 100, 120, 150]);
      const ratio = rng.pick([10, 15, 20, 25]);
      const A1 = rng.pick([2, 4, 5]);
      const A2 = A1 * ratio;
      const F2 = F1 * ratio;
      const { choices, answer } = packChoices(
        rng,
        F2,
        [
          { val: F1 / ratio, diag: 'Alan oranıyla çarpmak yerine böldün; büyük piston kuvveti büyütür!' },
          { val: F1 * ratio * ratio, diag: 'Alan oranının karesini aldın; Pascal prensibinde $F_2 = F_1(A_2/A_1)$ doğrudan oranlanır.' },
          { val: F1 * A2, diag: '$A_1$’e bölmeyi unutup doğrudan $F_1 \\cdot A_2$ çarptın!' },
        ],
        'N',
        0,
      );
      return {
        tag: 'Pascal Prensibi — Hidrolik Kriko',
        diagram: { type: 'hydraulic', A1, A2, F1 },
        prompt: `Bir oto tamirhanesindeki hidrolik krikoda küçük pistonun alanı $A_1 = ${A1}\\ \\text{cm}^2$, büyük pistonun alanı $A_2 = ${A2}\\ \\text{cm}^2$’dir. Küçük pistona $F_1 = ${F1}\\ \\text{N}$ kuvvet uygulandığında büyük piston en fazla kaç $\\text{N}$ ağırlık kaldırabilir?`,
        hint: 'Pascal prensibi: $P_1 = P_2 \\implies \\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}$.',
        choices,
        answer,
        steps: [
          `Basınç her noktaya aynen iletilir: $\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}$.`,
          `$F_2 = F_1 \\cdot \\dfrac{A_2}{A_1} = ${F1} \\cdot \\dfrac{${A2}}{${A1}} = ${F1} \\cdot ${ratio} = ${F2}\\ \\text{N}$.`,
        ],
        mistakeNote: 'Hidrolik sistemlerde kuvvet alan oranıyla ($A_2/A_1$) büyür; birimlerin aynı olması yeterlidir.',
      };
    },
  },
  {
    id: 'flu-archimedes',
    unit: 'akiskanlar',
    unitTitle: 'Akışkanlar Mekaniği',
    lessonId: 'akiskanlar/02-arsimet-kaldirma-kuvveti',
    difficulty: 2,
    build: (rng) => {
      const Vlit = rng.pick([2, 3, 4, 5, 6]); // litre = dm^3 = 10^-3 m^3
      const Fk = Vlit * 10; // 1000 * (Vlit * 1e-3) * 10 = 10 * Vlit N
      const G = Fk + rng.pick([15, 20, 30, 40]);
      const T = G - Fk;
      const { choices, answer } = packChoices(
        rng,
        T,
        [
          { val: G + Fk, diag: 'Kaldırma kuvvetini ağırlıktan çıkarmak yerine topladın!' },
          { val: Fk, diag: 'Dinamometre değerini değil, yalnızca kaldırma kuvveti $F_k$’yi buldun.' },
          { val: G, diag: 'Suyun uyguladığı kaldırma kuvvetini hesaba katmadın.' },
        ],
        'N',
        0,
      );
      return {
        tag: 'Arşimet & Görünür Ağırlık',
        prompt: `Havadaki ağırlığı $G = ${G}\\ \\text{N}$ ve hacmi $V = ${Vlit}\\ \\text{L}$ ($${Vlit} \\times 10^{-3}\\ \\text{m}^3$) olan bir metal blok, dinamometreye asılı olarak tamamen suya ($\\rho = 1000\\ \\text{kg/m}^3$) daldırılıyor. Dinamometre kaç $\\text{N}$ gösterir? ($g = 10\\ \\text{m/s}^2$)`,
        hint: 'Önce $F_k = \\rho_{\\text{su}} V g$, sonra görünür ağırlık $T = G - F_k$.',
        choices,
        answer,
        steps: [
          `Kaldırma kuvveti: $F_k = \\rho V g = 1000 \\cdot (${Vlit} \\times 10^{-3}) \\cdot 10 = ${Fk}\\ \\text{N}$.`,
          `Dinamometre (görünür ağırlık): $T = G - F_k = ${G} - ${Fk} = ${T}\\ \\text{N}$.`,
        ],
        mistakeNote: 'Sıvı içine tamamen batan cismin görünür ağırlığı her zaman $T = G - F_k$ kadar azalır.',
      };
    },
  },
  {
    id: 'flu-bernoulli',
    unit: 'akiskanlar',
    unitTitle: 'Akışkanlar Mekaniği',
    lessonId: 'akiskanlar/03-bernoulli-ilkesi',
    difficulty: 3,
    build: (rng) => {
      const v1 = rng.pick([2, 3, 4]);
      const k = rng.pick([2, 3]);
      const v2 = v1 * k;
      const dPkPa = 0.5 * (v2 * v2 - v1 * v1); // 0.5 * 1000 * (v2^2 - v1^2) / 1000
      const { choices, answer } = packChoices(
        rng,
        dPkPa,
        [
          { val: v2 * v2 - v1 * v1, diag: 'Bernoulli denklemindeki $\\frac{1}{2}$ katsayısını unuttun!' },
          { val: 0.5 * (v2 - v1) * (v2 - v1), diag: '$v_2^2 - v_1^2$ yerine $(v_2 - v_1)^2$ hesapladın!' },
          { val: 0.5 * v2 * v2, diag: 'Giriş hızının ($v_1^2$) katkısını çıkarmayı unuttun.' },
        ],
        'kPa',
        1,
      );
      return {
        tag: 'Süreklilik + Bernoulli (Venturi)',
        diagram: { type: 'venturi', v1, k },
        prompt: `Yatay bir su borusunda su $v_1 = ${v1}\\ \\text{m/s}$ hızla akarken borunun kesit alanı $${k}$ kat daralıyor ($A_2 = A_1/${k}$). Suyun yoğunluğu $\\rho = 1000\\ \\text{kg/m}^3$ olduğuna göre dar bölgedeki basınç düşüşü $\\Delta P = P_1 - P_2$ kaç $\\text{kPa}$’dır?`,
        hint: `Süreklilikten $v_2 = ${k}v_1$, sonra Bernoulli: $P_1 - P_2 = \\frac{1}{2}\\rho(v_2^2 - v_1^2)$.`,
        choices,
        answer,
        steps: [
          `Süreklilik denklemi ($A_1 v_1 = A_2 v_2$): $v_2 = ${k} \\cdot ${v1} = ${v2}\\ \\text{m/s}$.`,
          `Bernoulli ilkesi: $\\Delta P = \\frac{1}{2}\\rho(v_2^2 - v_1^2) = \\frac{1}{2}(1000)(${v2}^2 - ${v1}^2) = ${fmt(dPkPa * 1000, 0)}\\ \\text{Pa} = ${fmt(dPkPa, 1)}\\ \\text{kPa}$.`,
        ],
        mistakeNote: 'Daralan boruda akışkan hızlanır ($v_2 > v_1$) ve statik basınç düşer ($P_2 < P_1$).',
      };
    },
  },

  // ═══════════════════ 12. HARMONİK HAREKET ═══════════════════
  {
    id: 'shm-vmax',
    unit: 'harmonik-hareket',
    unitTitle: 'Basit Harmonik Hareket ve Rezonans',
    lessonId: 'harmonik-hareket/01-basit-harmonik-hareket',
    difficulty: 1,
    build: (rng) => {
      const T = rng.pick([1, 2, 3, 6]);
      const w = 6 / T; // pi = 3 -> 2*pi/T = 6/T
      const A = rng.pick([0.2, 0.4, 0.5, 0.8]);
      const vmax = w * A;
      const { choices, answer } = packChoices(
        rng,
        vmax,
        [
          { val: w * w * A, diag: '$v_{\\text{maks}} = \\omega A$ yerine maksimum ivme $a_{\\text{maks}} = \\omega^2 A$’yı hesapladın!' },
          { val: A / T, diag: '$2\\pi$ çarpanını unutup doğrudan $A/T$ yazdın.' },
          { val: w * A * 2, diag: 'Genlik $A$ yerine toplam gidiş-geliş genişliği $2A$ kullandın.' },
        ],
        'm/s',
        1,
      );
      return {
        tag: 'BHH Maksimum Hız',
        prompt: `Genliği $A = ${fmt(A, 1)}\\ \\text{m}$ ve periyodu $T = ${T}\\ \\text{s}$ olan basit harmonik hareket yapan bir cismin denge konumundan geçerkenki maksimum hızı ($v_{\\text{maks}}$) kaç $\\text{m/s}$’dir? ($\\pi = 3$)`,
        hint: 'Önce $\\omega = 2\\pi / T$, sonra $v_{\\text{maks}} = \\omega A$.',
        choices,
        answer,
        steps: [
          `Açısal frekans: $\\omega = \\dfrac{2\\pi}{T} = \\dfrac{2 \\cdot 3}{${T}} = ${fmt(w, 1)}\\ \\text{rad/s}$.`,
          `Maksimum hız: $v_{\\text{maks}} = \\omega A = ${fmt(w, 1)} \\cdot ${fmt(A, 1)} = ${fmt(vmax, 1)}\\ \\text{m/s}$.`,
        ],
        mistakeNote: 'Denge konumunda ($x = 0$) hız maksimum ($\\omega A$), ivme sıfırdır.',
      };
    },
  },
  {
    id: 'shm-pendulum',
    unit: 'harmonik-hareket',
    unitTitle: 'Basit Harmonik Hareket ve Rezonans',
    lessonId: 'harmonik-hareket/02-sarkac-ve-periyot',
    difficulty: 2,
    build: (rng) => {
      const T1 = rng.pick([1.5, 2, 2.5, 3]);
      const k = rng.pick([4, 9]);
      const sq = Math.sqrt(k);
      const T2 = T1 * sq;
      const { choices, answer } = packChoices(
        rng,
        T2,
        [
          { val: T1 * k, diag: 'Karekökü unutup periyodu ip uzunluğuyla doğrusal orantıladın!' },
          { val: T2 * 2, diag: 'Kütle $2$ katına çıktığı için periyodu da $2$’yle çarptın — basit sarkaç kütleden bağımsızdır!' },
          { val: T1 / sq, diag: 'İp uzadıkça sarkaç yavaşlar (periyot büyür), bölünmez!' },
        ],
        's',
        1,
      );
      return {
        tag: 'Basit Sarkaç (Kütle Tuzağı!)',
        diagram: { type: 'pendulum', T1, k },
        prompt: `Periyodu $T_1 = ${fmt(T1, 1)}\\ \\text{s}$ olan bir basit sarkacın ucundaki kütle $2$ katına çıkarılıyor ve ip uzunluğu $${k}$ katına uzatılıyor. Yeni periyot $T_2$ kaç saniye olur?`,
        hint: '$T = 2\\pi\\sqrt{L/g}$ — formülde kütle $m$ yok!',
        choices,
        answer,
        steps: [
          `Basit sarkaç periyodu $T = 2\\pi\\sqrt{L/g}$ olup kütleden ($m$) tamamen bağımsızdır.`,
          `$L$ uzunluğu $${k}$ katına çıkınca $T_2 = \\sqrt{${k}}\\,T_1 = ${sq} \\cdot ${fmt(T1, 1)} = ${fmt(T2, 1)}\\ \\text{s}$.`,
        ],
        mistakeNote: 'Sarkacın kütlesi ne kadar değişirse değişsin periyot değişmez; yalnızca $L$ ve $g$ önemlidir.',
      };
    },
  },
  {
    id: 'shm-spring-vmax',
    unit: 'harmonik-hareket',
    unitTitle: 'Basit Harmonik Hareket ve Rezonans',
    lessonId: 'harmonik-hareket/02-sarkac-ve-periyot',
    difficulty: 3,
    build: (rng) => {
      const w = rng.pick([2, 3, 4, 5]);
      const m = rng.pick([2, 3, 4]);
      const k = m * w * w;
      const A = rng.pick([0.2, 0.4, 0.5]);
      const vmax = w * A;
      const { choices, answer } = packChoices(
        rng,
        vmax,
        [
          { val: (k / m) * A, diag: '$\\omega = \\sqrt{k/m}$’deki karekökü almayı unutup doğrudan $(k/m)A$ hesapladın!' },
          { val: A / w, diag: '$\\sqrt{k/m}$ yerine $\\sqrt{m/k}$ yazdın!' },
          { val: 0.5 * k * A * A, diag: 'Maksimum hız yerine toplam mekanik enerjiyi ($\\frac{1}{2}kA^2$) buldun.' },
        ],
        'm/s',
        1,
      );
      return {
        tag: 'Yaylı Sarkaçta Enerji & Maksimum Hız',
        diagram: { type: 'spring-box', k, m, A },
        prompt: `Sürtünmesiz yatay düzlemde yay sabiti $k = ${k}\\ \\text{N/m}$ olan yaya bağlı $m = ${m}\\ \\text{kg}$ kütleli cisim $A = ${fmt(A, 1)}\\ \\text{m}$ genlikle salınıyor. Cismin denge konumundaki hızı kaç $\\text{m/s}$’dir?`,
        hint: '$\\frac{1}{2}kA^2 = \\frac{1}{2}mv_{\\text{maks}}^2 \\implies v_{\\text{maks}} = A\\sqrt{k/m}$.',
        choices,
        answer,
        steps: [
          `Açısal frekans: $\\omega = \\sqrt{\\dfrac{k}{m}} = \\sqrt{\\dfrac{${k}}{${m}}} = \\sqrt{${w * w}} = ${w}\\ \\text{rad/s}$.`,
          `Maksimum hız: $v_{\\text{maks}} = \\omega A = ${w} \\cdot ${fmt(A, 1)} = ${fmt(vmax, 1)}\\ \\text{m/s}$.`,
        ],
        mistakeNote: 'Enerji korunumu $\\frac{1}{2}kA^2 = \\frac{1}{2}mv_{\\text{maks}}^2$ ile $v_{\\text{maks}} = A\\sqrt{k/m}$ doğrudan çıkar.',
      };
    },
  },

  // ═══════════════════ 13. ÖZEL GÖRELİLİK ═══════════════════
  {
    id: 'rel-time',
    unit: 'ozel-gorelilik',
    unitTitle: 'Özel Görelilik',
    lessonId: 'ozel-gorelilik/01-zaman-genislemesi',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { beta: 0.6, gam: 1.25, t0: rng.pick([4, 8, 12, 16]) },
        { beta: 0.8, gam: 5 / 3, t0: rng.pick([3, 6, 9, 12]) },
      ]);
      const dt = cfg.t0 * cfg.gam;
      const { choices, answer } = packChoices(
        rng,
        dt,
        [
          { val: cfg.t0 / cfg.gam, diag: '$\\gamma$ ile çarpmak yerine böldün! Dünya saati hareketli saatten DAHA FAZLA süre ölçer ($\\Delta t > \\Delta t_0$).' },
          { val: cfg.t0 * cfg.beta, diag: 'Lorentz çarpanı $\\gamma$ yerine doğrudan hız oranı $v/c$ ile çarptın!' },
          { val: cfg.t0 * cfg.gam * cfg.gam, diag: 'Karekökü almayı unutup $\\gamma^2$ ile çarptın.' },
        ],
        'yıl',
        1,
      );
      return {
        tag: 'Zaman Genişlemesi (İkizler)',
        prompt: `Dünya’dan $v = ${fmt(cfg.beta, 1)}c$ sabit hızıyla uzaklaşan bir uzay gemisindeki astronotun saatinde $\\Delta t_0 = ${cfg.t0}\\ \\text{yıl}$ geçiyor. Dünya’daki gözlemcinin saatine göre kaç yıl geçmiştir?`,
        hint: 'Önce $\\gamma = 1 / \\sqrt{1 - (v/c)^2}$, sonra $\\Delta t = \\gamma \\Delta t_0$.',
        choices,
        answer,
        steps: [
          `Lorentz çarpanı: $\\gamma = \\dfrac{1}{\\sqrt{1 - ${fmt(cfg.beta, 1)}^2}} = ${fmt(cfg.gam, 2)}$.`,
          `Zaman genişlemesi: $\\Delta t = \\gamma \\Delta t_0 = ${fmt(cfg.gam, 2)} \\cdot ${cfg.t0} = ${fmt(dt, 1)}\\ \\text{yıl}$.`,
        ],
        mistakeNote: 'Öz zaman $\\Delta t_0$ her zaman en kısa süredir; durgun gözlemci $\\Delta t = \\gamma \\Delta t_0 > \\Delta t_0$ ölçer.',
      };
    },
  },
  {
    id: 'rel-length',
    unit: 'ozel-gorelilik',
    unitTitle: 'Özel Görelilik',
    lessonId: 'ozel-gorelilik/02-boy-kisalmasi',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { beta: 0.6, invGam: 0.8 },
        { beta: 0.8, invGam: 0.6 },
      ]);
      const L0 = rng.pick([50, 100, 150, 200, 250]);
      const L = L0 * cfg.invGam;
      const { choices, answer } = packChoices(
        rng,
        L,
        [
          { val: L0 / cfg.invGam, diag: 'Bölmek yerine çarptın! Hareketli cismin boyu uzamaz, KISALIR ($L < L_0$).' },
          { val: L0 * (1 - cfg.beta * cfg.beta), diag: '$\\sqrt{1 - v^2/c^2}$ ifadesinde karekökü almayı unuttun!' },
          { val: L0 * cfg.beta, diag: 'Kısalma faktörü yerine doğrudan $v/c$ ile çarptın.' },
        ],
        'm',
        0,
      );
      return {
        tag: 'Lorentz Boy Kısalması',
        diagram: { type: 'spaceship', beta: cfg.beta, L0 },
        prompt: `Durgun boyu $L_0 = ${L0}\\ \\text{m}$ olan bir uzay gemisi Dünya’nın yanından $v = ${fmt(cfg.beta, 1)}c$ hızıyla geçiyor. Dünya’daki gözlemci geminin boyunu kaç metre ölçer?`,
        hint: '$L = L_0 / \\gamma = L_0\\sqrt{1 - v^2/c^2}$.',
        choices,
        answer,
        steps: [
          `Kısalma faktörü: $\\sqrt{1 - ${fmt(cfg.beta, 1)}^2} = ${fmt(cfg.invGam, 1)}$.`,
          `Ölçülen boy: $L = L_0 \\sqrt{1 - v^2/c^2} = ${L0} \\cdot ${fmt(cfg.invGam, 1)} = ${fmt(L, 0)}\\ \\text{m}$.`,
        ],
        mistakeNote: 'Öz uzunluk $L_0$ her zaman en büyük boydur; hareket doğrultusundaki boy $L = L_0/\\gamma$ kadar kısalır.',
      };
    },
  },
  {
    id: 'rel-kinetic',
    unit: 'ozel-gorelilik',
    unitTitle: 'Özel Görelilik',
    lessonId: 'ozel-gorelilik/03-kutle-enerji-esdegerligi',
    difficulty: 3,
    build: (rng) => {
      const E0 = rng.pick([100, 200, 300, 400]);
      const gam = rng.pick([1.25, 1.5, 2, 3]);
      const Ek = (gam - 1) * E0;
      const { choices, answer } = packChoices(
        rng,
        Ek,
        [
          { val: gam * E0, diag: 'Durgun enerji $E_0$’ı çıkarmayı unutup toplam enerji $E = \\gamma E_0$’ı seçtin!' },
          { val: (gam + 1) * E0, diag: '$(\\gamma - 1)$ yerine $(\\gamma + 1)$ yazdın!' },
          { val: 0.5 * (1 - 1 / (gam * gam)) * E0, diag: 'Göreli formül yerine klasik $\\frac{1}{2}mv^2$ yaklaştırmasını kullandın!' },
        ],
        'MeV',
        0,
      );
      return {
        tag: 'Göreli Kinetik Enerji',
        prompt: `Durgun enerjisi $E_0 = mc^2 = ${E0}\\ \\text{MeV}$ olan bir parçacık, Lorentz çarpanı $\\gamma = ${fmt(gam, 2)}$ olacak biçimde hızlandırılıyor. Parçacığın göreli **kinetik enerjisi** ($E_k$) kaç $\\text{MeV}$’dir?`,
        hint: 'Toplam enerji $E = \\gamma E_0$, kinetik enerji $E_k = E - E_0 = (\\gamma - 1)E_0$.',
        choices,
        answer,
        steps: [
          `Toplam enerji: $E = \\gamma E_0 = ${fmt(gam, 2)} \\cdot ${E0} = ${fmt(gam * E0, 0)}\\ \\text{MeV}$.`,
          `Kinetik enerji: $E_k = (\\gamma - 1)E_0 = (${fmt(gam, 2)} - 1) \\cdot ${E0} = ${fmt(Ek, 0)}\\ \\text{MeV}$.`,
        ],
        mistakeNote: 'Toplam enerji $E = \\gamma mc^2$’dir; kinetik enerjiyi bulmak için durgun enerji $mc^2$ çıkarılmalıdır.',
      };
    },
  },

  // ═══════════════════ 14. KUANTUM MEKANİĞİ ═══════════════════
  {
    id: 'qtm-debroglie',
    unit: 'kuantum',
    unitTitle: 'Kuantum Mekaniğine Giriş',
    lessonId: 'kuantum/01-madde-dalgalari',
    difficulty: 1,
    build: (rng) => {
      const k = rng.pick([2, 3, 4]);
      const lam2 = rng.pick([0.1, 0.2, 0.3, 0.4]);
      const lam1 = lam2 * k;
      const { choices, answer } = packChoices(
        rng,
        lam2,
        [
          { val: lam1 * k, diag: 'Dalga boyunun momentumla doğru orantılı olduğunu sandın; $\\lambda = h/p$ ters orantılıdır!' },
          { val: lam1 / (k * k), diag: 'Karesiyle ters orantıladın; $\\lambda$ hızla ($v$) birinci kuvvetten ters orantılıdır.' },
          { val: lam1, diag: 'Hız değiştiğinde de Broglie dalga boyu sabit kalmaz!' },
        ],
        'nm',
        2,
      );
      return {
        tag: 'de Broglie Madde Dalgası',
        prompt: `de Broglie dalga boyu $\\lambda_1 = ${fmt(lam1, 2)}\\ \\text{nm}$ olan bir elektronun hızı (göreli olmayan bölgede) $${k}$ katına çıkarılıyor. Yeni dalga boyu $\\lambda_2$ kaç $\\text{nm}$ olur?`,
        hint: `$\\lambda = h / (mv)$ — hız $${k}$ katına çıkarsa $\\lambda$ nasıl değişir?`,
        choices,
        answer,
        steps: [
          `de Broglie bağıntısı: $\\lambda = \\dfrac{h}{mv}$ olduğundan $\\lambda$ ile $v$ ters orantılıdır.`,
          `$\\lambda_2 = \\dfrac{\\lambda_1}{${k}} = \\dfrac{${fmt(lam1, 2)}}{${k}} = ${fmt(lam2, 2)}\\ \\text{nm}$.`,
        ],
        mistakeNote: 'Hızlı parçacıkların momentumu büyük, de Broglie dalga boyu küçüktür.',
      };
    },
  },
  {
    id: 'qtm-heisenberg',
    unit: 'kuantum',
    unitTitle: 'Kuantum Mekaniğine Giriş',
    lessonId: 'kuantum/02-belirsizlik-ilkesi',
    difficulty: 2,
    build: (rng) => {
      const dx = rng.pick([0.1, 0.2, 0.25, 0.5]);
      const dp = 0.5 / dx;
      const { choices, answer } = packChoices(
        rng,
        dp,
        [
          { val: 1 / dx, diag: 'Heisenberg sınırındaki $\\frac{1}{2}$ çarpanını ($\\hbar/2$) unutup $1/\\Delta x$ hesapladın!' },
          { val: 0.5 * dx, diag: 'Bölmek yerine çarptın! $\\Delta x$ küçüldükçe $\\Delta p$ büyür.' },
          { val: 2 / dx, diag: 'Paydadaki $2$’yi paya çıkardın.' },
        ],
        'ħ',
        2,
      );
      return {
        tag: 'Heisenberg Belirsizlik Sınırı',
        prompt: `Doğal birimlerde ($\\hbar = 1$) minimum belirsizlikli bir kuantum dalga paketinin konum belirsizliği $\\Delta x = ${fmt(dx, 2)}$ olarak ölçülüyor. Bu parçacığın momentum belirsizliği $\\Delta p$ en az kaç $\\hbar$ olmalıdır?`,
        hint: '$\\Delta x \\cdot \\Delta p = \\dfrac{\\hbar}{2} \\implies \\Delta p = \\dfrac{0{,}5}{\\Delta x}\\,\\hbar$.',
        choices,
        answer,
        steps: [
          `Heisenberg sınırı: $\\Delta x \\cdot \\Delta p \\ge \\dfrac{\\hbar}{2}$.`,
          `$\\Delta p_{\\text{min}} = \\dfrac{0{,}5}{${fmt(dx, 2)}}\\,\\hbar = ${fmt(dp, 2)}\\,\\hbar$.`,
        ],
        mistakeNote: 'Konum ne kadar keskinleştirilirse ($\\Delta x \\downarrow$) momentum belirsizliği o kadar büyür ($\\Delta p \\uparrow$).',
      };
    },
  },
  {
    id: 'qtm-well',
    unit: 'kuantum',
    unitTitle: 'Kuantum Mekaniğine Giriş',
    lessonId: 'kuantum/03-kuantum-kuyusu',
    difficulty: 3,
    build: (rng) => {
      const E1 = rng.pick([1, 1.5, 2, 3]);
      const pair = rng.pick([
        [2, 1],
        [3, 1],
        [3, 2],
        [4, 2],
      ]);
      const [n2, n1] = pair;
      const Ephot = (n2 * n2 - n1 * n1) * E1;
      const { choices, answer } = packChoices(
        rng,
        Ephot,
        [
          { val: (n2 - n1) * E1, diag: '$E_n = n^2 E_1$ formülündeki kareyi ($n^2$) unutup doğrusal $(n_2 - n_1)E_1$ aldın!' },
          { val: n2 * n2 * E1, diag: 'Alt seviyenin ($E_{n_1}$) enerjisini çıkarmayı unutup yalnızca $E_{n_2}$’yi seçtin!' },
          { val: (n2 * n2 + n1 * n1) * E1, diag: 'İki enerji seviyesini çıkarmak yerine topladın!' },
        ],
        'eV',
        1,
      );
      return {
        tag: '1B Kuantum Kuyusu — Foton Salımı',
        diagram: { type: 'qwell', n2, n1, E1 },
        prompt: `Taban durum ($n = 1$) enerjisi $E_1 = ${fmt(E1, 1)}\\ \\text{eV}$ olan 1 boyutlu sonsuz bir kuantum kuyusundaki elektron, $n = ${n2}$ seviyesinden $n = ${n1}$ seviyesine iniyor. Salınan fotonun enerjisi kaç $\\text{eV}$’dir?`,
        hint: `$E_n = n^2 E_1$ ve $E_{\\text{foton}} = E_{${n2}} - E_{${n1}}$.`,
        choices,
        answer,
        steps: [
          `Seviye enerjileri: $E_{${n2}} = ${n2}^2 E_1 = ${fmt(n2 * n2 * E1, 1)}\\ \\text{eV}$ ve $E_{${n1}} = ${n1}^2 E_1 = ${fmt(n1 * n1 * E1, 1)}\\ \\text{eV}$.`,
          `Foton enerjisi: $E_{\\text{foton}} = E_{${n2}} - E_{${n1}} = ${fmt(n2 * n2 * E1, 1)} - ${fmt(n1 * n1 * E1, 1)} = ${fmt(Ephot, 1)}\\ \\text{eV}$.`,
        ],
        mistakeNote: '1B sonsuz kuyuda enerji seviyeleri $n^2$ ile büyür ($E_1, 4E_1, 9E_1, 16E_1\\dots$).',
      };
    },
  },

  // ═══════════════════ 15. NÜKLEER FİZİK ═══════════════════
  {
    id: 'nuc-halflife',
    unit: 'nukleer-fizik',
    unitTitle: 'Nükleer Fizik ve Radyoaktivite',
    lessonId: 'nukleer-fizik/01-radyoaktivite-ve-yari-omur',
    difficulty: 1,
    build: (rng) => {
      const n = rng.pick([2, 3, 4]);
      const th = rng.pick([3, 4, 5, 6]);
      const t = n * th;
      const base = rng.pick([20, 30, 40, 50]);
      const m0 = base * Math.pow(2, n);
      const { choices, answer } = packChoices(
        rng,
        base,
        [
          { val: m0 / (2 * n), diag: '$(1/2)^n$ yerine doğrusal olarak $2n$’ye böldün!' },
          { val: m0 / Math.pow(2, n - 1), diag: 'Geçen yarı ömür sayısını $1$ eksik saydın.' },
          { val: m0 - base, diag: 'Kalan miktar yerine bozunan miktarı seçtin!' },
        ],
        'g',
        0,
      );
      return {
        tag: 'Radyoaktif Yarı Ömür',
        diagram: { type: 'halflife', m0, th, n },
        prompt: `Yarı ömrü $T_{1/2} = ${th}\\ \\text{gün}$ olan radyoaktif bir izotopun başlangıç kütlesi $m_0 = ${m0}\\ \\text{g}$’dır. $t = ${t}\\ \\text{gün}$ sonra bu örnekten kaç gram **bozunmadan kalır**?`,
        hint: 'Önce yarı ömür sayısı $n = t / T_{1/2}$, sonra $m = m_0 (1/2)^n$.',
        choices,
        answer,
        steps: [
          `Geçen yarı ömür sayısı: $n = \\dfrac{${t}}{${th}} = ${n}$.`,
          `Kalan kütle: $m = ${m0} \\cdot \\left(\\dfrac{1}{2}\\right)^{${n}} = \\dfrac{${m0}}{${Math.pow(2, n)}} = ${base}\\ \\text{g}$.`,
        ],
        mistakeNote: 'Her yarı ömürde kalan miktar yarıya iner; $n$ yarı ömürde $2^n$’e bölünür.',
      };
    },
  },
  {
    id: 'nuc-binding',
    unit: 'nukleer-fizik',
    unitTitle: 'Nükleer Fizik ve Radyoaktivite',
    lessonId: 'nukleer-fizik/02-baglanma-enerjisi',
    difficulty: 2,
    build: (rng) => {
      const dm = rng.pick([0.02, 0.03, 0.04, 0.05]);
      const B = dm * 930;
      const { choices, answer } = packChoices(
        rng,
        B,
        [
          { val: dm * 93, diag: 'Ondalık basamak kayması ($930$ yerine $93$ ile çarptın).' },
          { val: 930 / dm, diag: 'Çarpmak yerine böldün; $B = \\Delta m \\cdot 930\\ \\text{MeV}$.' },
          { val: B * 2, diag: 'İki kat katsayı hatası yaptın.' },
        ],
        'MeV',
        1,
      );
      return {
        tag: 'Kütle Kusuru & Bağlanma Enerjisi',
        prompt: `Bir atom çekirdeğinin kütle kusuru $\\Delta m = ${fmt(dm, 2)}\\ \\text{akb}$ olarak ölçülüyor. $1\\ \\text{akb} = 930\\ \\text{MeV}/c^2$ alındığında bu çekirdeğin toplam bağlanma enerjisi kaç $\\text{MeV}$’dir?`,
        hint: '$B = \\Delta m \\cdot 930\\ \\text{MeV}$.',
        choices,
        answer,
        steps: [
          `Einstein kütle–enerji dönüşümü: $B = \\Delta m \\, c^2$.`,
          `$B = ${fmt(dm, 2)} \\cdot 930 = ${fmt(B, 1)}\\ \\text{MeV}$.`,
        ],
        mistakeNote: 'Çekirdek oluşurken eksilen $\\Delta m$ kütlesi doğrudan bağlanma enerjisi olarak açığa çıkar.',
      };
    },
  },
  {
    id: 'nuc-fission',
    unit: 'nukleer-fizik',
    unitTitle: 'Nükleer Fizik ve Radyoaktivite',
    lessonId: 'nukleer-fizik/03-fisyon-ve-fuzyon',
    difficulty: 3,
    build: (rng) => {
      const count = rng.pick([10, 15, 20, 25, 30]);
      const EGeV = count * 0.2; // 200 MeV = 0.2 GeV
      const { choices, answer } = packChoices(
        rng,
        EGeV,
        [
          { val: count * 200, diag: 'MeV cinsinden buldun ama soru $\\text{GeV}$ ($1\\ \\text{GeV} = 1000\\ \\text{MeV}$) istiyor!' },
          { val: EGeV * 10, diag: '$1\\ \\text{GeV} = 100\\ \\text{MeV}$ sandın; doğrusu $1000\\ \\text{MeV}$!' },
          { val: count / 2, diag: 'Fisyon başına $200\\ \\text{MeV} = 0{,}2\\ \\text{GeV}$ yerine $0{,}5\\ \\text{GeV}$ aldın.' },
        ],
        'GeV',
        1,
      );
      return {
        tag: 'Uranyum-235 Fisyon Enerjisi',
        prompt: `Her $^{235}\\text{U}$ çekirdeğinin fisyonunda $200\\ \\text{MeV}$ enerji açığa çıkıyor. Bir reaktörde $${count}$ çekirdek bölündüğünde toplam kaç $\\text{GeV}$ enerji açığa çıkar? ($1\\ \\text{GeV} = 1000\\ \\text{MeV}$)`,
        hint: 'Önce toplam MeV’yi bul, sonra $1000$’e bölerek GeV’ye çevir.',
        choices,
        answer,
        steps: [
          `Toplam enerji (MeV): $E = ${count} \\cdot 200 = ${count * 200}\\ \\text{MeV}$.`,
          `GeV dönüşümü: $E = \\dfrac{${count * 200}}{1000} = ${fmt(EGeV, 1)}\\ \\text{GeV}$.`,
        ],
        mistakeNote: 'Nükleer enerjide $1\\ \\text{GeV} = 10^3\\ \\text{MeV} = 10^9\\ \\text{eV}$ birim dönüşümüne dikkat et!',
      };
    },
  },

  // ═══════════════════ 16. ASTROFİZİK ═══════════════════
  {
    id: 'ast-kepler',
    unit: 'astrofizik',
    unitTitle: 'Astrofizik ve Kozmoloji',
    lessonId: 'astrofizik/01-kepler-yasalari',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { a: 4, T: 8 },
        { a: 9, T: 27 },
        { a: 16, T: 64 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.T,
        [
          { val: cfg.a * cfg.a, diag: '$T^2 = a^3$ yerine $T = a^2$ kullandın!' },
          { val: cfg.a * 3, diag: 'Küp almak yerine $3$ ile çarptın.' },
          { val: Math.sqrt(cfg.a), diag: 'Sadece $\\sqrt{a}$ aldın, küpünü ($(\\sqrt{a})^3$) almayı unuttun!' },
        ],
        'yıl',
        0,
      );
      return {
        tag: 'Kepler’in 3. Yasası (T² = a³)',
        diagram: { type: 'kepler', a: cfg.a },
        prompt: `Güneş çevresinde yarı büyük ekseni $a = ${cfg.a}\\ \\text{AU}$ olan bir eliptik yörüngede dolanan bir gök cisminin yörünge periyodu $T$ kaç Dünya yılıdır?`,
        hint: 'Kepler 3. Yasası: $T^2 = a^3 \\implies T = (\\sqrt{a})^3$.',
        choices,
        answer,
        steps: [
          `Kepler’in 3. yasası: $T^2 = a^3 = ${cfg.a}^3$.`,
          `$T = (\\sqrt{${cfg.a}})^3 = ${Math.sqrt(cfg.a)}^3 = ${cfg.T}\\ \\text{yıl}$.`,
        ],
        mistakeNote: 'Güneş Sistemi birimlerinde (AU ve yıl) $T^2 = a^3$ doğrudan geçerlidir.',
      };
    },
  },
  {
    id: 'ast-stefan',
    unit: 'astrofizik',
    unitTitle: 'Astrofizik ve Kozmoloji',
    lessonId: 'astrofizik/02-yildizlar-ve-hr-diyagrami',
    difficulty: 2,
    build: (rng) => {
      const R = rng.pick([1, 2, 3]);
      const T = rng.pick([2, 3]);
      const L = R * R * Math.pow(T, 4);
      const { choices, answer } = packChoices(
        rng,
        L,
        [
          { val: R * R * T * T, diag: 'Sıcaklığın $4.$ kuvveti ($T^4$) yerine karesini ($T^2$) aldın!' },
          { val: R * Math.pow(T, 4), diag: 'Yarıçapın karesini ($R^2$) almayı unutup yalnızca $R$ ile çarptın!' },
          { val: R * R * T * 4, diag: '$T^4$ yerine $4T$ hesapladın!' },
        ],
        'L☉',
        0,
      );
      return {
        tag: 'Stefan–Boltzmann Yıldız Parlaklığı',
        prompt: `Yarıçapı Güneş’in $${R}$ katı ($R = ${R}R_\\odot$) ve yüzey sıcaklığı Güneş’in $${T}$ katı ($T = ${T}T_\\odot$) olan bir yıldızın ışınım gücü ($L$), Güneş’in ışınım gücünün ($L_\\odot$) kaç katıdır?`,
        hint: '$L / L_\\odot = (R / R_\\odot)^2 (T / T_\\odot)^4$.',
        choices,
        answer,
        steps: [
          `Stefan–Boltzmann yasası: $L = 4\\pi R^2 \\sigma T^4$.`,
          `$\\dfrac{L}{L_\\odot} = (${R})^2 \\cdot (${T})^4 = ${R * R} \\cdot ${Math.pow(T, 4)} = ${L}\\,L_\\odot$.`,
        ],
        mistakeNote: 'Yıldız ışınım gücü sıcaklığa çok duyarlıdır: $T$ yalnızca $2$ kat artarsa $L$ tam $16$ kat büyür!',
      };
    },
  },
  {
    id: 'ast-hubble',
    unit: 'astrofizik',
    unitTitle: 'Astrofizik ve Kozmoloji',
    lessonId: 'astrofizik/03-genisleyen-evren-ve-hubble',
    difficulty: 3,
    build: (rng) => {
      const H0 = 70;
      const d = rng.pick([20, 30, 40, 60, 80, 120]);
      const v = H0 * d;
      const { choices, answer } = packChoices(
        rng,
        d,
        [
          { val: v * H0, diag: '$H_0$’a bölmek yerine çarptın! $d = v / H_0$.' },
          { val: d / 2, diag: 'Oran hesabında $2$’ye bölme hatası yaptın.' },
          { val: d * 10, diag: 'Bir sıfır fazla ekledin ($v / 70$ işleminde basamak kaydı).' },
        ],
        'Mpc',
        0,
      );
      return {
        tag: 'Hubble Yasası — Kozmik Mesafe',
        prompt: `Tayf çizgilerindeki kırmızıya kaymadan bizden $v = ${v}\\ \\text{km/s}$ hızla uzaklaştığı ölçülen bir galaksinin Dünya’ya uzaklığı kaç $\\text{Mpc}$’dir? ($H_0 = 70\\ \\text{km/(s}\\cdot\\text{Mpc)}$)`,
        hint: 'Hubble yasası: $v = H_0 d \\implies d = v / H_0$.',
        choices,
        answer,
        steps: [
          `Hubble yasası: $v = H_0 d$.`,
          `$d = \\dfrac{v}{H_0} = \\dfrac{${v}}{70} = ${d}\\ \\text{Mpc}$.`,
        ],
        mistakeNote: 'Uzaklaşma hızı ölçülerek Hubble yasasıyla galaksilerin kozmik mesafesi bulunabilir.',
      };
    },
  },

  // ═══════════════════ 17. GEOMETRİK OPTİK ═══════════════════
  {
    id: 'opt-mirror',
    unit: 'geometrik-optik',
    unitTitle: 'Geometrik Optik: Aynalar ve Mercekler',
    lessonId: 'geometrik-optik/01-kuresel-aynalar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { f: 10, dObj: 30, di: 15 },
        { f: 12, dObj: 20, di: 30 },
        { f: 15, dObj: 60, di: 20 },
        { f: 10, dObj: 15, di: 30 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.di,
        [
          { val: cfg.dObj - cfg.f, diag: 'Paydaları ters çevirmeden doğrudan $d_o - f$ çıkardın; doğrusu $\\frac{1}{d_i} = \\frac{1}{f} - \\frac{1}{d_o}$!' },
          { val: cfg.f + cfg.dObj, diag: 'Ayna denkleminde kesirleri toplamak yerine doğrudan $f + d_o$ topladın!' },
          { val: (cfg.f * cfg.dObj) / (cfg.f + cfg.dObj), diag: '$\\frac{1}{f} - \\frac{1}{d_o}$ yerine $\\frac{1}{f} + \\frac{1}{d_o}$ yaptın!' },
        ],
        'cm',
        1,
      );
      return {
        tag: 'Çukur Ayna Görüntü Uzaklığı',
        diagram: { type: 'mirror-ray', fVal: cfg.f, doVal: cfg.dObj },
        prompt: `Odak uzaklığı $f = ${cfg.f}\\ \\text{cm}$ olan bir çukur aynanın $d_o = ${cfg.dObj}\\ \\text{cm}$ önüne konulan cismin görüntüsü aynadan kaç $\\text{cm}$ uzakta oluşur?`,
        hint: 'Ayna denklemi: $\\dfrac{1}{d_i} = \\dfrac{1}{f} - \\dfrac{1}{d_o}$.',
        choices,
        answer,
        steps: [
          `Ayna denklemi: $\\dfrac{1}{d_i} = \\dfrac{1}{${cfg.f}} - \\dfrac{1}{${cfg.dObj}} = \\dfrac{1}{${cfg.di}}$.`,
          `Buradan görüntü uzaklığı $d_i = ${cfg.di}\\ \\text{cm}$ (gerçek ve ters) bulunur.`,
        ],
        mistakeNote: 'Çukur aynada $d_o > f$ iken $d_i > 0$ (gerçek) çıkar; ters çevirmeyi unutma!',
      };
    },
  },
  {
    id: 'opt-lens-mag',
    unit: 'geometrik-optik',
    unitTitle: 'Geometrik Optik: Aynalar ve Mercekler',
    lessonId: 'geometrik-optik/02-mercekler',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { f: 10, dObj: 15, di: 30, mag: 2 },
        { f: 12, dObj: 16, di: 48, mag: 3 },
        { f: 15, dObj: 20, di: 60, mag: 3 },
      ]);
      const ho = rng.pick([3, 4, 5, 6]);
      const hi = ho * cfg.mag;
      const { choices, answer } = packChoices(
        rng,
        hi,
        [
          { val: ho / cfg.mag, diag: 'Büyütme oranını $d_o / d_i$ olarak ters yazdın; doğrusu $|m| = d_i / d_o$!' },
          { val: cfg.di, diag: 'Görüntü boyu ($|h_i|$) yerine görüntü uzaklığını ($d_i$) seçtin!' },
          { val: ho * (cfg.f / cfg.dObj), diag: '$d_i$’yi bulmadan $f / d_o$ oranıyla çarptın.' },
        ],
        'cm',
        1,
      );
      return {
        tag: 'İnce Kenarlı Mercek — Büyütme',
        diagram: { type: 'lens-ray', fVal: cfg.f, doVal: cfg.dObj, ho },
        prompt: `Odak uzaklığı $f = ${cfg.f}\\ \\text{cm}$ olan ince kenarlı bir merceğin $d_o = ${cfg.dObj}\\ \\text{cm}$ önüne boyu $h_o = ${ho}\\ \\text{cm}$ olan bir cisim konuluyor. Oluşan görüntünün boyu kaç $\\text{cm}$’dir?`,
        hint: 'Önce $\\frac{1}{d_i} = \\frac{1}{f} - \\frac{1}{d_o}$, sonra $|h_i| = \\dfrac{d_i}{d_o} h_o$.',
        choices,
        answer,
        steps: [
          `İnce mercek denklemi: $\\dfrac{1}{d_i} = \\dfrac{1}{${cfg.f}} - \\dfrac{1}{${cfg.dObj}} = \\dfrac{1}{${cfg.di}} \\implies d_i = ${cfg.di}\\ \\text{cm}$.`,
          `Büyütme: $|m| = \\dfrac{d_i}{d_o} = \\dfrac{${cfg.di}}{${cfg.dObj}} = ${cfg.mag} \\implies |h_i| = ${cfg.mag} \\cdot ${ho} = ${hi}\\ \\text{cm}$.`,
        ],
        mistakeNote: 'Cisim $f$ ile $2f$ arasındaysa görüntü $2f$’nin dışında ve daima cisimden **büyük** oluşur.',
      };
    },
  },
  {
    id: 'opt-diopter',
    unit: 'geometrik-optik',
    unitTitle: 'Geometrik Optik: Aynalar ve Mercekler',
    lessonId: 'geometrik-optik/03-goz-ve-optik-aletler',
    difficulty: 3,
    build: (rng) => {
      const fCm = rng.pick([20, 25, 40, 50]);
      const fM = fCm / 100;
      const P = 1 / fM;
      const { choices, answer } = packChoices(
        rng,
        P,
        [
          { val: 1 / fCm, diag: `Odak uzaklığını santimetre olarak bıraktın! Diyoptri için metre ($f = ${fmt(fM, 2)}\\ \\text{m}$) kullanmalısın!` },
          { val: fM, diag: 'Ters çevirmeyi ($1/f$) unutup doğrudan metre cinsinden odak uzaklığını seçtin.' },
          { val: P * 2, diag: '$P = 1/f$ işleminde katsayı hatası yaptın.' },
        ],
        'D',
        2,
      );
      return {
        tag: 'Gözlük Numarası (Diyoptri Tuzağı!)',
        prompt: `Hipermetrop bir hasta için hazırlanan ince kenarlı gözlük camının odak uzaklığı $f = +${fCm}\\ \\text{cm}$’dir. Bu gözlüğün optik gücü (yakınsaması) kaç Diyoptri ($\\text{D}$)’dir?`,
        hint: `Önce cm’yi metreye çevir ($f = ${fmt(fM, 2)}\\ \\text{m}$), sonra $P = 1 / f$.`,
        choices,
        answer,
        steps: [
          `Birim dönüşümü: $f = ${fCm}\\ \\text{cm} = ${fmt(fM, 2)}\\ \\text{m}$.`,
          `Diyoptri hesabı: $P = \\dfrac{1}{f} = \\dfrac{1}{${fmt(fM, 2)}} = +${fmt(P, 2)}\\ \\text{D}$.`,
        ],
        mistakeNote: 'Diyoptri ($\\text{m}^{-1}$) hesabında odak uzaklığı her zaman **metre** cinsinden yazılır!',
      };
    },
  },

  // ═══════════════════ 18. SIĞAÇLAR, AC VE EM DALGALAR ═══════════════════
  {
    id: 'ac-cap-energy',
    unit: 'alternatif-akim',
    unitTitle: 'Sığaçlar, Alternatif Akım ve EM Dalgalar',
    lessonId: 'alternatif-akim/01-sigaclar-ve-rc',
    difficulty: 1,
    build: (rng) => {
      const Cmf = rng.pick([2, 4, 6, 8]);
      const V = rng.pick([10, 20, 30]);
      const E = 0.5 * (Cmf * 1e-3) * V * V;
      const { choices, answer } = packChoices(
        rng,
        E,
        [
          { val: Cmf * 1e-3 * V * V, diag: 'Sığaç enerjisindeki $\\frac{1}{2}$ katsayısını ($E = \\frac{1}{2}CV^2$) unuttun!' },
          { val: 0.5 * Cmf * 1e-3 * V, diag: 'Gerilimin karesini ($V^2$) almayı unutup $V$ ile çarptın!' },
          { val: Cmf * 1e-3 * V, diag: 'Enerji yerine depolanan yükü ($q = CV$) hesapladın!' },
        ],
        'J',
        2,
      );
      return {
        tag: 'Sığaçta Depolanan Enerji',
        diagram: { type: 'capacitor', Cmf, V },
        prompt: `Sığası $C = ${Cmf}\\ \\text{mF}$ ($${Cmf} \\times 10^{-3}\\ \\text{F}$) olan bir sığaç $V = ${V}\\ \\text{V}$ gerilimle tamamen şarj ediliyor. Sığaçta depolanan elektrik enerjisi kaç $\\text{Joule}$’dür?`,
        hint: '$E = \\frac{1}{2} C V^2$ ($1\\ \\text{mF} = 10^{-3}\\ \\text{F}$).',
        choices,
        answer,
        steps: [
          `Sığayı Farad’a çevir: $C = ${Cmf} \\times 10^{-3}\\ \\text{F}$.`,
          `Depolanan enerji: $E = \\frac{1}{2}CV^2 = \\frac{1}{2}(${Cmf} \\times 10^{-3})(${V})^2 = ${fmt(E, 2)}\\ \\text{J}$.`,
        ],
        mistakeNote: 'Sığaç enerjisi $E = \\frac{1}{2}CV^2$ olup gerilimin karesiyle büyür.',
      };
    },
  },
  {
    id: 'ac-transformer',
    unit: 'alternatif-akim',
    unitTitle: 'Sığaçlar, Alternatif Akım ve EM Dalgalar',
    lessonId: 'alternatif-akim/02-alternatif-akim-ve-transformator',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { N1: 200, N2: 600, V1: 40 },
        { N1: 400, N2: 100, V1: 200 },
        { N1: 150, N2: 450, V1: 60 },
        { N1: 500, N2: 100, V1: 220 },
      ]);
      const V2 = (cfg.V1 * cfg.N2) / cfg.N1;
      const { choices, answer } = packChoices(
        rng,
        V2,
        [
          { val: (cfg.V1 * cfg.N1) / cfg.N2, diag: 'Sarım oranını ters çevirdin! Doğrusu $V_2 = V_1(N_2/N_1)$.' },
          { val: cfg.V1, diag: 'Sarım sayıları farklıyken çıkış gerilimi girişe eşit kalmaz.' },
          { val: V2 * 2, diag: 'Çevirme oranında $2$ kat katsayı hatası yaptın.' },
        ],
        'V',
        0,
      );
      return {
        tag: 'İdeal AC Transformatör',
        diagram: { type: 'transformer', N1: cfg.N1, N2: cfg.N2, V1: cfg.V1 },
        prompt: `Primer sarımı $N_1 = ${cfg.N1}$, sekonder sarımı $N_2 = ${cfg.N2}$ olan ideal bir transformatörün girişine $V_1 = ${cfg.V1}\\ \\text{V}$ alternatif gerilim uygulanıyor. Sekonder çıkış gerilimi $V_2$ kaç Volt’tur?`,
        hint: '$\\dfrac{V_2}{V_1} = \\dfrac{N_2}{N_1}$.',
        choices,
        answer,
        steps: [
          `Transformatör denklemi: $V_2 = V_1 \\cdot \\dfrac{N_2}{N_1}$.`,
          `$V_2 = ${cfg.V1} \\cdot \\dfrac{${cfg.N2}}{${cfg.N1}} = ${fmt(V2, 0)}\\ \\text{V}$.`,
        ],
        mistakeNote: 'Gerilim sarım sayısıyla doğru orantılıdır: $N_2 > N_1$ ise yükseltici, $N_2 < N_1$ ise alçaltıcıdır.',
      };
    },
  },
  {
    id: 'ac-em-wave',
    unit: 'alternatif-akim',
    unitTitle: 'Sığaçlar, Alternatif Akım ve EM Dalgalar',
    lessonId: 'alternatif-akim/03-elektromanyetik-dalgalar',
    difficulty: 3,
    build: (rng) => {
      const fMHz = rng.pick([50, 60, 100, 150, 300]);
      const lam = 300 / fMHz;
      const { choices, answer } = packChoices(
        rng,
        lam,
        [
          { val: fMHz / 300, diag: '$c/f$ yerine $f/c$ böldün!' },
          { val: lam * 10, diag: '$1\\ \\text{MHz} = 10^6\\ \\text{Hz}$ üs dönüşümünde bir sıfır kaydırdın!' },
          { val: lam / 2, diag: 'Dalga boyu hesabında katsayı hatası yaptın.' },
        ],
        'm',
        1,
      );
      return {
        tag: 'Elektromanyetik Dalga Boyu (c = λf)',
        prompt: `Frekansı $f = ${fMHz}\\ \\text{MHz}$ ($${fMHz} \\times 10^6\\ \\text{Hz}$) olan bir radyo istasyonunun yaydığı elektromanyetik dalganın boşluktaki dalga boyu kaç metredir? ($c = 3 \\times 10^8\\ \\text{m/s}$)`,
        hint: `$\\lambda = c / f = (3 \\times 10^8) / (${fMHz} \\times 10^6)$.`,
        choices,
        answer,
        steps: [
          `EM dalga denklemi: $c = \\lambda f \\implies \\lambda = \\dfrac{c}{f}$.`,
          `$\\lambda = \\dfrac{3 \\times 10^8}{${fMHz} \\times 10^6} = \\dfrac{300}{${fMHz}} = ${fmt(lam, 1)}\\ \\text{m}$.`,
        ],
        mistakeNote: 'Boşlukta tüm EM dalgalar $c = 3 \\times 10^8\\ \\text{m/s}$ hızla gider; $1\\ \\text{MHz} = 10^6\\ \\text{Hz}$’dir.',
      };
    },
  },

  // ═══════════════════ 19. KATIHÂL & YARI İLETKENLER ═══════════════════
  {
    id: 'sem-led-wave',
    unit: 'yari-iletkenler',
    unitTitle: 'Katıhâl Fiziği ve Yarı İletkenler',
    lessonId: 'yari-iletkenler/02-diyot-ve-led',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { Eg: 2.0, lam: 620 },
        { Eg: 2.48, lam: 500 },
        { Eg: 3.1, lam: 400 },
        { Eg: 1.55, lam: 800 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.lam,
        [
          { val: cfg.Eg * 124, diag: '$1240 / E_g$ yerine $E_g$ ile çarptın!' },
          { val: cfg.lam / 2, diag: 'Dalga boyu hesabında $2$’ye bölme hatası yaptın.' },
          { val: cfg.lam * 2, diag: 'Dalga boyu hesabında $2$ ile çarpma hatası yaptın.' },
        ],
        'nm',
        0,
      );
      return {
        tag: 'LED Bant Aralığı & Dalga Boyu',
        diagram: { type: 'bandgap', Eg: cfg.Eg },
        prompt: `Yasak enerji aralığı $E_g = ${fmt(cfg.Eg, 2)}\\ \\text{eV}$ olan bir yarı iletken LED’in elektron–oyuk birleşmesiyle yaydığı ışığın dalga boyu kaç $\\text{nm}$’dir? ($hc = 1240\\ \\text{eV}\\cdot\\text{nm}$)`,
        hint: `$\\lambda = hc / E_g = 1240 / ${fmt(cfg.Eg, 2)}$.`,
        choices,
        answer,
        steps: [
          `Foton enerjisi bant aralığına eşittir: $E_g = \\dfrac{hc}{\\lambda}$.`,
          `$\\lambda = \\dfrac{1240}{${fmt(cfg.Eg, 2)}} = ${cfg.lam}\\ \\text{nm}$.`,
        ],
        mistakeNote: 'Bant aralığı $E_g$ büyüdükçe LED’in yaydığı fotonun dalga boyu $\\lambda$ kısalır (kırmızıdan maviye kayar).',
      };
    },
  },
  {
    id: 'sem-led-res',
    unit: 'yari-iletkenler',
    unitTitle: 'Katıhâl Fiziği ve Yarı İletkenler',
    lessonId: 'yari-iletkenler/02-diyot-ve-led',
    difficulty: 2,
    build: (rng) => {
      const Vsup = rng.pick([5, 6, 9, 12]);
      const Vled = 2;
      const ImA = rng.pick([10, 20, 25]);
      const R = ((Vsup - Vled) / ImA) * 1000;
      const { choices, answer } = packChoices(
        rng,
        R,
        [
          { val: (Vsup / ImA) * 1000, diag: 'LED üzerindeki $V_{\\text{LED}} = 2\\ \\text{V}$ gerilim düşüşünü çıkarmayı unutup doğrudan $V_{\\text{pil}}/I$ böldün!' },
          { val: ((Vsup + Vled) / ImA) * 1000, diag: '$V_{\\text{LED}}$’yi çıkarmak yerine topladın!' },
          { val: (Vsup - Vled) / ImA, diag: 'miliamperi ($\\text{mA} = 10^{-3}\\ \\text{A}$) Amper’e çevirmeyi unuttun!' },
        ],
        'Ω',
        0,
      );
      return {
        tag: 'LED Koruma Direnci Tasarımı',
        prompt: `Üzerinde $V_{\\text{LED}} = 2\\ \\text{V}$ gerilim düşüren bir LED, $V = ${Vsup}\\ \\text{V}$ doğru akım kaynağına seri bir koruma direnciyle bağlanıyor. LED’den $I = ${ImA}\\ \\text{mA}$ akım geçmesi için direnç $R$ kaç $\\Omega$ olmalıdır?`,
        hint: `$V_R = ${Vsup} - 2 = ${Vsup - 2}\\ \\text{V}$, $I = ${ImA} \\times 10^{-3}\\ \\text{A}$ ve $R = V_R / I$.`,
        choices,
        answer,
        steps: [
          `Direnç üzerindeki gerilim: $V_R = V - V_{\\text{LED}} = ${Vsup} - 2 = ${Vsup - 2}\\ \\text{V}$.`,
          `Ohm yasası: $R = \\dfrac{V_R}{I} = \\dfrac{${Vsup - 2}}{${fmt(ImA / 1000, 3)}} = ${R}\\ \\Omega$.`,
        ],
        mistakeNote: 'LED devresinde koruma direnci $R = (V_{\\text{kaynak}} - V_{\\text{LED}}) / I$ ile seçilir ve $I$ Amper cinsinden yazılır.',
      };
    },
  },
  {
    id: 'sem-transistor',
    unit: 'yari-iletkenler',
    unitTitle: 'Katıhâl Fiziği ve Yarı İletkenler',
    lessonId: 'yari-iletkenler/03-superiletkenler-ve-transistor',
    difficulty: 3,
    build: (rng) => {
      const beta = rng.pick([80, 100, 120, 150]);
      const Ib = rng.pick([0.2, 0.4, 0.5, 0.8]);
      const Ic = beta * Ib;
      const { choices, answer } = packChoices(
        rng,
        Ic,
        [
          { val: beta / Ib, diag: '$I_C = \\beta I_B$ çarpımı yerine böldün!' },
          { val: Ic + Ib, diag: 'Kollektör akımı $I_C$ yerine emiter akımı $I_E = I_C + I_B$’yi seçtin!' },
          { val: Ic / 2, diag: 'Akım kazancı çarpımında katsayı hatası yaptın.' },
        ],
        'mA',
        1,
      );
      return {
        tag: 'Transistör Akım Kazancı (β)',
        prompt: `Akım kazancı $\\beta = ${beta}$ olan bir BJT transistörün baz ucuna $I_B = ${fmt(Ib, 1)}\\ \\text{mA}$ akım veriliyor. Kollektör akımı $I_C$ kaç $\\text{mA}$ olur?`,
        hint: '$I_C = \\beta \\cdot I_B$.',
        choices,
        answer,
        steps: [
          `Transistör akım kazancı bağıntısı: $I_C = \\beta \\, I_B$.`,
          `$I_C = ${beta} \\cdot ${fmt(Ib, 1)} = ${fmt(Ic, 1)}\\ \\text{mA}$.`,
        ],
        mistakeNote: 'Küçük bir baz akımı $I_B$, $\\beta$ katı kadar büyük kollektör akımını ($I_C$) kontrol eder.',
      };
    },
  },

  // ═══════════════════ 20. PARÇACIK FİZİĞİ & STANDART MODEL ═══════════════════
  {
    id: 'prt-quark-charge',
    unit: 'parcacik-fizigi',
    unitTitle: 'Parçacık Fiziği ve Standart Model',
    lessonId: 'parcacik-fizigi/01-kuarklar-ve-hadronlar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { title: 'Δ++ Baryonu (uuu)', qList: ['u', 'u', 'u'], sumExpr: '+\\frac{2}{3} + \\frac{2}{3} + \\frac{2}{3}', Q: 2 },
        { title: 'Proton (uud)', qList: ['u', 'u', 'd'], sumExpr: '+\\frac{2}{3} + \\frac{2}{3} - \\frac{1}{3}', Q: 1 },
        { title: 'Pion+ Mezonu (u d̄)', qList: ['u', 'd̄'], sumExpr: '+\\frac{2}{3} + \\frac{1}{3}', Q: 1 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.Q,
        [
          { val: 0, diag: 'Kuark yüklerini toplarken işaret hatası yaptın ($u = +2/3e$, $d = -1/3e$, $\\bar{d} = +1/3e$).' },
          { val: 3, diag: 'Her kuarkın yükünü $+1e$ sandın; kuarklar kesirli yük taşır!' },
          { val: cfg.Q === 2 ? 1 : 2, diag: 'Kesir toplamında payı yanlış topladın!' },
        ],
        'e',
        0,
      );
      return {
        tag: 'Kuarklardan Hadron Yükü',
        diagram: { type: 'quarks', qList: cfg.qList, title: cfg.title },
        prompt: `Yukarı kuarkın yükü $q_u = +\\frac{2}{3}e$, aşağı kuarkın yükü $q_d = -\\frac{1}{3}e$ (antikuark $\\bar{d} = +\\frac{1}{3}e$) olduğuna göre **${cfg.title}** parçacığının toplam elektrik yükü kaç $e$’dir?`,
        hint: 'İçindeki kuarkların kesirli yüklerini doğrudan topla.',
        choices,
        answer,
        steps: [
          `Kuark yükleri toplamı: $Q = ${cfg.sumExpr} = +${cfg.Q}e$.`,
        ],
        mistakeNote: 'Kesirli kuark yükleri ($+2/3, -1/3$) hadron oluşturduğunda her zaman tam sayı yük verir!',
      };
    },
  },
  {
    id: 'prt-annihilation',
    unit: 'parcacik-fizigi',
    unitTitle: 'Parçacık Fiziği ve Standart Model',
    lessonId: 'parcacik-fizigi/02-dort-temel-kuvvet',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { name: 'elektron–pozitron', m: 0.51 },
        { name: 'müon–antimüon', m: 105.7 },
        { name: 'proton–antiproton', m: 938 },
      ]);
      const Etot = 2 * cfg.m;
      const { choices, answer } = packChoices(
        rng,
        Etot,
        [
          { val: cfg.m, diag: 'Yalnızca tek parçacığın enerjisini aldın; hem parçacık hem antiparçacık enerjiye dönüşür ($2mc^2$)!' },
          { val: cfg.m / 2, diag: 'Çarpmak yerine ikiye böldün!' },
          { val: 4 * cfg.m, diag: '$2$ yerine $4$ ile çarptın.' },
        ],
        'MeV',
        2,
      );
      return {
        tag: 'Madde–Antimadde Çift Yok Oluş',
        prompt: `Durgun enerjisi $E_0 = ${fmt(cfg.m, 2)}\\ \\text{MeV}$ olan bir parçacık, kendi antiparçacığıyla (**${cfg.name}**) durgun hâlde birleşerek tamamen gama fotonlarına dönüşüyor. Açığa çıkan **toplam foton enerjisi** kaç $\\text{MeV}$’dir?`,
        hint: 'İki parçacığın toplam durgun enerjisi: $E_{\\text{toplam}} = 2 E_0$.',
        choices,
        answer,
        steps: [
          `Parçacık ve antiparçacık eşit durgun kütleye sahiptir: $E_{\\text{toplam}} = E_0 + E_0 = 2 E_0$.`,
          `$E_{\\text{toplam}} = 2 \\cdot ${fmt(cfg.m, 2)} = ${fmt(Etot, 2)}\\ \\text{MeV}$.`,
        ],
        mistakeNote: 'Çift yok oluşta toplam enerji $2mc^2$’dir; momentum korunumu için en az $2$ zıt yönlü foton çıkar.',
      };
    },
  },
  {
    id: 'prt-collider',
    unit: 'parcacik-fizigi',
    unitTitle: 'Parçacık Fiziği ve Standart Model',
    lessonId: 'parcacik-fizigi/03-cern-ve-higgs',
    difficulty: 3,
    build: (rng) => {
      const Ebeam = rng.pick([4, 5, 6.5, 7]); // TeV
      const sRoot = 2 * Ebeam; // TeV
      const count = Math.round(sRoot / 0.125); // 125 GeV = 0.125 TeV
      const { choices, answer } = packChoices(
        rng,
        count,
        [
          { val: Math.round(Ebeam / 0.125), diag: 'Zıt yönlü iki protonun toplam enerjisi ($2E_{\\text{demet}}$) yerine tek protonun enerjisini aldın!' },
          { val: Math.round(sRoot * 125), diag: 'Bölmek yerine $125$ ile çarptın!' },
          { val: Math.round(count / 2), diag: 'İki kat katsayı hatası yaptın.' },
        ],
        'adet',
        0,
      );
      return {
        tag: 'CERN LHC & Higgs Enerji Eşdeğeri',
        prompt: `CERN’deki çarpıştırıcıda zıt yönlerden her biri $E_{\\text{demet}} = ${fmt(Ebeam, 1)}\\ \\text{TeV}$ enerjili iki proton kafa kafaya çarpıştırılıyor. Toplam kütle merkezi enerjisi ($\\sqrt{s}$), kütlesi $125\\ \\text{GeV}$ ($0{,}125\\ \\text{TeV}$) olan kaç adet Higgs bozonunun durgun enerjisine eşittir?`,
        hint: 'Önce $\\sqrt{s} = 2 E_{\\text{demet}}$, sonra $0{,}125\\ \\text{TeV}$’ye böl.',
        choices,
        answer,
        steps: [
          `Toplam çarpışma enerjisi: $\\sqrt{s} = 2 \\cdot ${fmt(Ebeam, 1)} = ${fmt(sRoot, 1)}\\ \\text{TeV}$.`,
          `Higgs eşdeğeri: $N = \\dfrac{${fmt(sRoot, 1)}}{0{,}125} = ${count}\\ \\text{adet}$.`,
        ],
        mistakeNote: 'Kafa kafaya çarpışmada toplam enerji $2E_{\\text{demet}}$’tir ve $1\\ \\text{TeV} = 1000\\ \\text{GeV}$’dir.',
      };
    },
  },

  // ═══════════════════ 21. MADDE VE ÖZELLİKLERİ ═══════════════════
  {
    id: 'mat-density',
    unit: 'madde-ve-ozellikleri',
    unitTitle: 'Madde ve Özellikleri',
    lessonId: 'madde-ve-ozellikleri/01-ozkutle-ve-karisimlar',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { d1: 2, v1: 100, d2: 5, v2: 200, dm: 4 },
        { d1: 1, v1: 150, d2: 3, v2: 150, dm: 2 },
        { d1: 1, v1: 200, d2: 4, v2: 100, dm: 2 },
        { d1: 2, v1: 100, d2: 4, v2: 300, dm: 3.5 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.dm,
        [
          { val: (cfg.d1 + cfg.d2) / 2, diag: 'Hacimler farklıyken doğrudan aritmetik ortalama $(d_1+d_2)/2$ alınmaz; $m_{\\text{top}}/V_{\\text{top}}$ hesapla!' },
          { val: cfg.d1 + cfg.d2, diag: 'Özkütleleri doğrudan topladın; karışım özkütlesi daima $d_1$ ile $d_2$ arasındadır!' },
          { val: cfg.d2, diag: 'Karışım tek başına büyük sıvının özkütlesine eşit olamaz.' },
        ],
        'g/cm³',
        1,
      );
      return {
        tag: 'Sıvı Karışımı Özkütlesi',
        diagram: { type: 'density-mix', d1: cfg.d1, v1: cfg.v1, d2: cfg.d2, v2: cfg.v2 },
        prompt: `Özkütlesi $d_1 = ${cfg.d1}\\ \\text{g/cm}^3$ olan sıvıdan $V_1 = ${cfg.v1}\\ \\text{cm}^3$ ile özkütlesi $d_2 = ${cfg.d2}\\ \\text{g/cm}^3$ olan sıvıdan $V_2 = ${cfg.v2}\\ \\text{cm}^3$ türdeş olarak karıştırılıyor. Karışımın özkütlesi kaç $\\text{g/cm}^3$’tür?`,
        hint: '$d_{\\text{kar}} = \\dfrac{d_1 V_1 + d_2 V_2}{V_1 + V_2}$.',
        choices,
        answer,
        steps: [
          `Toplam kütle: $m_{\\text{top}} = ${cfg.d1}\\cdot ${cfg.v1} + ${cfg.d2}\\cdot ${cfg.v2} = ${cfg.d1 * cfg.v1 + cfg.d2 * cfg.v2}\\ \\text{g}$.`,
          `Karışım: $d_{\\text{kar}} = \\dfrac{${cfg.d1 * cfg.v1 + cfg.d2 * cfg.v2}}{${cfg.v1 + cfg.v2}} = ${fmt(cfg.dm, 1)}\\ \\text{g/cm}^3$.`,
        ],
        mistakeNote: 'Karışım özkütlesi her zaman $d_1$ ile $d_2$ arasında ve hacmi büyük olana yakındır.',
      };
    },
  },
  {
    id: 'mat-capillary',
    unit: 'madde-ve-ozellikleri',
    unitTitle: 'Madde ve Özellikleri',
    lessonId: 'madde-ve-ozellikleri/02-adezyon-kohezyon-kilcallik',
    difficulty: 2,
    build: (rng) => {
      const r1 = rng.pick([2, 3, 4]);
      const h1 = rng.pick([6, 8, 10, 12]);
      const r2 = rng.pick([0.5, 1]);
      const h2 = (h1 * r1) / r2;
      const { choices, answer } = packChoices(
        rng,
        h2,
        [
          { val: (h1 * r2) / r1, diag: 'Kılcallığı yarıçapla doğru orantılı sandın; boru inceldikçe sıvı DAHA ÇOK yükselir ($h \\propto 1/r$)!' },
          { val: h1, diag: 'Yarıçap değiştiğinde kılcal yükselme sabit kalmaz.' },
          { val: h2 / 2, diag: 'Oran hesabında $2$’ye bölme hatası yaptın.' },
        ],
        'mm',
        0,
      );
      return {
        tag: 'Kılcallık (Jurin Oranı)',
        prompt: `Yarıçapı $r_1 = ${r1}\\ \\text{mm}$ olan cam boruda $h_1 = ${h1}\\ \\text{mm}$ yükselen su, yarıçapı $r_2 = ${fmt(r2, 1)}\\ \\text{mm}$ olan özdeş cam boruda kaç $\\text{mm}$ yükselir?`,
        hint: 'Kılcallıkta $h \\propto 1/r \\implies h_1 r_1 = h_2 r_2$.',
        choices,
        answer,
        steps: [
          `Ters orantı: $h_2 = h_1 \\cdot \\dfrac{r_1}{r_2} = ${h1} \\cdot \\dfrac{${r1}}{${fmt(r2, 1)}} = ${h2}\\ \\text{mm}$.`,
        ],
        mistakeNote: 'Boru inceldikçe ($r \\downarrow$) kılcallık yükselmesi ($h \\uparrow$) ters orantılı büyür.',
      };
    },
  },
  {
    id: 'mat-strength',
    unit: 'madde-ve-ozellikleri',
    unitTitle: 'Madde ve Özellikleri',
    lessonId: 'madde-ve-ozellikleri/03-dayaniklilik-ve-esneklik',
    difficulty: 3,
    build: (rng) => {
      const h1 = rng.pick([5, 8, 10, 12]);
      const k = rng.pick([2, 3, 4]);
      const h2 = h1 * k;
      const { choices, answer } = packChoices(
        rng,
        k,
        [
          { val: k * k, diag: 'Silindirin kendi ağırlığına dayanıklılığı $1/h$’dir; karesini aldın!' },
          { val: 1 / k, diag: 'Kısa olan silindir DAHA dayanıklıdır; oranı ters çevirdin!' },
          { val: k * k * k, diag: 'Hacim oranını ($k^3$) seçtin, dayanıklılık $A/V = 1/h$ oranıdır.' },
        ],
        'kat',
        0,
      );
      return {
        tag: 'Dayanıklılık (D ∝ 1/h)',
        prompt: `Aynı maddeden yapılmış iki dolu silindirden birincisinin yüksekliği $h_1 = ${h1}\\ \\text{cm}$, ikincisinin yüksekliği $h_2 = ${h2}\\ \\text{cm}$’dir. Birinci silindirin kendi ağırlığına karşı dayanıklılığı, ikincisinin kaç katıdır?`,
        hint: 'Düzgün silindirde $D \\propto A/V = 1/h \\implies D_1/D_2 = h_2/h_1$.',
        choices,
        answer,
        steps: [
          `Dayanıklılık oranı: $\\dfrac{D_1}{D_2} = \\dfrac{1/h_1}{1/h_2} = \\dfrac{${h2}}{${h1}} = ${k}$ katıdır.`,
        ],
        mistakeNote: 'Düzgün yükselen cisimlerde kendi ağırlığına dayanıklılık yarıçaptan bağımsız, yükseklikle ters orantılıdır.',
      };
    },
  },

  // ═══════════════════ 22. ISI, SICAKLIK VE GENLEŞME ═══════════════════
  {
    id: 'thm-calorim',
    unit: 'isi-ve-sicaklik',
    unitTitle: 'Isı, Sıcaklık ve Genleşme',
    lessonId: 'isi-ve-sicaklik/01-isi-ve-ozisi',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { m1: 100, T1: 80, m2: 200, T2: 20, Td: 40 },
        { m1: 200, T1: 70, m2: 100, T2: 10, Td: 50 },
        { m1: 100, T1: 90, m2: 300, T2: 10, Td: 30 },
        { m1: 150, T1: 60, m2: 150, T2: 20, Td: 40 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.Td,
        [
          { val: (cfg.T1 + cfg.T2) / 2, diag: 'Kütleler farklıyken doğrudan aritmetik ortalama alınmaz; $(m_1 T_1 + m_2 T_2)/(m_1 + m_2)$ kullan!' },
          { val: cfg.T1 - cfg.T2, diag: 'Denge sıcaklığı yerine sıcaklık farkını ($T_1 - T_2$) buldun.' },
          { val: cfg.Td + 10, diag: 'Ağırlıklı ortalama hesabında kayma yaptın.' },
        ],
        '°C',
        0,
      );
      return {
        tag: 'Isıl Denge Sıcaklığı',
        prompt: `$${cfg.T1}^\\circ\\text{C}$ sıcaklıktaki $m_1 = ${cfg.m1}\\ \\text{g}$ su ile $${cfg.T2}^\\circ\\text{C}$ sıcaklıktaki $m_2 = ${cfg.m2}\\ \\text{g}$ su ısıca yalıtılmış kapta karıştırılıyor. Denge sıcaklığı kaç $^\\circ\\text{C}$ olur?`,
        hint: '$T_{\\text{denge}} = \\dfrac{m_1 T_1 + m_2 T_2}{m_1 + m_2}$.',
        choices,
        answer,
        steps: [
          `Aynı cins sıvıda $c$ sadeleşir: $T_{\\text{denge}} = \\dfrac{${cfg.m1}\\cdot ${cfg.T1} + ${cfg.m2}\\cdot ${cfg.T2}}{${cfg.m1} + ${cfg.m2}} = ${cfg.Td}^\\circ\\text{C}$.`,
        ],
        mistakeNote: 'Denge sıcaklığı her zaman iki sıcaklık arasında ve kütlesi/ısı sığası büyük olana daha yakındır.',
      };
    },
  },
  {
    id: 'thm-phase',
    unit: 'isi-ve-sicaklik',
    unitTitle: 'Isı, Sıcaklık ve Genleşme',
    lessonId: 'isi-ve-sicaklik/02-hal-degisimi',
    difficulty: 2,
    build: (rng) => {
      const m = rng.pick([10, 20, 30, 40]);
      const Tson = rng.pick([20, 30, 40, 50]);
      const Q = m * 80 + m * 1 * Tson;
      const { choices, answer } = packChoices(
        rng,
        Q,
        [
          { val: m * 80, diag: `Buzu erittin ($mL_e$) ama oluşan suyu $${Tson}^\\circ\\text{C}$’ye ısıtmayı ($mc\\Delta T$) unuttun!` },
          { val: m * Tson, diag: `Erime ısısı $mL_e = ${m * 80}\\ \\text{cal}$’ı eklemeyi unuttun!` },
          { val: m * 80 - m * Tson, diag: 'İki ısıyı toplamak yerine çıkardın!' },
        ],
        'cal',
        0,
      );
      return {
        tag: 'Erime + Isıtma Toplam Isı',
        diagram: { type: 'phase-curve', m, Tson },
        prompt: `$0^\\circ\\text{C}$’deki $m = ${m}\\ \\text{g}$ buzu önce tamamen eritip ardından sıcaklığını $${Tson}^\\circ\\text{C}$’ye çıkarmak için toplam kaç kalori ısı gerekir? ($L_e = 80\\ \\text{cal/g}$, $c_{\\text{su}} = 1\\ \\text{cal/(g}\\cdot^\\circ\\text{C)}$)`,
        hint: '$Q_{\\text{top}} = m L_e + m c \\Delta T$.',
        choices,
        answer,
        steps: [
          `Erime ısısı ($0^\\circ\\text{C}$ sabit): $Q_1 = ${m} \\cdot 80 = ${m * 80}\\ \\text{cal}$.`,
          `Suyu ısıtma: $Q_2 = ${m} \\cdot 1 \\cdot ${Tson} = ${m * Tson}\\ \\text{cal} \\implies Q_{\\text{top}} = ${Q}\\ \\text{cal}$.`,
        ],
        mistakeNote: 'Hâl değişimi ($mL$) ve sıcaklık artışı ($mc\\Delta T$) aşamalarını ayrı ayrı hesaplayıp topla!',
      };
    },
  },
  {
    id: 'thm-expand',
    unit: 'isi-ve-sicaklik',
    unitTitle: 'Isı, Sıcaklık ve Genleşme',
    lessonId: 'isi-ve-sicaklik/03-isil-genlesme-ve-iletim',
    difficulty: 3,
    build: (rng) => {
      const L0 = rng.pick([10, 20, 25, 40]); // m
      const alphaNum = rng.pick([1.2, 1.5, 2.0]); // ×10^-5
      const dT = rng.pick([40, 50, 100]);
      const dLmm = L0 * alphaNum * 1e-5 * dT * 1000;
      const { choices, answer } = packChoices(
        rng,
        dLmm,
        [
          { val: dLmm / 10, diag: 'Metre → milimetre ($\\times 1000$) dönüşümünde bir sıfır eksik bıraktın!' },
          { val: dLmm * 10, diag: 'Üs hesabında ($10^{-5} \\times 10^3$) bir sıfır fazla ekledin!' },
          { val: dLmm / 2, diag: 'Çarpım adımında katsayı hatası yaptın.' },
        ],
        'mm',
        1,
      );
      return {
        tag: 'Boyca Isıl Genleşme (ΔL)',
        prompt: `Uzunluğu $L_0 = ${L0}\\ \\text{m}$ olan bir çelik köprü kirişinin boyca genleşme katsayısı $\\alpha = ${fmt(alphaNum, 1)} \\times 10^{-5}\\ ^\\circ\\text{C}^{-1}$’dir. Sıcaklık $\\Delta T = ${dT}^\\circ\\text{C}$ arttığında kiriş kaç $\\text{mm}$ uzar?`,
        hint: '$\\Delta L = L_0 \\alpha \\Delta T$ (metre) $\\times 1000$ (milimetre).',
        choices,
        answer,
        steps: [
          `$\\Delta L = ${L0} \\cdot (${fmt(alphaNum, 1)} \\times 10^{-5}) \\cdot ${dT} = ${fmt(dLmm / 1000, 4)}\\ \\text{m} = ${fmt(dLmm, 1)}\\ \\text{mm}$.`,
        ],
        mistakeNote: '$\\Delta L = L_0 \\alpha \\Delta T$ sonucu $L_0$ ile aynı birimde (metre) çıkar; mm için $1000$ ile çarp.',
      };
    },
  },

  // ═══════════════════ 23. DALGA OPTİĞİ ═══════════════════
  {
    id: 'wop-young',
    unit: 'dalga-optigi',
    unitTitle: 'Dalga Optiği: Girişim, Kırınım ve Polarizasyon',
    lessonId: 'dalga-optigi/01-young-cift-yarik',
    difficulty: 1,
    build: (rng) => {
      const cfg = rng.pick([
        { L: 2, lam: 600, d: 0.4, dx: 3 },
        { L: 1, lam: 500, d: 0.5, dx: 1 },
        { L: 2, lam: 500, d: 0.25, dx: 4 },
        { L: 1.5, lam: 600, d: 0.3, dx: 3 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.dx,
        [
          { val: cfg.dx * 2, diag: 'Çift yarıkta tüm saçaklar $\\Delta x$ genişliğindedir; $2\\Delta x$ tek yarık merkezi içindir!' },
          { val: cfg.dx / 2, diag: 'Bölme işleminde $2$ kat kayma yaptın.' },
          { val: cfg.dx * 10, diag: '$\\text{nm} \\to \\text{m}$ ($10^{-9}$) ve $\\text{mm} \\to \\text{m}$ ($10^{-3}$) dönüşümünde üs hatası!' },
        ],
        'mm',
        1,
      );
      return {
        tag: 'Young Çift Yarık Saçak Aralığı',
        diagram: { type: 'young-slit', L: cfg.L, lam: cfg.lam, d: cfg.d },
        prompt: `Yarıklar arası uzaklık $d = ${fmt(cfg.d, 2)}\\ \\text{mm}$, perde uzaklığı $L = ${fmt(cfg.L, 1)}\\ \\text{m}$ olan Young deneyinde $\\lambda = ${cfg.lam}\\ \\text{nm}$ dalga boylu ışık kullanılıyor. Saçak aralığı $\\Delta x$ kaç $\\text{mm}$’dir?`,
        hint: '$\\Delta x = L \\lambda / d$ (tüm birimleri metreye çevirip sonucu $1000$’le mm yap).',
        choices,
        answer,
        steps: [
          `$\\Delta x = \\dfrac{${fmt(cfg.L, 1)} \\cdot (${cfg.lam} \\times 10^{-9})}{${fmt(cfg.d, 2)} \\times 10^{-3}} = ${fmt(cfg.dx, 1)}\\ \\text{mm}$.`,
        ],
        mistakeNote: 'Young deneyinde $\\Delta x = L\\lambda/(dn)$; dalga boyu büyüdükçe veya yarıklar yaklaştıkça saçaklar genişler.',
      };
    },
  },
  {
    id: 'wop-sslit',
    unit: 'dalga-optigi',
    unitTitle: 'Dalga Optiği: Girişim, Kırınım ve Polarizasyon',
    lessonId: 'dalga-optigi/02-tek-yarik-kirinimi',
    difficulty: 2,
    build: (rng) => {
      const dx = rng.pick([1.5, 2, 2.5, 3, 4]);
      const centerW = 2 * dx;
      const { choices, answer } = packChoices(
        rng,
        centerW,
        [
          { val: dx, diag: 'Tek yarıkta merkezi aydınlık saçak $\\Delta x$ değil, diğerlerinin $2$ katı yani $2\\Delta x$ genişliğindedir!' },
          { val: dx / 2, diag: 'İkiye çarpmak yerine böldün!' },
          { val: 4 * dx, diag: '$2\\Delta x$ yerine $4\\Delta x$ aldın.' },
        ],
        'mm',
        1,
      );
      return {
        tag: 'Tek Yarık Kırınımı — Merkez Saçak',
        prompt: `Tek yarıkta kırınım deneyinde yan aydınlık saçakların genişliği $\\Delta x = ${fmt(dx, 1)}\\ \\text{mm}$ olarak ölçülüyor. Merkezi aydınlık saçağın ($A_0$) genişliği kaç $\\text{mm}$’dir?`,
        hint: 'Tek yarıkta merkezi aydınlık saçak daima $2\\Delta x$ genişliğindedir!',
        choices,
        answer,
        steps: [
          `Tek yarık kırınım kuralı: $W_{A_0} = 2\\Delta x = 2 \\cdot ${fmt(dx, 1)} = ${fmt(centerW, 1)}\\ \\text{mm}$.`,
        ],
        mistakeNote: 'Çift yarıkta tüm saçaklar $\\Delta x$, tek yarıkta ise merkez saçak $2\\Delta x$ genişliğindedir.',
      };
    },
  },
  {
    id: 'wop-malus',
    unit: 'dalga-optigi',
    unitTitle: 'Dalga Optiği: Girişim, Kırınım ve Polarizasyon',
    lessonId: 'dalga-optigi/03-polarizasyon',
    difficulty: 3,
    build: (rng) => {
      const I0 = rng.pick([40, 80, 100, 120, 200]);
      const cfg = rng.pick([
        { th: 60, c: 0.5, c2: 0.25 },
        { th: 45, c: 0.71, c2: 0.5 },
      ]);
      const I = I0 * cfg.c2;
      const { choices, answer } = packChoices(
        rng,
        I,
        [
          { val: I0 * cfg.c, diag: 'Malus yasasındaki kareyi ($\\cos^2\\theta$) unutup yalnızca $\\cos\\theta$ ile çarptın!' },
          { val: I0 * (1 - cfg.c2), diag: '$\\cos^2\\theta$ yerine $\\sin^2\\theta$ kullandın!' },
          { val: I0, diag: 'Polarizör açısı $\\theta > 0$ iken ışık şiddeti azalır.' },
        ],
        'W/m²',
        0,
      );
      return {
        tag: 'Malus Yasası (I = I₀ cos²θ)',
        prompt: `Şiddeti $I_0 = ${I0}\\ \\text{W/m}^2$ olan polarize ışık, ekseniyle $\\theta = ${cfg.th}^\\circ$ açı yapan bir analizörden geçiyor. Çıkan ışığın şiddeti kaç $\\text{W/m}^2$ olur? ($\\cos^2 ${cfg.th}^\\circ = ${fmt(cfg.c2, 2)}$)`,
        hint: 'Malus Yasası: $I = I_0 \\cos^2\\theta$.',
        choices,
        answer,
        steps: [
          `Malus Yasası: $I = I_0 \\cos^2 ${cfg.th}^\\circ = ${I0} \\cdot ${fmt(cfg.c2, 2)} = ${I}\\ \\text{W/m}^2$.`,
        ],
        mistakeNote: 'Malus yasasında $\\cos\\theta$’nın **karesi** alınır ($60^\\circ$’de $\\cos^2 60^\\circ = 0{,}25$)!',
      };
    },
  },

  // ═══════════════════ 24. GENEL GÖRELİLİK VE KÜTLE ÇEKİM DALGALARI ═══════════════════
  {
    id: 'gr-rs',
    unit: 'genel-gorelilik',
    unitTitle: 'Genel Görelilik ve Kütle Çekim Dalgaları',
    lessonId: 'genel-gorelilik/01-esdegerlik-ve-uzayzaman',
    difficulty: 1,
    build: (rng) => {
      const M = rng.pick([4, 5, 8, 10, 12, 20]);
      const Rs = M * 3;
      const { choices, answer } = packChoices(
        rng,
        Rs,
        [
          { val: M * 1.5, diag: '$R_s = 2GM/c^2$ formülündeki $2$ çarpanını unutup $1{,}5\\ \\text{km}/M_\\odot$ kullandın!' },
          { val: M * M * 3, diag: 'Schwarzschild yarıçapı $M^2$ ile değil, kütle $M$ ile doğrusal orantılıdır!' },
          { val: M * 6, diag: 'Yarıçap yerine olay ufkunun çapını ($2R_s$) hesapladın!' },
        ],
        'km',
        0,
      );
      return {
        tag: 'Schwarzschild Yarıçapı (Olay Ufku)',
        diagram: { type: 'blackhole', M },
        prompt: `Güneş kütlesindeki ($1\\ M_\\odot$) bir kara deliğin Schwarzschild yarıçapı $R_s \\approx 3\\ \\text{km}$’dir. Kütlesi $M = ${M}\\ M_\\odot$ olan bir yıldızsal kara deliğin olay ufku yarıçapı kaç $\\text{km}$’dir?`,
        hint: '$R_s = 2GM/c^2$ olduğundan $R_s$ kütleyle doğru orantılıdır: $R_s \\approx 3 \\cdot (M/M_\\odot)\\ \\text{km}$.',
        choices,
        answer,
        steps: [
          `Schwarzschild yarıçapı kütleyle doğru orantılıdır: $R_s = \\dfrac{2GM}{c^2}$.`,
          `$R_s = 3\\ \\text{km} \\times ${M} = ${Rs}\\ \\text{km}$.`,
        ],
        mistakeNote: 'Kara deliğin kütlesi kaç katına çıkarsa olay ufku yarıçapı da tam o kadar katına çıkar!',
      };
    },
  },
  {
    id: 'gr-time',
    unit: 'genel-gorelilik',
    unitTitle: 'Genel Görelilik ve Kütle Çekim Dalgaları',
    lessonId: 'genel-gorelilik/02-kutlecekimsel-zaman',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { mult: '1{,}5625', ratio: 0.64, sq: 0.6 },
        { mult: '2{,}7778', ratio: 0.36, sq: 0.8 },
        { mult: '4', ratio: 0.25, sq: 0.866 },
      ]);
      // Temiz tam sayılı r/Rs seçimi: 1 - Rs/r = 0.36 (r = 1/0.64 Rs) veya 0.64 (r = 1/0.36 Rs)
      const pair = rng.pick([
        { frac: '0{,}64', fVal: 0.64, sq: 0.6, tInf: rng.pick([10, 20, 30]) },
        { frac: '0{,}36', fVal: 0.36, sq: 0.8, tInf: rng.pick([10, 15, 25]) },
        { frac: '0{,}75', fVal: 0.75, sq: 0.5, tInf: rng.pick([12, 20, 24]) },
      ]);
      void cfg;
      const tr = pair.tInf * pair.sq;
      const { choices, answer } = packChoices(
        rng,
        tr,
        [
          { val: pair.tInf / pair.sq, diag: 'Çarpmak yerine böldün! Kara deliğe yakın saat uzak saatten DAHA YAVAŞ ilerler ($\\Delta t_r < \\Delta t_\\infty$).' },
          { val: pair.tInf * (1 - pair.fVal), diag: '$\\sqrt{1 - R_s/r}$ ifadesinde karekökü almayı unuttun!' },
          { val: pair.tInf * pair.fVal, diag: '$1 - R_s/r$ yerine doğrudan $R_s/r$ oranıyla çarptın!' },
        ],
        'saat',
        1,
      );
      return {
        tag: 'Kütle Çekimsel Zaman Genişlemesi',
        prompt: `Bir kara deliğin yakınında $R_s/r = ${pair.frac}$ oranına sahip bir yörüngede bekleyen uzay aracındaki saat, uzaktaki gözlemcinin saatinde $\\Delta t_\\infty = ${pair.tInf}\\ \\text{saat}$ geçtiğinde kaç saat ilerler?`,
        hint: `$\\Delta t_r = \\Delta t_\\infty \\sqrt{1 - R_s/r}$ formülünde $1 - ${pair.frac}$ değerinin karekökünü al.`,
        choices,
        answer,
        steps: [
          `Karekök içi: $1 - \\dfrac{R_s}{r} = 1 - ${pair.frac} = ${fmt(1 - pair.fVal, 2)}$.`,
          `$\\Delta t_r = ${pair.tInf} \\cdot \\sqrt{${fmt(1 - pair.fVal, 2)}} = ${pair.tInf} \\cdot ${fmt(pair.sq, 1)} = ${fmt(tr, 1)}\\ \\text{saat}$.`,
        ],
        mistakeNote: 'Güçlü kütle çekimi zamanı yavaşlatır: her zaman $\\Delta t_r < \\Delta t_\\infty$ çıkmalıdır.',
      };
    },
  },
  {
    id: 'gr-wave',
    unit: 'genel-gorelilik',
    unitTitle: 'Genel Görelilik ve Kütle Çekim Dalgaları',
    lessonId: 'genel-gorelilik/03-kutlecekim-dalgalari',
    difficulty: 3,
    build: (rng) => {
      const m = rng.pick([2, 3, 4, 5]);
      const lamKm = rng.pick([1000, 1500, 2000, 3000]);
      const f = 300000 / lamKm; // c = 300.000 km/s
      void m;
      const { choices, answer } = packChoices(
        rng,
        f,
        [
          { val: f / 2, diag: 'Hızı $c/2$ gibi aldın; kütle çekim dalgaları boşlukta tam ışık hızı $c = 3 \\times 10^5\\ \\text{km/s}$ ile yayılır.' },
          { val: f * 2, diag: 'Frekansı $2$ ile çarptın; $f = c / \\lambda$.' },
          { val: lamKm / 10, diag: 'Bölme yerine dalga boyunu ölçekledin; $f = c / \\lambda$.' },
        ],
        'Hz',
        0,
      );
      return {
        tag: 'Kütle Çekim Dalgası Frekansı',
        prompt: `İki kara deliğin birleşmesiyle yayılan ve dalga boyu $\\lambda = ${lamKm}\\ \\text{km}$ olan kütle çekim dalgası boşlukta ışık hızıyla ($c = 3 \\times 10^5\\ \\text{km/s}$) ilerliyor. LIGO’nun algıladığı frekans kaç $\\text{Hz}$’dir?`,
        hint: 'Kütle çekim dalgaları $c$ hızıyla yayılır: $f = c / \\lambda$.',
        choices,
        answer,
        steps: [
          `Dalga bağıntısı: $f = \\dfrac{c}{\\lambda} = \\dfrac{300\\,000\\ \\text{km/s}}{${lamKm}\\ \\text{km}} = ${f}\\ \\text{Hz}$.`,
        ],
        mistakeNote: 'Kütle çekim dalgalarının hızı daima $c$’dir ve birleşme anındaki frekansları insan kulağının duyabileceği ($\\sim 100\\text{–}300\\ \\text{Hz}$) banttadır!',
      };
    },
  },

  // ═══════════════════ 25. KAOS TEORİSİ VE İSTATİSTİKSEL ENTROPİ ═══════════════════
  {
    id: 'chs-entropy',
    unit: 'kaos-ve-entropi',
    unitTitle: 'Kaos Teorisi ve İstatistiksel Entropi',
    lessonId: 'kaos-ve-entropi/01-entropi-ve-boltzmann',
    difficulty: 1,
    build: (rng) => {
      const T1 = rng.pick([600, 800, 1000]);
      const T2 = T1 / 2;
      const k = rng.pick([1, 2, 3, 4]);
      const Q = T1 * k;
      const dS = Q / T2 - Q / T1; // = k J/K
      const { choices, answer } = packChoices(
        rng,
        dS,
        [
          { val: Q / T2 + Q / T1, diag: 'Sıcak deponun entropi kaybını ($-Q/T_1$) çıkarmak yerine topladın!' },
          { val: Q / T2, diag: 'Yalnızca soğuk deponun entropi artışını buldun; sıcak deponun kaybını ($-Q/T_1$) düşmelisin!' },
          { val: -dS, diag: 'İşaret ters! Isı sıcaktan soğuğa aktığında toplam entropi her zaman ARTAR ($\\Delta S > 0$).' },
        ],
        'J/K',
        1,
      );
      return {
        tag: 'Toplam Entropi Değişimi (ΔS = Q/T)',
        prompt: `$T_1 = ${T1}\\ \\text{K}$ sıcaklığındaki depodan $T_2 = ${T2}\\ \\text{K}$ sıcaklığındaki depoya $Q = ${Q}\\ \\text{J}$ ısı akıyor. İki deponun **toplam entropi değişimi** ($\\Delta S_{\\text{toplam}}$) kaç $\\text{J/K}$’dir?`,
        hint: '$\\Delta S_{\\text{toplam}} = -Q/T_1 + Q/T_2$.',
        choices,
        answer,
        steps: [
          `Sıcak depo: $\\Delta S_1 = -\\dfrac{${Q}}{${T1}} = -${k}\\ \\text{J/K}$.`,
          `Soğuk depo: $\\Delta S_2 = +\\dfrac{${Q}}{${T2}} = +${2 * k}\\ \\text{J/K}$.`,
          `Toplam: $\\Delta S_{\\text{toplam}} = -${k} + ${2 * k} = +${fmt(dS, 1)}\\ \\text{J/K}$.`,
        ],
        mistakeNote: 'Doğal ısı akışında $\\Delta S_{\\text{toplam}}$ her zaman pozitif ($> 0$) çıkar.',
      };
    },
  },
  {
    id: 'chs-boltzmann',
    unit: 'kaos-ve-entropi',
    unitTitle: 'Kaos Teorisi ve İstatistiksel Entropi',
    lessonId: 'kaos-ve-entropi/01-entropi-ve-boltzmann',
    difficulty: 2,
    build: (rng) => {
      const cfg = rng.pick([
        { N: 4, nL: 2, omega: 6 },
        { N: 5, nL: 2, omega: 10 },
        { N: 6, nL: 3, omega: 20 },
        { N: 6, nL: 2, omega: 15 },
      ]);
      const { choices, answer } = packChoices(
        rng,
        cfg.omega,
        [
          { val: cfg.N * cfg.nL, diag: 'Kombinasyon $\\binom{N}{N_L}$ yerine $N \\cdot N_L$ çarptın!' },
          { val: Math.pow(2, cfg.N), diag: 'Belirli bir dağılımın mikro-durum sayısı yerine tüm olasılıkların toplamını ($2^N$) seçtin!' },
          { val: cfg.omega * 2, diag: 'Aynı odadaki özdeş dizilimleri iki kez saydın; $\\Omega = \\dfrac{N!}{N_L!\\,N_R!}$.' },
        ],
        'durum',
        0,
      );
      return {
        tag: 'Boltzmann Mikro-Durum Sayısı (Ω)',
        diagram: { type: 'entropy-box', N: cfg.N, nL: cfg.nL },
        prompt: `İki bölmeli bir kutuda $N = ${cfg.N}$ molekülün tam $N_L = ${cfg.nL}$ tanesinin sol odada, kalanının sağ odada bulunduğu makro-duruma karşılık gelen **mikro-durum sayısı** ($\\Omega$) kaçtır?`,
        hint: `$\\Omega = \\binom{N}{N_L} = \\dfrac{N!}{N_L!(N-N_L)!}$.`,
        choices,
        answer,
        steps: [
          `Binom katsayısı: $\\Omega = \\dfrac{${cfg.N}!}{${cfg.nL}!\\,(${cfg.N - cfg.nL})!} = ${cfg.omega}$.`,
        ],
        mistakeNote: 'Yarı yarıya dağılım ($N_L = N/2$) her zaman en büyük $\\Omega$’ya ve maksimum Boltzmann entropisine sahiptir.',
      };
    },
  },
  {
    id: 'chs-lyapunov',
    unit: 'kaos-ve-entropi',
    unitTitle: 'Kaos Teorisi ve İstatistiksel Entropi',
    lessonId: 'kaos-ve-entropi/02-kelebek-etkisi',
    difficulty: 3,
    build: (rng) => {
      const lam = rng.pick([0.5, 1.0, 2.0]);
      const k = rng.pick([2, 3, 4]); // 10^k kat büyüme
      const t = (k * 2.3) / lam;
      const { choices, answer } = packChoices(
        rng,
        t,
        [
          { val: (k * 2.3) * lam, diag: '$\\lambda$’ya bölmek yerine çarptın! Lyapunov üssü büyüdükçe öngörü ufku KISALIR ($t = \\ln(\\Delta/\\delta_0)/\\lambda$).' },
          { val: k / lam, diag: 'Doğal logaritma $\\ln(10^k) = k\\ln 10$ yerine $\\log_{10}(10^k) = k$ kullandın!' },
          { val: Math.pow(10, k) / (lam * 100), diag: 'Öngörü ufku hata oranıyla doğrusal değil, LOGARİTMİK büyür!' },
        ],
        'gün',
        1,
      );
      return {
        tag: 'Lyapunov Üssü & Öngörü Ufku',
        prompt: `Lyapunov üssü $\\lambda = ${fmt(lam, 1)}\\ \\text{gün}^{-1}$ olan kaotik bir hava modelinde başlangıç hatası $\\delta_0 = 10^{-${k}}$, tahmin eşiği $\\Delta = 1$’dir. Öngörülebilirlik ufku $t_{\\text{ufuk}} = \\frac{1}{\\lambda}\\ln(\\Delta/\\delta_0)$ kaç gündür? ($\\ln 10 \\approx 2{,}3$)`,
        hint: `$\\Delta/\\delta_0 = 10^{${k}} \\implies \\ln(10^{${k}}) = ${k} \\times 2{,}3$, sonra $\\lambda$’ya böl.`,
        choices,
        answer,
        steps: [
          `Oran: $\\dfrac{\\Delta}{\\delta_0} = 10^{${k}} \\implies \\ln(10^{${k}}) = ${k} \\cdot 2{,}3 = ${fmt(k * 2.3, 1)}$.`,
          `Öngörü ufku: $t_{\\text{ufuk}} = \\dfrac{${fmt(k * 2.3, 1)}}{${fmt(lam, 1)}} = ${fmt(t, 1)}\\ \\text{gün}$.`,
        ],
        mistakeNote: 'Logaritma nedeniyle ölçümü $10$ kat iyileştirmek öngörü ufkunu yalnızca sabit bir $\\ln 10 / \\lambda$ kadar uzatır!',
      };
    },
  },
];

/** IRT-benzeri adaptif yetenek (theta ∈ [0.8, 3.2]) güncellemesi */
export function updateTheta(theta: number, diff: Difficulty, correct: boolean): number {
  // Beklenen doğru yapma olasılığı (lojistik IRT eğrisi)
  const expected = 1 / (1 + Math.exp(-(theta - diff) * 1.4));
  const step = 0.55;
  const next = theta + step * ((correct ? 1 : 0) - expected);
  return Math.max(0.8, Math.min(3.2, Number(next.toFixed(2))));
}

/** SAT Fizik Skoru (200–800) ve Rütbe hesabı */
export function computeSatScore(records: { difficulty: Difficulty; correct: boolean; usedHint: boolean }[]) {
  if (!records.length) return { sat: 200, pct: 0, rank: '🌱 Fizik Çırağı' };
  let earned = 0, maxPts = 0;
  for (const r of records) {
    const w = r.difficulty === 1 ? 1.0 : r.difficulty === 2 ? 1.35 : 1.75;
    maxPts += w;
    if (r.correct) earned += r.usedHint ? w * 0.85 : w;
  }
  const weightedRatio = earned / maxPts;
  const sat = Math.round((200 + weightedRatio * 600) / 10) * 10;
  const pct = Math.round((records.filter((r) => r.correct).length / records.length) * 100);
  const rank =
    sat >= 740 ? '🏆 Nobel Adayı'
      : sat >= 640 ? '🧠 Teorik Fizikçi'
      : sat >= 520 ? '⚙️ Uygulamalı Mühendis'
      : sat >= 380 ? '🔭 Gözlemci'
      : '🌱 Fizik Çırağı';
  return { sat, pct, rank };
}

/** Adaptif veya karma mod için sıradaki benzersiz soruyu üretir. */
export function generateNextQuestion(
  rng: Rng,
  allowedUnits: string[],
  theta: number,
  adaptive: boolean,
  usedIds: Set<string>,
): GeneratedQuestion {
  const pool = GENERATORS.filter((g) => allowedUnits.length === 0 || allowedUnits.includes(g.unit));
  const fresh = pool.filter((g) => !usedIds.has(g.id));
  const candidates = fresh.length > 0 ? fresh : pool;

  const targetDiff: Difficulty = adaptive
    ? (theta < 1.55 ? 1 : theta > 2.35 ? 3 : 2)
    : (rng.int(1, 3) as Difficulty);

  const exact = candidates.filter((g) => g.difficulty === targetDiff);
  const near = candidates.filter((g) => Math.abs(g.difficulty - targetDiff) <= 1);
  const chosen = exact.length > 0 ? rng.pick(exact) : near.length > 0 ? rng.pick(near) : rng.pick(candidates);

  usedIds.add(chosen.id);
  const body = chosen.build(rng);
  return {
    id: chosen.id,
    unit: chosen.unit,
    unitTitle: chosen.unitTitle,
    lessonId: chosen.lessonId,
    difficulty: chosen.difficulty,
    ...body,
  };
}
