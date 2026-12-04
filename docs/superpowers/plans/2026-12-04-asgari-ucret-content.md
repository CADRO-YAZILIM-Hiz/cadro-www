# Asgari Ücret İçerik Güçlendirme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** `asgari-ucret-hesaplama.html` sayfasını mevcut SEO kazanımını koruyarak güncellik, metodoloji ve güven sinyalleri açısından güçlendirmek.

**Architecture:** Tek bir statik HTML sayfasında, mevcut hesaplama aracı ve metadata korunarak görünür bir bilgi/kaynak bölümü düzenlenecek. Canonical, hreflang, URL ve hesaplama JavaScript’i değişmeyecek.

**Tech Stack:** Statik HTML, mevcut inline CSS/JS, Node.js SEO testleri, GitHub Actions.

**Spec:** `docs/superpowers/designs/2026-12-04-asgari-ucret-content.md`

## Global Constraints

- Mevcut URL, canonical ve hreflang değerleri korunacak.
- Hesaplama formülü ve JavaScript davranışı değiştirilmeyecek.
- Resmî olarak açıklanmamış 2027 rakamları yayınlanmayacak.
- FAQ schema ile görünür FAQ metni çelişmeyecek.
- Faz sonunda SEO test paketi tamamen başarılı olacak.

## Review Focus

- Güncel olmayan veya doğrulanmamış ücret tutarı eklenmemesi — içerik incelemesi ve mevcut FAQ/schema karşılaştırması.
- Kaynak bağlantılarının erişilebilir ve doğru bağlamda olması — link hedefleri kontrolü.
- Canonical/hreflang/robots metadata’sının yanlışlıkla değişmemesi — otomatik metadata testi.
- Hesaplama aracının formülünün ve etkileşiminin bozulmaması — mevcut SEO testleri ve canlı smoke test.
- Mobilde bilgi bloğunun kullanılabilir kalması — responsive HTML yapısı ve canlı sayfa kontrolü.

---

### Task 1: Faz 2 öncesi hedef dosya testini sabitle

**Files:**
- Modify: `tests/seo/` mevcut test düzeni; yalnızca gerekiyorsa hedef sayfa metadata kontrolü
- Reference: `asgari-ucret-hesaplama.html`

- [ ] **Step 1: Mevcut SEO testlerini çalıştır**

Run: `npm test --prefix tests/seo`
Expected: tüm testler PASS.

- [ ] **Step 2: Baz dosyasının çalışma ağacında tutulduğunu doğrula**

Run: `git status --short`
Expected: `SEO_BASELINE_2026-12-04.md` ve plan/design dosyaları dışında beklenmeyen değişiklik yok.

---

### Task 2: Görünür güncellik ve metodoloji bloğu ekle

**Files:**
- Modify: `asgari-ucret-hesaplama.html` — hesaplama aracının açıklama/FAQ bölümü çevresi

**Interfaces:**
- Produces: Kullanıcıya görünen güncelleme tarihi, hesaplama kapsamı, varsayımlar ve resmî kaynak bağlantıları.

- [ ] **Step 1: Değişiklikten önce hedef metadata değerlerini kaydet**

Kontrol edilecek sabitler:
- canonical: `https://www.cadro.io/asgari-ucret-hesaplama.html`
- robots: `index, follow, max-image-preview:large`
- hreflang dilleri: `tr`, `en`, `de`, `ar`, `x-default`

- [ ] **Step 2: Görünür bilgi bloğunu ekle**

Bloğun içeriği:
- 2026 dönemi için hesaplama kapsamı
- Net/brüt ve işveren maliyeti hesaplamasının genel açıklaması
- SGK/istisna varsayımlarının kişisel bordro durumuna göre değişebileceği notu
- “Son güncelleme” ifadesi
- Resmî kaynaklar için erişilebilir bağlantılar

2027 için rakam vermek yerine, yeni tutarlar resmî olarak yayımlandığında sayfanın güncelleneceği açıkça belirtilir.

- [ ] **Step 3: FAQ görünür metnini schema ile karşılaştır**

Mevcut 5 FAQ sorusu görünür içerikte aynı anlamla yer almalı; schema’ya yeni soru eklenmemeli.

- [ ] **Step 4: HTML metadata değişmediğini kontrol et**

Canonical, hreflang ve robots satırları yalnızca önceki bazla aynı kalmalıdır.

---

### Task 3: Otomatik ve statik doğrulama

**Files:**
- Verify: `asgari-ucret-hesaplama.html`
- Verify: `SEO_BASELINE_2026-12-04.md`

- [ ] **Step 1: SEO testlerini çalıştır**

Run: `npm test --prefix tests/seo`
Expected: tüm testler PASS.

- [ ] **Step 2: Git diff kontrolü yap**

Run: `git diff --check`
Expected: çıktı yok.

- [ ] **Step 3: Değişiklik kapsamını incele**

Run: `git diff -- asgari-ucret-hesaplama.html`
Expected: yalnızca Faz 2 bilgi/kaynak/FAQ görünür içerik değişiklikleri.

---

### Task 4: Commit ve yayın öncesi doğrulama

**Files:**
- Commit: `asgari-ucret-hesaplama.html` ve ilgili doğrulama dosyaları

- [ ] **Step 1: Commit oluştur**

Run: `git add asgari-ucret-hesaplama.html && git commit -m "content(seo): asgari ucret sayfasini guclendir"`

- [ ] **Step 2: Push sonrası Actions sonuçlarını kontrol et**

Beklenen:
- SEO and i18n Quality Gate: başarılı
- Static Site Deploy: başarılı

- [ ] **Step 3: Canlı smoke test yap**

Kontroller:
- Sayfa HTTP 200
- Canonical aynı
- Form alanları çalışıyor
- Görünür kaynak/güncellik bloğu mevcut
- Mobil görünüm bozulmamış
