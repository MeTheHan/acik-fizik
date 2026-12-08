# Açık Fizik — Ajan Kuralları (HER ZAMAN UYGULA)

Bu proje, lise ve üniversite öğrencileri için ücretsiz, açık kaynak bir fizik öğrenme sitesidir (Astro 7 + MDX + KaTeX).
Hedef kitle fizikte **zorlanan** öğrencilerdir. Proje sahibi **görsel öğrenmeye** en yüksek önceliği verir.

## Altın kural: Görselsiz ders YOKTUR

Bir dersi oluştururken veya düzenlerken:

1. **Her ders en az bir interaktif simülasyon içermek ZORUNDADIR.** Uygun bir simülasyon yoksa
   `src/components/sims/` altında **yenisini yaz** — "sonra eklenir" deme, metinle geçiştirme.
2. Simülasyon, dersin **ana kavramını** göstermelidir (sadece dekor değil). Öğrenci bir kaydırıcıyı
   oynattığında formüldeki ilişkiyi *görmelidir* (ör. hız 2 kat → fren mesafesi 4 kat).
3. Simülasyondan önce **"şunları dene"** diye numaralı, somut deney talimatları ver; simülasyondan sonra
   `<Callout type="ipucu" title="Ne gözlemledin?">` ile gözlemi kavrama bağla.
4. Soyut bir fikir anlatırken önce **günlük hayattan bir sahne** kur, sonra formüle geç.

Ders yazmadan veya bir simülasyon geliştirmeden önce ayrıntılı rehberi oku ve uygula:
**`.agents/skills/fizik-ders-yazimi/SKILL.md`**

## Teknik kurallar (build'i bozmamak için)

- MDX düz metninde çıplak `{`, `}`, `<`, `>` KULLANMA. Karşılaştırmaları matematik içine yaz: `$\mu_k \lt \mu_s$`.
  Asla "$a$ küçüktür $b$" gibi yarım-Türkçe matematik yazma.
- Matematik içinde Türkçe karakter (ç, ğ, ı, ö, ş, ü) gerekiyorsa `\text{}` içine al: `t_{\text{çıkış}}`, `E_{\text{ısı}}`.
- KaTeX'te ondalık virgül: `9{,}8`.
- Bileşen prop'larında `attr="..."` içindeki ters eğik çizgi tektir; `options={["..."]}` dizisinde ise **çift** olmalıdır (`\\frac`).
- Her sayısal cevabı iki kez, mümkünse farklı bir yoldan doğrula. Yanlış cevap, öğrenciye en büyük zarardır.
- İş bitince `npm run build` çalıştır; hata ve `katex-error` olmamalı.

## Dil ve üslup

- Türkçe, samimi ("sen" diliyle), ama bilimsel olarak titiz.
- Lise seviyesi ana metin; kalkülüs/vektör ayrıntıları `<Callout type="not" title="Üniversite öğrencileri için">` içinde.
- Sık yapılan yanılgıları `<Callout type="dikkat">` ile açıkça ele al.
