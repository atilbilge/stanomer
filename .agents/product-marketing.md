# Product Marketing Context — Stanomer (Acente Odaklı)

**Document version:** v2.1
**Last updated:** 2026-11-30
**Resmi Web Adresi (KATI KURAL):** `https://stanomer.online` (`stanomer.online` — ASLA `stanomer.com` kullanılmaz)

> Bu doküman Stanomer'in **emlak acentelerine (agency rolü)** yönelik pazarlama, video prodüksiyon ve satış iletişiminde temel referans kaynağıdır.
> Tüm cold email, follow-up sekansı, tanıtım videoları ve satış materyalleri bu bağlamı kullanır.

---

## Product Overview

**One-liner:**
Stanomer, Sırbistan ve bölge emlak acenteleri için tek çalışma alanıdır: ilan dağıtımı (`4zida.rs` & `Halo Oglasi` XML), dijital kira & EUR/RSD defteri, ev sahibi/kiracı mobil uygulaması ve yerleşik EOP & AML (ZSPNFT) uyumu.

**What it does:**
Stanomer iki isteğe bağlı modül ve her pakette ücretsiz gelen iki kurumsal temel katmandan oluşur:
- **Modül 1 — Portfolio & Distribution (İsteğe Bağlı):** İlanı bir kez gir; yerleşik XML validator ile `4zida.rs` ve `Halo Oglasi` portallarına canlı aktar, markalı ajans vitrinini (`/agencija/...`) anında yayına al ve ev sahibi yetki/gösterim taleplerini tek CRM havuzunda yönet.
- **Modül 2 — Property & Lease Management (İsteğe Bağlı):** Kapanan ilanı tek tıkla aktif sözleşmeye çevir; EUR (kira, depozito) ve RSD (`Infostan`, `Struja`, internet) defterini karıştırmadan takip et, bakım giderlerini tek tıkla kiradan mahsup et. **Ev sahibi ve kiracı için iOS & Android mobil uygulama** dahildir — ajans web panelden onaylar, taraflar sadece kendi dairesini cepten izler.
- **Dahil Temel Katman 1 — Team, Tasks & Reporting (Her Pakette Ücretsiz):** List & Kanban görev panosu, ilan/talep/arıza ile bağlı görevler, `Agency Admin` & `Agency Operations` rol yetkileri, yönetici KPI'ları ve 5 dil arayüzü (`SR Lat/Ćir`, `EN`, `RU`, `TR`).
- **Dahil Temel Katman 2 — EOP & AML (ZSPNFT) Compliance (Her Pakette Ücretsiz):** Sırbistan yasal aracılık defteri (`Evidencija o posredovanju` — otomatik yıllık `redni broj`, JMBG/PIB müşteri rehberi) ve ZSPNFT kara para aklamayı önleme motoru (`Upitnik za stranku`, PEP/UBO/kaynak kontrolleri, deterministik risk skoru ve 10 yıllık şifreli KYC arşivi).

**Product category:**
PropTech / Real Estate Agency Operating System (Listing Distribution + Property & Lease Management + Compliance SaaS)

**Product type:**
B2B2C Modüler SaaS — Acente (B2B web paneli) + Ev Sahipleri & Kiracılar (iOS/Android/Web mobil uygulaması) üçlü ekosistemi.

**Business model & pricing:**
- **Modüler Acente Aboneliği:** Yalnızca **Portfolio & Distribution**, yalnızca **Property & Lease Management**, veya **ikisi birlikte (%20 aylık paket indirimi)**. Team/Tasks ve EOP/AML Compliance tüm planlara dahildir.
- **Referral Partner modeli:** Kayıt ve yazılım maliyeti gerektirmez; özel QR + `referral_code` ile müşteri yönlendirmesi ve pasif gelir.
- **Canlı Demo:** Kayıt gerektirmeden tek tıkla çalışan interaktif demo (`/agency-panel?launch_demo=1`).

**Hedef pazar:**
Sırbistan (Belgrad, Novi Sad) — Balkanlar, Türkiye ve Avrupa genişlemesi planlanıyor.

---

## Target Audience

**Target companies:**
- Belgrad ve Novi Sad'da faaliyet gösteren küçük–orta ölçekli emlak ofisleri (2–30 çalışan)
- `4zida.rs` ve `Halo Oglasi` üzerinde aktif ilan yayınlayan satış & kiralama aracılık ofisleri
- Kira portföyü ve mülk yönetimi yapan (veya bu hizmete genişlemek isteyen) acenteler
- Yabancı/expat kiracı ve yatırımcılarla çalışan, çok dilli iletişim ve ZSPNFT AML uyumuna ihtiyaç duyan ofisler

**Decision-makers:**
- Ofis sahibi / yönetici ortak (küçük–orta ofiste nihai karar verici)
- Kıdemli emlak danışmanı / portföy yöneticisi
- Operasyon, finans veya uyum (EOP/AML) sorumlusu

**Primary use case:**
Acentenin ilan girişinden portal senkronuna, sözleşme açılışından EUR/RSD kira-fatura takibine ve EOP/AML yasal kaydına kadar tüm operasyonu WhatsApp, Excel ve dağınık portal ekranlarından çıkarıp tek defterde toplamak.

**Jobs to be done:**
- "Aynı ilanı 4zida, Halo Oglasi ve kendi siteme tek tek girmeyeyim — tek seferde yayınlansın."
- "Hangi dairenin EUR kirası ve RSD Infostan/Struja faturası ödendi, hangisi bekliyor tek bakışta göreyim."
- "Ev sahibi ve kiracı beni WhatsApp'tan darlamak yerine kendi telefonundan şeffafça takip etsin."
- "Denetim geldiğinde EOP defterim ve 10 yıllık ZSPNFT AML dosyalarım eksiksiz ve tek tıkla hazır olsun."

**Use cases:**
- **Brokerage / Distribution:** İlan girişi → XML pre-flight validator → 4zida.rs + Halo Oglasi + `/agencija/...` vitrin + CRM talep havuzu
- **Managed Property & Lease:** Kapanan ilandan tek tıkla sözleşme → EUR/RSD defter → Ev sahibi & kiracı iOS/Android mobil katılımı
- **Compliance & Team:** Her modülde dahil Kanban görev yönetimi, RBAC ve EOP + AML/ZSPNFT arşivi
- **Referral Partner:** Aktif mülk yönetimi yapmayan acenteler için QR/link yönlendirmesiyle pasif gelir

---

## Personas

| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| **Ofis Sahibi** | Operasyonel verimlilik, yasal riskten korunma, ofis itibarı | İlanları elle portallara girmek, Excel/WhatsApp kaosu, EOP & ZSPNFT denetim stresi | İki modülden ihtiyacın olanı seç; ekibin web'de, müşterilerin mobilde, EOP/AML kayıtların otomatik |
| **Emlak Danışmanı** | İlanları hızlı yayına almak, talepleri kaçırmamak, mülk bilgilerini kaybetmemek | Portallar arası tekrar veri girişi, Viber/WhatsApp'ta kaybolan gösterim talepleri | Tek girişte XML senkron + CRM havuzu + ilan/talep bağlantılı Kanban görevleri |
| **Portföy / Finans Sorumlusu** | EUR ve RSD'yi karıştırmamak, fatura/tamir mahsuplarını hatasız kapatmak | Euro kira ile Dinar Infostan/Struja faturalarını Excel'de tutmak | Ayrı EUR/RSD kolonları, hazır Infostan/Struja şablonları, tek tıkla tamir mahsubu |
| **Ev Sahibi & Kiracı (Son Kullanıcı)** | Şeffaflık, belirsizlik yaşamamak, anlık onay | Acenteye sürekli mesaj atmak zorunda kalmak | iOS & Android uygulamada sadece kendi dairesi, onaylı kira/fatura geçmişi ve fotoğraflı arıza takibi |

---

## Problems & Pain Points

**Core problem:**
Sırbistan'daki emlak acenteleri aynı operasyonu 4–5 kopuk araçla yürütüyor: ilanlar için manuel `4zida.rs` / `Halo Oglasi` panelleri, kiralar için EUR/RSD karışık Excel tabloları, kiracı-ev sahibi iletişimi için WhatsApp/Viber grupları ve yasal zorunluluk olan EOP/AML kayıtları için kağıt klasörler.

**Why alternatives fall short:**
- **WhatsApp + Excel + Manuel Portal Girişi:** Ölçeklenmez, EUR/RSD karışır, aynı ilan defalarca girilir, denetimde delil üretmez
- **Yabancı PropTech (Buildium, Rentman vb.):** `4zida.rs`/`Halo Oglasi` XML bilmez, EUR/RSD çift para birimi ve Infostan şablonu yok, Sırbistan EOP/ZSPNFT mevzuatına sıfır uyum
- **Genel CRM / Muhasebe Yazılımları:** Ev sahibi-kiracı-acente üçgenini, mobil katılımı ve emlak aracılık mevzuatını anlamaz

**What it costs them:**
- **Zaman:** Her ilan ve her ay sonu kira/fatura takibi için kaybolan saatler
- **Gelir kaybı:** Kaçırılan talepler, unutulan sözleşme yenilemeleri
- **Yasal ceza riski:** Eksik EOP sıra numarası veya 10 yıllık ZSPNFT AML arşiv açığı
- **İtibar:** Ev sahiplerine ve yabancı kiracılara modern, şeffaf bir deneyim sunamamak

**Emotional tension:**
"Büyümek istiyorum ama 40 daireyi WhatsApp ve Excel'de tutamam; yabancı yazılımlar da Sırbistan'ın gerçeğini (4zida, Infostan, EUR/RSD, EOP/AML) bilmiyor."

---

## Competitive Landscape

**Direct:** Sırbistan'a özel hem portal XML dağıtımı hem kira/mülk yönetimi hem de EOP/AML sunan bütünleşik bir yerel SaaS neredeyse yok.

**Secondary:** Excel + WhatsApp + portallara manuel giriş + kağıt EOP/AML klasörü — maliyeti sıfır görünür ama büyüdükçe operasyonu kilitler.

**Indirect:**
- Uluslararası PropTech (Buildium, Rentman, Yardi) — yerel portal XML'i, EUR/RSD, Sırpça ve ZSPNFT yok; küçük–orta acenteler için aşırı pahalı ve karmaşık
- Eski nesil yerel ilan yazılımları — modern kira defteri, ev sahibi/kiracı mobil uygulaması ve AML risk motoru yok

**Ortak zayıflık:** Hiçbiri tek çalışma alanında (1) `4zida.rs` & `Halo Oglasi` XML dağıtımı, (2) EUR/RSD kira defteri + iOS/Android ev sahibi/kiracı uygulaması ve (3) yerleşik EOP & ZSPNFT AML uyumunu birlikte sunmuyor.

---

## Differentiation

**Key differentiators:**
- **Modüler yapı (%20 paket avantajı):** İster sadece ilan dağıtımı, ister sadece mülk/kira yönetimi, ister ikisi birden — ek ücret ödemeden Team/Tasks ve EOP/AML her pakette dahil
- **Sırbistan'a sıfırdan uyarlı:** Native `4zida.rs` & `Halo Oglasi` XML validator, paralel EUR & RSD defteri, hazır `Infostan` / `Struja` / `Internet` şablonları, 5 dil (`SR Lat/Ćir`, `EN`, `RU`, `TR`)
- **Web'de ekip, mobilde ev sahibi & kiracı:** Ajans web panelden yönetir; ev sahibi ve kiracı iOS/Android uygulamadan kendi dairesini canlı görür
- **Yerleşik yasal zırh (EOP & ZSPNFT AML):** Otomatik `redni broj`, JMBG/PIB rehberi, PEP/UBO/Source of Funds anketi, deterministik AML risk skoru ve 10 yıllık şifreli KYC kasası
- **Tek tıkla uçtan uca akış:** İlan kapanınca tek tıkla aktif sözleşmeye dönüşür; tekrar veri girişi yok

**Why customers choose us:**
Başka hiçbir araç Sırbistan'daki bir emlak ofisinin tüm gerçeklerini (portallar, çift para birimi, expat dilleri, mobil müşteri katılımı, EOP/AML yasası) tek sade platformda birleştirmiyor.

---

## Objections

| Objection | Response |
|-----------|----------|
| "Müşterilerim uygulamayı kullanmaz." | Tek tıkla davet gönderilir; ev sahibi ve kiracı sadece kendi dairesini, kira/fatura onayını ve arıza durumunu görür — WhatsApp mesajı kadar basit. |
| "Biz sadece ilan/aracılık yapıyoruz, mülk yönetimi yapmıyoruz." | Yalnızca **Portfolio & Distribution** modülünü alabilirsiniz; 4zida/Halo Oglasi XML, markalı vitrin, CRM + ücretsiz EOP/AML ve görev panosu dahil. |
| "Zaten Excel ve WhatsApp ile idare ediyoruz." | 5–10 mülkte idare eder; 30+ mülkte EUR/RSD faturaları, depozitolar ve sözleşme yenilemeleri kaçar. Canlı demoyu 2 dakikada kayıt olmadan deneyebilirsiniz. |
| "Fiyatı nedir, taahhüt var mı?" | Şeffaf modüler hesaplayıcı web sitesinde açık; ihtiyacın olan modülü seçersin, ikisini birleştirince %20 indirim gelir. |
| "Verilerim ve KYC belgeleri güvende mi?" | EU-bölge altyapısı, GDPR/ZZPL uyumlu, rol bazlı erişim ve 10 yıllık şifreli özel KYC kasası. |

**Anti-persona:**
- Dijitalleşmeye tamamen kapalı, tek kişilik geleneksel ofisler
- Yalnızca 1–2 dairesi olan bireysel ev sahipleri (bireysel akış onlar için)
- Sırbistan/Balkan yerel mevzuatı ve portal entegrasyonu gerektirmeyen global kurumsal GYO'lar

---

## Switching Dynamics

**Push (mevcut çözümden uzaklaştıran):**
- Aynı ilanı 4zida.rs, Halo Oglasi ve kendi sitesine defalarca girme yükü
- WhatsApp geçmişinde "kira yattı mı / Infostan ödendi mi" arama yorgunluğu
- EUR ve RSD'nin karıştığı Excel tabloları
- EOP defteri ve ZSPNFT AML denetimi korkusu

**Pull (Stanomer'e çeken):**
- Tek girişte tüm portallara doğrulanmış XML senkronu
- Web panelde ekip, iOS/Android'de ev sahibi & kiracı şeffaflığı
- Ayrı EUR/RSD defteri + tek tıkla tamir mahsubu
- Ekstra ücret olmadan dahil gelen EOP + 10 yıllık AML arşivi
- Kayıt gerektirmeyen canlı demo

**Habit (mevcut yöntemde tutunma):**
- WhatsApp/Viber ve Excel alışkanlığı
- "Şimdiye kadar iş yürüdü" ataleti

**Anxiety (geçiş kaygısı):**
- "Müşterilerimi mobil uygulamaya ikna edemem"
- "Kullanmadığım modüllere para öderim"
- "Kurulum ve veri taşıma uzun sürer"

---

## Customer Language

**How they describe the problem:**
- "Aynı ilanı her portala tek tek girmekten bıktık"
- "Her şey WhatsApp'ta dağıldı, kim ne ödedi bilmiyorum"
- "Euro kira ile Dinar Infostan Excel'de sürekli karışıyor"
- "EOP ve AML dosyaları denetim gelince baş ağrıtıyor"

**How they describe what they want:**
- "İlanı bir kez gireyim, her yere düşsün"
- "Ev sahibi beni aramasın, telefonundan görsün"
- "Her şey tek defterde ve mevzuata uygun olsun"

**Words to use:**
tek çalışma alanı (one workspace), tek defter (one ledger), XML senkron, EUR/RSD, Infostan/Struja, ev sahibi & kiracı mobil uygulaması, EOP, ZSPNFT/AML, denetime hazır (audit-ready), 5 dil, canlı demo

**Words to avoid:**
jenerik SaaS klişeleri ("streamline your workflow", "leverage synergy"), teknik jargon (RLS, Supabase, JSONB, schema migration), "borç" yerine "ödeme durumu / bakiye"

**Glossary:**
| Term | Meaning |
|------|---------|
| Portfolio & Distribution | Modül 1: 4zida.rs & Halo Oglasi XML, markalı vitrin (`/agencija/...`), CRM |
| Property & Lease Management | Modül 2: Aktif sözleşmeler, EUR/RSD defter, Infostan/Struja, bakım + mobil uygulama |
| EOP (`Evidencija o posredovanju`) | Sırbistan yasal emlak aracılık kayıt defteri |
| AML / ZSPNFT | Sırbistan kara para aklamayı önleme yasası uyumu (PEP/UBO, risk skoru, 10 yıl KYC arşivi) |
| Live Demo | Kayıt olmadan çalışan interaktif acente paneli (`/agency-panel?launch_demo=1`) |

---

## Brand Voice

**Tone:** Mimari, net, güven verici ve modern; bürokratik değil, abartısız ve somut.

**Style:** Kısa, keskin cümleler; gerçek rakamlar ve yerel örnekler (`Njegoševa 24, Novi Sad`, `€650/mo`, `14,200 RSD`). Sıfır jenerik SaaS dili.

**Personality:** Güvenilir · Mimari · Yerel · Şeffaf · Hızlı

---

## Proof Points

**Metrics:** *(Pilot aşama — canlı demo ve şeffaf ürün akışı ana kanıt)*

**Customers:** Pilot acenteler — Belgrad & Novi Sad

**Value themes:**
| Theme | Proof |
|-------|-------|
| İlan dağıtım hızı | Yerleşik XML validator ile `4zida.rs`, `Halo Oglasi` ve `/agencija/...` vitrinine tek girişte senkron |
| Finansal netlik | Ayrı EUR & RSD kolonları, hazır `Infostan`/`Struja` şablonları, tek tıkla tamir mahsubu |
| Müşteri şeffaflığı | iOS & Android mobil uygulama — ev sahibi ve kiracı sadece kendi dairesini canlı görür |
| Yasal güvence | Dahil EOP defteri + ZSPNFT deterministik AML risk motoru + 10 yıllık şifreli KYC kasası |

---

## Goals

**Business goal:** Sırbistan'daki emlak acenteleri arasında ilk 50 aktif acente hesabına ulaşmak.

**Conversion action:** Canlı interaktif demoyu açmak (`/agency-panel?launch_demo=1`) veya WhatsApp/15 dakikalık demo görüşmesi planlamak.

**Current metrics:** *(Pilot aşama — lansman ve outreach serisi başlıyor)*

---

## Changelog
*Newest first. One line per revision: what changed and why.*
- v2 (2026-11-30) — İki modüllü (Portfolio & Distribution + Property & Lease Management) ve ücretsiz dahil temel katmanlı (Team/Tasks + EOP & AML ZSPNFT) güncel ürün mimarisine güncellendi; aracılık/ilan ofisleri ICP'ye dahil edildi ve video/pazarlama dili hizalandı.
- v1 (2026-08-24) — İlk bağlam dokümanı; acente odaklı (Managed + Referral modeli), Belgrad/Novi Sad pazarı, cold email kampanyası için hazırlandı.
