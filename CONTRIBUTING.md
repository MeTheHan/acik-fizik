# Açık Fizik'e Katkıda Bulunma Rehberi

Açık Fizik'i büyütmeye yardım ettiğin için teşekkürler! Programcı olmasan bile ders ekleyebilir veya yazım/fizik hatalarını düzeltebilirsin.

> **Görsel öğrenme önceliğimizdir:** Her ders en az bir interaktif simülasyon içermelidir.
> Ayrıntılı yazım standartları, şablonlar ve kalite kontrol listesi için
> [`.agents/skills/fizik-ders-yazimi/SKILL.md`](./.agents/skills/fizik-ders-yazimi/SKILL.md) dosyasını oku.
> (Yapay zekâ ajanları bu kuralları `AGENTS.md` aracılığıyla otomatik olarak alır.)

## Yeni Bir Ders Nasıl Eklenir?

1. `src/content/lessons/<unite-slug>/` klasörünün içine yeni bir `.mdx` dosyası oluştur (örneğin `05-bagil-hareket.mdx`).
2. Dosyanın başına aşağıdaki formatta frontmatter ekle:

```mdx
---
title: Ders Başlığı
description: Tek cümlelik özet.
unit: kinematik
order: 5
duration: 15
level: Temel # Temel | Orta | İleri
objectives:
  - Öğrenme hedefi 1
  - Öğrenme hedefi 2
---
```

3. Hazır bileşenleri içe aktararak kullanabilirsin:
   - `<Callout type="not | ipucu | dikkat | formul" title="...">...</Callout>`
   - `<Example title="...">Soru... <Fragment slot="cozum">Çözüm...</Fragment></Example>`
   - `<Quiz question="..." options={["A", "B", "C", "D"]} answer={0} explanation="..." />`
   - `<NumericQuestion question="..." answer={42} unit="m/s" hint="..." explanation="..." />`
4. Matematik formülleri için satır içi `$...$` ve blok `$$...$$` (LaTeX / KaTeX) kullan.

## Yeni Bir Ünite Nasıl Eklenir?

1. `src/data/units.ts` dosyasına yeni üniteyi ekle.
2. `src/content/lessons/<yeni-unite-slug>/` klasörünü oluştur ve içine ders `.mdx` dosyalarını koy.

## Göndermeden Önce

```bash
npm run build
```

komutunun hatasız tamamlandığından emin ol ve bir Pull Request aç.
