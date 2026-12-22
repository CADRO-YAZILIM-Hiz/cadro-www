# www.cadro.io — SEO ve GEO değerlendirmesi ve aksiyon planı

**Değerlendirme tarihi:** 21 Aralık 2026
**Kapsam:** `D:\dev\cadro-www` statik site kaynakları ve `https://www.cadro.io` üzerinde salt-okunur canlı kontroller
**Canlı bulguların zamanı:** İlk uygulama ve deploy öncesi salt-okunur inceleme. Sonraki kod değişiklikleri ve canlı doğrulama aşağıda kaydedilmiştir.

## Önemli ölçüm notu

Kullanıcı, Hostinger eklentisinin API token ile bağlı olduğunu doğruladı. Buna rağmen Agent Readiness `get`, `checks_list` ve `scans_run` çağrıları `HTTP 401 Unauthenticated` döndürdü. Bu, kullanıcının Hostinger hesabının bağlı olmadığı anlamına gelmez; bu oturumdaki Agent Readiness araç çağrısının kimlik doğrulamasının kabul edilmediğini gösterir. Resmi tarama sonucu, puan, harf notu ve kategori puanları alınamadı; aşağıdaki bulgular Agent Readiness puanı olarak yorumlanmamalıdır. Agent Readiness uç noktasının eklenti kimlik doğrulama aktarımı düzeldikten sonra tarama çalıştırılıp bu plan check bazında güncellenmelidir. API token'ı sohbet içinde paylaşmayın.

## Canlı kontrollerde doğrulananlar

| Alan | Gözlem | Değerlendirme |
|---|---|---|
| Ana sayfa ve crawler erişimi | Ana sayfa `200`; ClaudeBot User-Agent isteği `200` | Olumlu |
| Canonical yönlendirme | `https://www.cadro.io/` doğrudan `200`; apex ve HTTP www tek yönlendirmeyle HTTPS www adresine ulaşıyor | Olumlu |
| `robots.txt` | `200`; GPTBot, ClaudeBot, ChatGPT-User, Google-Extended ve PerplexityBot için izin mevcut | Olumlu |
| Content-Signal | `robots.txt` içinde yok | Sahip kararı gerekli |
| Sitemap | `sitemap.xml` `200`; en yeni `<lastmod>` `2026-11-03` | Kontrol tarihinde güncel (180 gün içinde) |
| Bilinmeyen URL | Test yolu `404` döndürüyor | Olumlu |
| Ana sayfa HTML | `200`; title, description, canonical mevcut; tek bir H1; ana içerik ham HTML'de | Olumlu |
| JSON-LD | Beş blok ayrıştırılabildi; WebSite, Organization, SoftwareApplication, FAQPage ve VideoObject tipleri var | Olumlu temel |
| Organization JSON-LD | name, url ve sameAs var; telefon yalnızca iç içe `contactPoint` içinde, Organization üzerinde doğrudan telephone ve address yok | Geliştirme alanı; gerçek bilgiler onaylanmalı |
| Ana sayfa güven/iletişim bağlantıları | Hakkında, şartlar/gizlilik ve mailto bağlantıları mevcut; yolu `contact` veya `support` içeren bir sayfa bağlantısı yok | Kısmi |
| `llms.txt` | `200`, Markdown içeriği; `/md/` altındaki beş ana referans sayfası `200` | Olumlu |
| `llms.txt` içindeki ek kaynaklar | `AI-CITATION-GUIDE.md`, `social-sharing-templates.md`, `content-update-calendar.md`, `BLOG-PUBLISHING-SYSTEM.md` canlıda `404` | Doğrulanmış GEO düzeltmesi |
| Markdown içerik pazarlığı | `Accept: text/markdown` isteği `200 text/html` döndürüyor | Canlı sunucuda çalışmıyor |
| HTTP Link başlığı | Ana sayfa yanıtında `Link` başlığı yok; `.htaccess` içinde tanımı olmasına rağmen | Host/CDN yapılandırması veya yayına alma kontrolü |
| MCP Server Card | `/.well-known/mcp/server-card.json` `404` | Yalnızca gerçek MCP servisi varsa ele alınmalı |

`robots.txt` içinde sitemap satırları tekrar ediyor. Bu, mevcut keşfedilebilirliği bozduğuna dair kanıt değildir; sadeleştirme yapılacaksa tek bir tutarlı sitemap listesi bırakılmalıdır.

## İlk uygulama turu — 21 Aralık 2026

- `llms.txt` içinden canlıda `404` veren dört AI/developer kaynak bağlantısı çıkarıldı. Kaynak dosyaları repoda bulunmadığından yerlerine var olmayan içerik eklenmedi.
- `robots.txt` içindeki yinelenen sitemap satırları kaldırıldı. Sahip onayıyla `Content-Signal: search=yes, ai-train=yes` eklendi.
- Ana sayfa Organization JSON-LD'sine sahip tarafından verilen telefon ve şehir seviyesi Ankara adresi eklendi. Sokak adresi uydurulmadı; ek `sameAs` profili ve MCP/WebMCP eylemi olmadığı için eklenmedi.
- Ana sayfa için Nginx ve Apache yapılandırmalarına Markdown `Accept` pazarlığı, `Vary: Accept` ve `Link` keşif başlığı eklendi. Canlı sunucunun Nginx olduğu doğrulandı; yerel ortamda Nginx doğrulayıcısı yok, bu nedenle bu kurallar deploy sonrası canlıda doğrulanmalı.
- Content-Signal, Organization verisi, Markdown pazarlığı ve Link başlığı için regresyon testleri eklendi. SEO test paketi 106 testte 102 başarılı, 4 atlandı, 0 başarısız.
- Güvenlik/şifreleme/ROI iddiaları için sahip “verdim” yanıtını verdi; ancak kanıtın dosya veya URL konumu belirtilmedi. `AI_CLAIM_REGISTRY.md` halen bazı iddiaları kanıtsız/kaldırılacak olarak gösterdiğinden, kaynak bulunana kadar bu iddialar değiştirilmedi.

### GSC/LLM denetim güncellemesi — 22 Aralık 2026 (yerel)

- `llms.txt` zorunlu `# CADRO` H1 başlığıyla canlıda `200 text/plain` döndürmektedir. Dosyadaki CADRO kaynakları canlıda `200`; LinkedIn otomatik isteğe `403` dönmüştür ve bu nedenle kırık bağlantı olarak sayılmamıştır.
- Özet satırındaki kanıtlanmamış AES-256, kesin KVKK uyumluluğu, çalışan sayısı/ölçek, kurulum süresi ve ortalama ROI vaatleri yerine mevcut ürün kapsamının plan/sözleşme ve demo ile doğrulanması gerektiğini belirten bir özet yazıldı. Kanıt eklenmeden iddialar geri getirilmeyecek; kayıt defteri ve sahip onayı gerekecektir.
- Bu değişiklik ve ilgili regresyon testi bu paketin çalışma dalındadır; canlı sayfanın eski özetini yukarıdaki kontrol bu turun ilk durumudur.
- Commit `c787aa07` `main` branch'ine push edildi; production deploy ve SEO quality GitHub Actions başarılı tamamlandı.
- Deploy sonrası canlı doğrulama: ana sayfa ve `robots.txt`/`llms.txt` `200`; Content-Signal yayında, dört eski kırık llms kaynağı kaldırılmış, Organization telefonu ve Ankara adresi doğru, Markdown `Accept` isteği `200 text/markdown`, `Link` ve `Vary: Accept` başlıkları mevcut.
- Hostinger Agent Readiness API `scans_get` çağrısı deploy sonrasında da `401 Unauthenticated` döndürdü; resmi tarama puanı hâlâ alınamadı. Yerel ortamda Nginx binary yoktu; canlı deploy workflow'undaki `nginx -t`, reload ve health check başarılı geçti.

## İddia kanıtı için yayın öncesi kontrol

| İddia | Gerekli kanıt | Yayın sınırı |
|---|---|---|
| AES-256 / şifreleme | Hangi verinin aktarımda mı, depolamada mı şifrelendiğini, sistem kapsamını ve anahtar yönetimini belirten güncel teknik doküman; güvenlik/IT incelemesi | “256-bit SSL” ifadesini depolama şifrelemesiyle eşdeğer göstermeyin; kanıtın kapsamadığı bileşenlere genellemeyin |
| ISO 27001 / SOC 2 | Geçerli sertifika veya bağımsız rapor; düzenleyen kuruluş, geçerlilik dönemi, kapsam ve kapsanan tüzel kişi/servis | Sertifika ya da rapor yoksa veya CADRO hizmetini kapsamıyorsa iddiayı yayımlamayın |
| Türkiye'de veri barındırma | Üretim ortamı ve yedeklerin bölgesini gösteren güncel sağlayıcı yapılandırması/sözleşmesi ve alt işleyen kapsamı | Sadece şirketin Türkiye'de olması, verinin Türkiye'de tutulduğunu kanıtlamaz |
| KVKK uyumu | Veri sorumlusu/veri işleyen rolleri, DPA, alt işleyenler, işleme amaçları, saklama/silme, erişim kontrolleri ve olay süreçlerini kapsayan hukuk/KVKK incelemesi | Tek başına özellik veya şifreleme listesi “tam uyum” kanıtı değildir; iddiayı doğrulanmış kapsamla sınırlandırın |
| 3–6 ay ROI/geri ödeme | Yayın izni olan anonimleştirilmiş müşteri verisi; örneklem, ölçüm dönemi, başlangıç seviyesi, formül, toplam maliyet/yarar ve sınırlamalar | Ortalama, medyan ve tekil vaka birbirinden ayrılmalı; genellenebilir örneklem yoksa “ortalama müşteri” iddiası kaldırılmalı veya kullanıcı girdili tahmin olarak etiketlenmeli |
| 3–5 iş günü kurulum | Birden fazla gerçek uygulamanın başlangıç/bitiş kayıtları, örneklem, kapsam ve gecikme istisnaları | Süre tanımı ve tipik aralık açık olmalı; tek başarılı kurulum genel vaat sayılmaz |

Kanıt; gizli yapılandırma, müşteri kişisel verisi veya kimlik bilgisi paylaşılmadan, onaylı/redakte edilmiş dosya yolu, rapor özeti ya da resmi belge bağlantısıyla kaydedilmelidir. Sahip bu kanıt standardını sordu; şu an belge/URL paylaşılmadı. Kaynaklar doğrulanana kadar ilgili iddialar sayfa, JSON-LD ve `llms-full.txt` içinde yayın iddiası olarak genişletilmemelidir.

## Plan A — Klasik SEO

### Öncelik 0 — Güncel ölçüm tabanını oluştur

1. Agent Readiness aracının eklenti kimlik doğrulamasını kabul etmesini sağlayıp `www.cadro.io` için taramayı çalıştır. Sonuçta puan, grade, kategori ve her check'in kanıtını kaydet. Diğer Hostinger eklenti işlevlerinin bağlı olması bu ayrı uç noktanın çalıştığını tek başına doğrulamaz.
2. Google Search Console'dan güncel dizine eklenme/eklenmeme nedenlerini sayfa türlerine göre çıkar. Repodaki 4 Aralık 2026 baz kaydı tarihsel bağlamdır; mevcut durum olarak kullanılmamalı.
3. Search Console/CrUX veya PageSpeed saha verisiyle mobil ve masaüstü Core Web Vitals ölç. Ölçüm olmadan hız veya sıralama etkisi iddia etme.

**Kabul ölçütü:** Güncel tarih aralığı, sayfa türü ve nedenleri belirtilmiş GSC dışa aktarımı; temsilî önemli URL'ler için CWV/Lighthouse saha ölçümü.

### Öncelik 1 — Teknik SEO'da mevcut iyi durumu koru

- Title, meta description, canonical, tek H1, sitemap tazeliği, crawler erişimi, 404 ve yönlendirme davranışını regresyon kontrollerinde koru.
- `robots.txt` içindeki yinelenen `Sitemap:` kayıtlarını temizle; kök sitemap, blog, video ve AI sitemap'lerinden hangilerinin gerekli olduğunu doğrula.
- Sitemap'teki URL'lerin canonical ve canlı 200/301 hedefleriyle tutarlılığını otomatik denetle.

**Kabul ölçütü:** Sitemap URL denetimi hatasız; canonical hedefleri indekslenebilir nihai URL'lere gidiyor; bilinmeyen yollar 404/410 veriyor.

### Öncelik 2 — GSC kapsam sorunlarını seçici çöz

- 508 indeksli / 509 indeks dışı değerleri yalnızca 4 Aralık 2026 tarihli tarihsel GSC görünümüdür; güncel GSC'den yeniden ölç.
- Hariç tutulanları duplicate/canonical, noindex, keşfedildi-taranmadı, tarandı-indekslenmedi, yönlendirme ve kalite nedenlerine göre kümelendir.
- Yalnızca arama amacı ve kullanıcı değeri bulunan önemli sayfaları düzelt; noindex veya canonical kararlarını topluca kaldırma.

**Kabul ölçütü:** Önemli URL'ler için neden → aksiyon → yeniden tarama sonucu tablosu ve ölçüm dönemi.

### Öncelik 3 — İçerik ve mevzuat doğruluğu

- `SEO_IMPLEMENTATION.md` içinde açıkça işaretlenmiş mevzuat makalelerini resmi kaynak, yürürlük tarihi ve uzman kontrolü olmadan güncelleme veya genişletme.
- Önemli ürün ve bilgi sayfalarında arama niyetini, birbirine iç bağlantılarını, kaynak gösterimini ve güncelleme tarihini sayfa bazında gözden geçir.
- CTR/konum değişikliklerini GSC'de sorgu ve URL bazında izleyerek başlık ve açıklama değişikliklerini test et.

**Kabul ölçütü:** Sayısal/mevzuat iddiaları kaynak ve kapsam taşıyor; içerik güncelliği ve performansı ölçülebilir.

## Plan B — GEO / AI aramalarında alıntılanabilirlik ve ajan uyumluluğu

### Öncelik 1 — `llms.txt` doğruluğunu düzelt

- Canlıda 404 veren dört kaynak bağlantısını ya gerçekten var olan doğru URL'lerle değiştir ya da `llms.txt`'den çıkar. Sırf bağlantı çalışsın diye içerik dosyası uydurma.
- Yayın öncesi `llms.txt` içindeki her mutlak bağlantıyı HTTP durum koduyla doğrula; Markdown ve HTML alternatiflerini ayrı kontrol et.
- Mevcut `/md/` referans sayfaları ve `.html.md` kaynaklarının canonical sayfalarla güncel kalmasını doğrula.

**Kabul ölçütü:** `llms.txt`'deki her bağlantı doğru hedefe gider; 404 kalmaz; dosya Markdown olarak sunulur.

### Öncelik 1 — Yayın iddialarını kanıtla veya kaldır

- `llms.txt` özetinde AES-256, KVKK uyumu, 10–1.000+ çalışan ölçeği, 3–5 iş günü kurulum ve 3–6 ay ortalama ROI iddiaları yer alıyor.
- `AI_CLAIM_REGISTRY.md` içinde güvenlik/şifreleme ve ROI ile ilişkili bazı iddialar kanıt bekliyor veya kanıt yoksa kaldırılacak olarak işaretlenmiş.
- Ürün, güvenlik, finans ve hukuk sahipleri her iddiayı kanıt, kapsam ve tarih ile onaylamalı. Kanıtlanmayanı tüm yüzeylerden (sayfa, JSON-LD, `llms.txt`, Markdown) kaldır veya açıkça tahmin/örnek olarak sınırla.

**Kabul ölçütü:** Dışarıya açık her ürün, güvenlik, mevzuat ve sonuç iddiası kayıt defterinde durum ve kanıtla eşleşir.

### Öncelik 2 — Sunucuda Markdown ve keşif başlıklarını çalıştır

- Ana sayfa Markdown `Accept` isteğinde hâlâ `text/html` dönüyor. Var olan `/md/index.md` adresine doğru içerik pazarlığı yönlendirmesini Apache/Hostinger katmanında yapılandır.
- `.htaccess` içinde `Link` başlığı tanımı olmasına rağmen canlı yanıt başlıksız. Kuralın deploy edilen document root'ta çalıştığını ve CDN/proxy'nin başlığı düşürmediğini doğrula; aynı başlığı ekleyen yinelenen kuralları tekilleştir.
- `Vary: Accept`/cache davranışını CDN ve origin ile birlikte doğrula; HTML ve Markdown yanıtlarının birbirine karışmasını önle.

**Kabul ölçütü:** HTML isteği `text/html`; Markdown `Accept` isteği `text/markdown`; canlı homepage yanıtında beklenen `Link` başlığı var ve cache varyantı güvenli.

### Öncelik 2 — Organization ve iletişim bilgisini tamamla

- Organization JSON-LD'de mevcut `sameAs` profilini ve iletişim bilgisini sahip doğrulasın.
- Doğrudan telefon ve adres alanlarını yalnızca gerçek, yayınlanmasına onay verilmiş bilgilerle doldur. Telefonu `contactPoint` içinde tutmaya devam ederken schema gereksinimi için doğrudan `telephone` alanını da ekle.
- Ana sayfadan gerçek bir contact/support sayfasına bağlantı ver. Böyle bir sayfa yoksa önce sayfa/URL kararı alın; var olmayan bir yolu linkleme.

**Kabul ölçütü:** Organization verileri doğrulanmış; ana sayfa hakkında, iletişim ve yasal sayfalara doğrudan erişim sağlıyor; schema JSON-LD testinden geçiyor.

### Öncelik 3 — Ajan eylemlerini yalnızca gerçek servis varsa duyur

- MCP Server Card endpoint'i şu anda 404. Gerçek MCP endpoint'i yoksa card oluşturma.
- WebMCP aracı eklemeden önce ana sayfada gerçekten sunulacak eylemi (ör. demo talebi) ve formun izin/kişisel veri akışını ürün sahibiyle belirle. Mevcut demo formu başka bir URL'dedir; ana sayfa tarayıcısında otomatik olarak WebMCP aracı sayılmaz.

**Kabul ölçütü:** Duyurulan her araç çalışan bir endpoint/eylemle eşleşiyor; MCP card yalnızca gerçek servis ve yetenekleri varsa yayınlanıyor.

## Sahip onayı gereken kararlar

1. AI crawler politikası nedir? `Content-Signal` için `search` ve `ai-train` değerleri açıkça kararlaştırılmalı; `ai-train=yes/no` varsayılmamalı.
2. İşletme adresi ve telefonun yapılandırılmış veride yayınlanmasına izin var mı? Doğru adres ve telefon sahibi tarafından onaylanmalı.
3. LinkedIn dışındaki doğrulanmış sosyal profil URL'leri var mı? `sameAs` listesine yalnızca gerçek profiller eklenmeli.
4. `llms.txt` içindeki güvenlik, uyumluluk, kurulum ve ROI iddialarının kanıtı nedir? Kanıtsız iddia kaldırılacak mı?
5. Ana sayfada doğrudan iletişim sayfası veya demo talep eylemi isteniyor mu? WebMCP için gerçek bir endpoint/eylem var mı?
6. GSC ve PageSpeed/CrUX verileriyle güncel ölçüm yapmaya erişim sağlanabilir mi?

## Uygulama sırası ve sınırlar

Önerilen sıra: (1) Agent Readiness uç noktası erişimi ve güncel GSC/CWV ölçümü, (2) kırık `llms.txt` bağlantıları ve kanıtlanmamış iddialar, (3) sahip kararları sonrası Content-Signal ve Organization/iletişim verileri, (4) Hostinger/CDN üzerinde Markdown pazarlığı ve Link başlığı, (5) koşullu WebMCP/MCP kararları.

Bu plan, SEO sıralaması veya AI cevaplarında alıntılanma garantisi vermez. Agent Readiness taraması teknik ajan erişimini ölçer; arama sıralaması, indekslenme ya da AI platformlarının gerçekten CADRO'yu kaynak göstermesini tek başına kanıtlamaz. Kod değişikliği ve deploy bu çalışma kapsamında yapılmamıştır.
