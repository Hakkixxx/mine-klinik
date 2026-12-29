# Mine, Tedavini Gör

Kurgusal bir diş ve implant kliniğinin web sitesi. Hasta, implant tedavisini telefonunda üç boyutlu çevirip parça parça inceler, anlamadığı parçanın üstüne sorusunu yazar ve gelemeyeceği randevuyu tek dokunuşla değiştirir.

Akdeniz Üniversitesi Teknik Bilimler MYO, Bilgisayar Programcılığı, Web Tasarımının Temelleri dersi final projesi.
Hazırlayan: Hakkı Kaan Yeşil

**Canlı site:** https://hakkixxx.github.io/mine-klinik/

![Ana sayfa](belgeler/ana-sayfa.jpg)

## Hangi sorunu çözüyor?

İmplant tedavisi muayenede birkaç dakikada, çoğu zaman bir kâğıda çizilerek anlatılır. Hasta eve döndüğünde ne yapılacağını hatırlamaz, korkusunu soramaz. "Tedavini Gör" sayfası bu planı hastanın eline verir.

## Neler var?

- **3D implant:** fare, dokunma veya klavyeyle çevirme, taşıma ve yakınlaştırma; dört tedavi adımı; parçalara ayırma. Kaldığınız adım tarayıcıda saklanır.
- **Parçaya soru:** soru, seçilen parçanın üstüne iğnelenir.
- **Gelemiyorum:** üç boş saatten biri seçilir, randevu her yerde güncellenir.
- **Günlük dili anlayan arama:** "acıyor mu", "igneden korkuyorum" gibi yazımları ve bir harflik hataları tanır.
- **Türkçe ve İngilizce:** dil değişince aynı sayfada, aynı yerde kalırsınız.
- **Hareket:** açılıştaki implant fareyi izler ve elle çevrilir; sayfa kaydıkça parçalar birleşir, tedavi adım adım kurulur. Gönderilen soru formdan uçup parçaya konar. Bilgisayarında hareketi azaltmayı seçen ziyaretçide bunlar durur, içerik aynı kalır.
- **Yazdırma görünümü:** tedavi planı, randevu takvimi ve sorular kâğıda sade biçimde basılır.
- **Koyu tema**, kaydırınca bölümü gösteren menü, telefonda hamburger menü, tasarlanmış 404 sayfası.

Klinik kurgusaldır. Formlar doğrulama yapar ama hiçbir bilgiyi dışarı göndermez.

## Teknolojiler

| Ne | Neden |
| --- | --- |
| [Astro](https://astro.build) | Sayfalar hazır HTML olarak üretilir, bu yüzden hızlı açılır |
| [Three.js](https://threejs.org) | 3D sahne. Yalnızca ziyaretçi sayfayla ilgilenince indirilir |
| CSS değişkenleri | Renk, yazı ve boşluklar tek dosyada: `src/styles/degiskenler.css` |
| Düz JavaScript | Arama, menü, tema, form ve randevu |

## Kurulum

Node.js 22 veya üstü gerekir.

```bash
npm install
npm run dev
```

Site `http://localhost:4321` adresinde açılır. Yayın dosyaları `npm run build` ile `dist` klasörüne yazılır.

| Ortam değişkeni | Örnek | Ne işe yarar |
| --- | --- | --- |
| `SITE_URL` | `https://ornek.github.io` | Site haritası ve paylaşım adresleri |
| `BASE_PATH` | `/mine-klinik` | Site alt klasörde yayınlanıyorsa |

## Yayın

Site GitHub Pages'te durur. `main` dalına gönderilen her değişiklik `.github/workflows/yayin.yml` ile derlenir ve kendiliğinden yayınlanır.

## Klasörler

```
src/styles/      stil rehberi değişkenleri ve genel stiller
src/veri/        Türkçe ve İngilizce metinler, arama kayıtları
src/bilesenler/  düğme, menü, arama paneli, 3D sahne gibi tekrar eden parçalar
src/betik/       tarayıcıda çalışan kod (sahne3d.js 3D motorudur)
src/duzen/       bütün sayfaların ortak çatısı
src/sayfalar/    sayfaların içeriği, iki dil aynı dosyayı kullanır
src/pages/       adresler, site haritası, robots.txt ve llms.txt
```

## Tasarım

Sayfalar, Grafik ve Animasyon dersinde hazırlanan tasarımlardan kodlandı: 1440 piksel genişlik, 12 kolon, 24 piksel ara boşluk. Site 360 pikselden 1920 piksele kadar (390 px telefon, 768 px tablet ve 1440 px masaüstü dâhil) yatay taşma olmadan çalışacak biçimde denendi.

## Erişilebilirlik ve Arama Motorları

- **Klavye ve hareket:** Tüm sayfalar yalnızca klavyeyle (`Tab`, `Enter`, `Esc`) gezilebilir; odak halkası görünürdür ve `prefers-reduced-motion` tercihine uyulur. İşletim sisteminde veya tarayıcıda hareketi azaltma ayarı açıksa (ör. Windows *Animasyon efektleri* kapalıysa) açılıştaki 3D hareket, diş eti dalgası ve kaydırma animasyonları bilerek durdurulur; yerine sabit görsel gösterilir.
- **Arama motoru ve yapay zekâ dosyaları:** Her sayfanın ayrı `title`, `meta description`, `hreflang` ve Open Graph (`og-tr.jpg`, `og-en.jpg`) etiketleri vardır; `sitemap.xml`, `robots.txt`, `llms.txt` ve Schema.org (`Dentist`, `WebPage`) yapılandırılmış verisi üretilir.
- **Görseller:** AVIF ve WebP formatında, ekran genişliğine göre boyutlandırılmış ve `loading="lazy"` ile yüklenir.

## Kaynaklar

- Yazı tipleri: [Hedvig Letters Serif](https://fonts.google.com/specimen/Hedvig+Letters+Serif) ve [Hanken Grotesk](https://fonts.google.com/specimen/Hanken+Grotesk), SIL Open Font License 1.1
- Fotoğraflar: ElevenLabs görsel üretimi
- Kron modeli: Tripo3D. Vida, ara parça, kemik ve diş eti bu projede kodla çizildi.
- Kullanılan yapay zeka araçlarının tam listesi proje raporundadır.
