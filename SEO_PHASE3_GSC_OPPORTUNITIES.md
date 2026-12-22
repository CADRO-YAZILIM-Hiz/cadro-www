# SEO Faz 3 — GSC hızlı kazanım uygulama kaydı

**Tarih:** 2026-11-08  
**Durum:** GSC dışa aktarımı bekleniyor; mevcut tarihsel snapshot ile adaylar kilitlendi. Güncel veri olmadan metadata değişikliği yapılmayacak.

## GSC export formatı

Uygulama için Search Console Performance raporundan CSV alınmalı. Tercih edilen sütunlar:

```text
Top queries, Clicks, Impressions, CTR, Position, Top pages
```

Rapor aralığı: son 28 veya 90 gün. Ülke ve cihaz filtreleri export sırasında korunmalı; dosyada e-posta, kullanıcı adı veya kişisel veri bulunmamalı.

Dosya çalışma alanına eklendiğinde adı `gsc-export.csv` olmalı. Dosya commit edilmeyecek; yalnızca yerel analiz girdisi olarak kullanılacak.

## Veri sınırı

Son doğrulanmış GSC snapshot'ı 31 Temmuz–30 Ekim 2026 aralığına ait:

- 104 tıklama
- 10.597 gösterim
- Ortalama konum: 31,7
- 479 indekslenmiş URL

Bu dosyada yeni sorgu, CTR veya pozisyon değeri uydurulmamıştır. Canlı GSC sorgu-sayfa export'u olmadan mevcut metadata'yı tekrar topluca değiştirmek güvenli değildir.

## Faz 3 hedef kümeleri

Her aday dört dilde aynı faz paketinde ele alınacak; tek dilde metadata değişikliği yapılmayacak.

| Niyet | TR | EN | DE | AR | İlk işlem |
|---|---|---|---|---|---|
| Ana ticari giriş | `index.html` | `en/index.html` | `de/index.html` | `ar/index.html` | Gösterim/CTR ve ticari sorgu ayrımı |
| İK yazılımı | `ik-yazilimi.html` | `en/hr-software.html` | `de/hr-software.html` | `ar/brnamj-hr.html` | Sorgu sahipliği ve title/description testi |
| Bordro yazılımı | `bordro-yazilimi.html` | `en/payroll-software.html` | `de/lohnsoftware.html` | `ar/brnamj-rwatb.html` | Bordro/maaş/SGK niyet ayrımı |
| PDKS | `pdks.html` | `en/pdks.html` | `de/pdks.html` | `ar/pdks.html` | PDKS/attendance/shift sorgu ayrımı |
| ATS | `ats-ise-alim-yazilimi.html` | `en/ats-recruitment-software.html` | `de/ats-recruiting-software.html` | `ar/brnamj-twzyf.html` | ATS/recruiting/applicant tracking ayrımı |
| Fiyatlandırma | `pricing.html` | `en/pricing.html` | `de/pricing.html` | `ar/pricing.html` | Ticari sorgularda CTR ve demo geçişi |
| Kıdem araması | `kidem-tazminati-hesaplama.html` | `en/severance-pay-calculator.html` | `de/abfindungsrechner.html` | `ar/hasb-mkafat.html` | Araç niyeti ile içerik niyetini ayırma |

## GSC export geldiğinde uygulanacak karar kuralları

### A — Yüksek gösterim, düşük CTR

- Önce yalnızca title ve meta description değişir.
- Canonical, hreflang ve URL değişmez.
- Dört dilde doğal arama ifadesi kullanılır.
- Değişiklik öncesi değerler bu dosyaya eklenir.
- 28 günlük karşılaştırma yapılmadan ikinci değişiklik yapılmaz.

### B — 4–10. pozisyon

- İlk paragraf ve H2 yapısı sorgu niyetine göre güncellenir.
- En az üç iç bağlantı doğrulanır: ürün, araç, kardeş içerik.
- CTA tıklaması `analytics.js` üzerinden izlenir.

### C — Aynı sorguya birden fazla URL

- Önce hedef sorgu tek sayfaya atanır.
- Destekleyici sayfa ana sayfaya bağlanır.
- Birleştirme veya yönlendirme kararı yalnızca GSC URL verisiyle alınır.

## Dört dil yayın sözleşmesi

Bir aday paketinin yayına alınması için:

- TR/EN/DE/AR title ve description hazır olmalı.
- Dört canonical aynı URL eşleşmesine sahip olmalı.
- Beş alternate link karşılıklı olmalı.
- Görünür H1 ve ilk paragraf arama niyetiyle uyumlu olmalı.
- CTA aynı dönüşüm hedefini göstermeli.
- Dil bazlı event parametresi korunmalı.
- SEO testleri, i18n testi ve sitemap kontrolü yeşil olmalı.

## 28 günlük ölçüm tablosu

| Paket | Başlangıç gösterim | Başlangıç tıklama | Başlangıç CTR | Başlangıç pozisyon | 28 gün gösterim | 28 gün CTR | Demo geçişi |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ana ticari giriş | GSC export | GSC export | GSC export | GSC export | — | — | — |
| İK yazılımı | GSC export | GSC export | GSC export | GSC export | — | — | — |
| Bordro | GSC export | GSC export | GSC export | GSC export | — | — | — |
| PDKS | GSC export | GSC export | GSC export | GSC export | — | — | — |
| ATS | GSC export | GSC export | GSC export | GSC export | — | — | — |
| Fiyatlandırma | GSC export | GSC export | GSC export | GSC export | — | — | — |
| Kıdem aracı | GSC export | GSC export | GSC export | GSC export | — | — | — |

## Faz 3 kapanış ölçütü

- Her hedef sayfa için sorgu sahipliği kaydedildi.
- Değişiklik öncesi GSC baseline kaydedildi.
- Dört dil metadata paketi birlikte yayınlandı.
- 28 günlük ölçüm dönemi tamamlandı.
- CTR, pozisyon ve demo geçişleri karşılaştırıldı.
- Kazanan değişiklik kalıcılaştırıldı; kaybeden değişiklik geri alındı.

## Mevcut durum

### İK yazılımı için ölçüm başlangıcı — 22 Aralık 2026

Kullanıcı tarafından sağlanan filtreli GSC dışa aktarımı incelendi: `cadro.io-Performance-on-Search-2026-12-21 (2)`. Filtreler: **Web arama**, **son 6 ay**, **Türkiye**, **ik yazılımı**. Günlük `Grafik.csv` satırları ilk olarak 20 Haziran ve son olarak 19 Aralık 2026 tarihini içeriyor; günlük toplamlar (243 gösterim, 1 tıklama) diğer dışa aktarım satırlarıyla karşılaştırıldığında doğrulanmıştır.

| Ölçüm | Değer |
|---|---:|
| Sorgu (`ik yazılımı`) | 243 gösterim, 1 tıklama, %0,41 TO, 35,81 pozisyon |
| Hedef URL `ik-yazilimi.html` | 235 gösterim, 1 tıklama, %0,43 TO, 36,09 pozisyon |
| Sektörel yazı `makale-sektorel-ik-yazilimi-uretim.html` | 8 gösterim, 0 tıklama, %0 TO, 27,5 pozisyon |
| Masaüstü | 208 gösterim, 1 tıklama, %0,48 TO, 37,19 pozisyon |
| Mobil | 35 gösterim, 0 tıklama, %0 TO, 27,57 pozisyon |

Başlangıç kararı: Türkiye'deki bu ticari sorgunun hedefi genel ürün sayfasıdır. Tek tıklama ve küçük mobil örneklemi güçlü dilim sonucu veya deney kanıtı değildir. Bu sorgu için ilk paket, 4–10 pozisyona göre değil; mevcut 36 civarı ortalama sıra için arama niyeti, gerçek ürün kanıtı ve dahili bağlantı geliştirmesidir. Bu başlangıç değerleri, değişiklik öncesi tablonun yerini alır. Title, canonical, URL ve hreflang değiştirilmemiştir. TR/EN/DE/AR aynı anda yeni metadata paketi yayınlanmadı; bu tur sadece TR içerik geliştirmesi ve ilişkili TR bağlantılarıdır.

Uygulama kapsamı: ana ürün sayfasına gerçek modüller ve seçim adımına bağlı doğrulama kontrol listesi, izin/özlük sayfasına ürün–Excel niyet ayrımı, ilgili iki makaleden geri bağlantı. Yeni fiyat, müşteri sonucu, sektörel rekabet veya entegrasyon garantisi eklenmemiştir. Sonraki ölçüm için hedef: 22 Aralık 2026'dan itibaren 28 gün ve daha anlamlı bir 90 günlük karşılaştırma. Bu çalışma sıra veya tıklama artışı vaadi içermez.

### Önceki veri sınırı

- Önceki incelemede taze `gsc-export.csv` bulunamamıştı; sadece tarihsel snapshot vardı.
- Diğer sorgular ve sayfalar için yukarıdaki filtreli dışa aktarım genellenmemelidir.
- GSC bilgileri doğrulanmadan bu sorgu için "hiç görünmez" ifadesi kullanılmamalıdır.
