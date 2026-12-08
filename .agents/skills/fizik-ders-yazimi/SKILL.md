---
name: fizik-ders-yazimi
description: Açık Fizik projesinde yeni bir fizik dersi (MDX) yazma, mevcut bir dersi iyileştirme veya yeni bir interaktif canvas simülasyonu geliştirme rehberi. Ders, ünite, simülasyon, alıştırma veya içerik düzeltmesi içeren HER görevde mutlaka oku.
---

# Açık Fizik: Görsel Odaklı Ders ve Simülasyon Yazım Rehberi

Bu rehber, sitedeki örnek derslerin (ör. `src/content/lessons/kinematik/02-ivme.mdx`,
`src/content/lessons/newton-yasalari/01-kuvvet-ve-birinci-yasa.mdx`) **neden iyi** olduğunu ve aynı
kaliteyi nasıl tekrar üreteceğini anlatır. Kısayol yok: aşağıdaki adımları sırayla uygula.

---

## 1. Önce öğretim tasarımı, sonra yazı

Yazmaya başlamadan önce şu dört soruyu cevapla (cevapları kendine not al):

1. **Tek cümlelik ana fikir nedir?** (ör. "Kuvvet hareketi sürdürmez, hareketi *değiştirir*.")
2. **Öğrencinin bu konudaki en yaygın yanılgısı nedir?** (ör. "Tepede hız sıfırsa ivme de sıfırdır.")
3. **Bu fikri hangi görsel/etkileşim en iyi gösterir?** Öğrenci neyi *değiştirecek*, neyi *gözlemleyecek*?
4. **Hangi günlük hayat sahnesiyle açılacak?** (otobüs freni, asansör, kaykay, buz pisti, roller coaster...)

Üçüncü sorunun cevabı "metin yeter" ise **yanlış cevap verdin**. Tekrar düşün.

---

## 2. Ders iskeleti (bu sırayı koru)

```
frontmatter (title, description, unit, order, duration, level, objectives)
importlar
## Günlük hayattan bir sahneyle açılış  → merak uyandır, soru sor
## Kavramın sezgisel anlatımı           → önce kelimelerle/görselle, sonra formül
<Callout type="formul">                  → ana denklem(ler)
<Callout type="dikkat">                  → yaygın yanılgı
## Simülasyonla keşfet                   → numaralı deney talimatları + <Sim /> + "Ne gözlemledin?"
<Callout type="not" title="Üniversite öğrencileri için"> → türev/integral/vektör
<Example> + <Fragment slot="cozum">      → adım adım, en az 1 (tercihen 2)
<Quiz>                                   → kavramsal, yanılgıyı yakalayan çeldiricilerle
<NumericQuestion> ×2                     → hint + explanation ile
## Özet                                  → tablo veya kısa madde listesi
```

### Simülasyon bölümü şablonu (ZORUNLU yapı)

```mdx
## Simülasyonla keşfet: <kısa, merak uyandıran başlık>

<1-2 cümle: ekranda ne var?> Şunları sırayla dene:

1. <Somut ayar> yap ve <ne olduğunu> gözle.
2. <Başka bir ayar>: <tahmin sorusu>?
3. <Uç durum> (ör. açı 90°, sürtünme 0, halat koptu) — ne oluyor? 🤔

<XxxSim />

<Callout type="ipucu" title="Ne gözlemledin?">
<Gözlemi formüle/kavrama bağlayan 2-3 cümle. Bir sonraki konuya köprü kurabilirsen kur.>
</Callout>
```

Kötü örnek (YAPMA): "Aşağıdaki simülasyonu inceleyin." — talimat yok, beklenti yok, gözlem yok.

---

## 3. Mevcut bileşenler

| Bileşen | Kullanım |
|---|---|
| `Callout` | `type="not" \| "ipucu" \| "dikkat" \| "formul"`, opsiyonel `title` |
| `Example` | Soru gövdesi + `<Fragment slot="cozum">...</Fragment>` |
| `Quiz` | `question`, `options={[...]}`, `answer={index}`, `explanation` |
| `NumericQuestion` | `question`, `answer={sayı}`, `unit`, `tolerance` (vars. 0.02), `hint`, `explanation` |

### Mevcut simülasyonlar (`src/components/sims/`)

| Simülasyon | Gösterdiği | Prop'lar |
|---|---|---|
| `MotionSim` | Sabit ivmeli hareket, canlı x–t ve v–t grafikleri | — |
| `ProjectileSim` | Eğik/düşey atış, iz karşılaştırma, Ay/Dünya/Jüpiter | `angle`, `v0`, `h0` |
| `NetForceSim` | Sürüklenebilir kuvvet vektörleri, net kuvvet, eylemsizlik | — |
| `ForceSim` | F = ma, statik/kinetik sürtünme, serbest cisim diyagramı | — |
| `ElevatorSim` | Asansörde görünür ağırlık N = m(g + a), ağırlıksızlık | — |
| `ActionReactionSim` | İki patenci, etki–tepki, farklı kütle → farklı ivme | — |
| `InclineSim` | Eğik düzlem bileşenleri, kayma koşulu | — |
| `WorkSim` | W = Fd cosθ, F–x grafiği altındaki alan, W_net = ΔE_k | — |
| `BrakingSim` | Fren mesafesi ∝ v², yol koşulları | — |
| `EnergySim` | Sarkaçta E_k ↔ E_p, sürtünmeyle ısı | — |
| `SpringSim` | Sürüklenebilir yay, ½kx², U(x) parabolü | — |
| `PowerSim` | Aynı iş, farklı güç → farklı süre | — |
| `ImpulseSim` | Yumurta & hava yastığı, F–t alanı = J, kırılma eşiği | — |
| `RecoilSim` | Uzayda astronot, geri tepme, p₁ + p₂ = 0 denge çubuğu | — |
| `CollisionSim` | 1B çarpışma (e = 0..1), canlı p ve E_k/ısı çubukları | — |
| `CircularMotionSim` | Düzgün dairesel hareket, "İpi kes!" ile teğet fırlama | — |
| `TurnSim` | Yatay virajda savrulma testi, kuru/ıslak/buzlu yol, tutunma barometresi | — |
| `OrbitSim` | Gezegen & uydu yörüngesi: düşme, dairesel, eliptik ve kaçış hızı | — |
| `CoulombSim` | Sürüklenebilir yükler, canlı elektrik alan ızgarası, F₁₂/F₂₁ okları | — |
| `OhmCircuitSim` | Pil+direnç+ampul canlı devre, parlaklık, canlı I–V grafiği | — |
| `SeriesParallelSim` | Seri/paralel devre geçişi + "1. Ampulü patlat!" deneyi | — |
| `WaveSim` | İpte dalga, yerinde titreşen boncuk, canlı λ ölçüm oku | — |
| `DopplerSim` | Hareketli ses kaynağı, Doppler frekans kayması, Mach konisi | — |
| `RefractionSim` | Lazer kırılma (Snell yasası), sınır açısı ve %100 tam yansıma | — |
| `TorqueSim` | Tahterevalli dengesi, ağır–hafif dengeleme, canlı τ₁/τ₂ | — |
| `RollingRaceSim` | Eğik düzlemde dolu küre / silindir / halka yuvarlanma yarışı | — |
| `SkaterSpinSim` | Dönen buz patencisi, kol açıklığı → I, ω, sabit L ve artan E_k | — |
| `LorentzSim` | Manyetik alanda (+/−/0) parçacık fırlatma, çember yarıçapı r = mv/|q|B | — |
| `WireForceSim` | Paralel iki akım teli, aynı yön çekme / zıt yön itme, tel esnemesi | — |
| `FaradaySim` | Sürüklenebilir mıknatıs + bobin/ampul/galvanometre + AC jeneratör | — |
| `IdealGasSim` | Pistonlu kapta zıplayan gaz molekülleri, sıcaklık-hacim-basınç (PV=nRT) | — |
| `HeatEngineSim` | Sıcak/soğuk kaynaklı ısı makinesi, QH→W+QC boruları ve Carnot verimi | — |
| `PhotoelectricSim` | Renkli fotonlar, metal seçimi, eşik enerjisi ve kopan elektronlar | — |

Bir simülasyon başka bir derste de işe yarıyorsa **yeniden kullan** (gerekirse prop ekle).

---

## 4. Yeni simülasyon nasıl yazılır

Konuya uyan bir simülasyon yoksa yeni bir tane yaz. En iyi başlangıç noktası mevcut bir simülasyonu
kopyalamaktır (basit kaydırıcılı yapı için `PowerSim.astro`, sürükle-bırak için `SpringSim.astro` veya
`NetForceSim.astro`).

### Zorunlu yapı

```astro
<af-xxx class="widget">
  <div class="widget-header">🔬 Simülasyon: Başlık</div>
  <div class="widget-body">
    <canvas aria-label="Ne çizildiğinin açıklaması"></canvas>
    <div class="controls">
      <div class="control">
        <label>Etiket <output data-for="isim" data-unit="birim"></output></label>
        <input type="range" name="isim" min="..." max="..." step="..." value="..." />
      </div>
    </div>
    <div class="btn-row"><button class="btn" data-act="play">▶ Başlat</button></div>
    <div class="readouts"><span class="readout">büyüklük = <b data-r="key">0</b> birim</span></div>
  </div>
</af-xxx>

<script>
  import { fitCanvas, themeColors, arrow, plot, bindRange, fmt } from '../../scripts/canvas';
  class AfXxx extends HTMLElement {
    connectedCallback() {
      const canvas = this.querySelector('canvas')!;
      const deger = bindRange(this, 'isim', () => draw(), 1); // ondalık basamak
      let cv = fitCanvas(canvas, 0.5);                          // en/boy oranı
      const draw = () => { const { ctx, width: W, height: H } = cv; const c = themeColors(); /* ... */ };
      new ResizeObserver(() => { cv = fitCanvas(canvas, 0.5); draw(); }).observe(canvas);
      window.addEventListener('af-theme-change', draw);
      draw();
    }
  }
  if (!customElements.get('af-xxx')) customElements.define('af-xxx', AfXxx);
</script>
<style> af-xxx { display: block; } </style>
```

### Simülasyon kalite kontrol listesi

- [ ] **Fizik doğru:** Hesaplar gerçek formüllerden; sayısal entegrasyon için `dt`'yi alt adımlara böl (10–20 adım), `dt`'yi 0,05 s ile sınırla.
- [ ] **Renkler `themeColors()`'tan** gelir (sabit renk yok) → koyu temada da okunur.
- [ ] **Vektörler `arrow()` ile, etiketli** (F, N, mg, f, v, a). Kuvvet okları serbest cisim diyagramı mantığında.
- [ ] **Canlı okumalar** (`readouts`) formüldeki büyüklükleri gösterir; ondalık virgül için `fmt()`.
- [ ] **Uç durumlar** güvenli: 0'a bölme yok, cisim ekrandan kaçmıyor (otomatik ölçek, sarma veya durdurma).
- [ ] **Ön ayar düğmeleri** ilginç durumlara tek tıkla götürür (ör. "Halat koptu!", "Buzlu yol", "Dengele").
- [ ] Sürükleme varsa `pointer` olayları + `canvas.style.touchAction = 'none'` (mobil uyum).
- [ ] Uzun hareketler ekranda ~4–8 saniyeye sıkıştırılır (zaman hızlandırma), ama okumalar gerçek zamanı gösterir.
- [ ] `ResizeObserver` ve `af-theme-change` dinleyicileri var.

---

## 5. İçerik kalite kontrol listesi (yayından önce)

- [ ] En az **1 simülasyon**, talimatlı ve "Ne gözlemledin?" kutulu.
- [ ] Günlük hayat açılışı ve en az bir **yanılgı** kutusu.
- [ ] Formüllerin **nereden geldiği** gösterilmiş (en azından sezgisel türetme).
- [ ] Her `Example` adım adım ve sonunda **kontrol** (✓) satırı içeriyor.
- [ ] Her sayısal cevap **iki kez doğrulandı**; `g` değeri soruda açıkça belirtildi (9,8 veya 10).
- [ ] Quiz çeldiricileri gerçek öğrenci hatalarını temsil ediyor ve açıklama *neden* doğru olduğunu söylüyor.
- [ ] Türkçe yazım: "ı/i", "ş/s" doğru; "simulasyon" değil **simülasyon**; "mi/mı" ekleri doğru.
- [ ] Matematik: karşılaştırmalar `\lt`, `\le`; Türkçe alt indisler `\text{}` içinde; ondalık `{,}`.
- [ ] Frontmatter `objectives` içinde `$...$` kullanılabilir (sayfa KaTeX ile işler).
- [ ] `npm run build` hatasız ve `dist` içinde `katex-error` yok:
      ```powershell
      (Get-ChildItem -Recurse dist -Filter *.html | Select-String "katex-error").Count  # 0 olmalı
      ```

---

## 6. Yaygın hatalar (geçmişte yapıldı — tekrarlama)

| Hata | Doğrusu |
|---|---|
| Simülasyonsuz ders, "görsel sonra eklenir" | Simülasyonu aynı görevde yaz |
| `($\mu_k$ küçüktür $\mu_s$)` | `$\mu_k \lt \mu_s$` |
| `$t_{çıkış}$` (KaTeX uyarısı) | `$t_{\text{çıkış}}$` |
| `<Sim />` tek başına, açıklamasız | Talimat listesi + Sim + "Ne gözlemledin?" |
| Karmaşık/bozuk cümleli quiz sorusu | Kısa, tek yorumlu soru; önce durumu anlat, sonra sor |
| Sadece formül listeleyen anlatım | Sahne → sezgi → görsel → formül → örnek |
