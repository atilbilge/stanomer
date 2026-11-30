# Stanomer End-to-End QA Test Senaryoları & Yardım Merkezi Karşılaştırma Matrisi

Bu doküman, Stanomer sistemindeki (Bireysel Mobil/Web + Emlak Acentesi Paneli) **tüm canlı iş akışları için uçtan uca test scriptlerini** ve her senaryonun `/support/[slug]` Yardım Merkezi makaleleriyle 1:1 karşılaştırmasını içerir.

> **Otomatik Doğrulama Scripti:** `node website/scripts/verify_help_center.mjs`  
> Tüm 18 makale, 5 dil çeviri eşliği (`TR`, `EN`, `SR_LAT`, `SR_CYR`, `RU`), modül rozetleri, simülasyonlar ve bu dokümandaki tüm `/support/[slug]` eşleşmeleri tek komutla doğrulanır.

---

## 1. Bireysel (Ev Sahibi & Kiracı — Mobil / Web Uygulama) Senaryoları

### TC-01: Hesap Oluşturma, Rol Seçimi ve 5 Dil Değişimi
- **Kapsam:** Bireysel (Ücretsiz tek mülk)
- **İlgili Makale:** `/support/getting-started-mobile`
- **Test Adımları:**
  1. Mobil veya web uygulamasını açın, e-posta veya Google/Apple ile kayıt olun.
  2. Başlangıçta Ev Sahibi veya Kiracı rolünü seçin.
  3. Profil Ayarları'ndan dili sırasıyla `SR_LAT`, `SR_CYR`, `EN`, `TR`, `RU` yapın.
  4. Push bildirim izinlerini onaylayın.
- **Beklenen Sonuç:** Hesap oluşur, tek mülk kredi kartı istemeden açılır, arayüz tüm 5 dilde doğru render edilir.

### TC-02: Premium Abonelik, Satın Almaları Geri Yükleme ve Hesap Silme
- **Kapsam:** Bireysel (Explorer Premium / ZZPL-GDPR)
- **İlgili Makale:** `/support/subscription-account-management`
- **Test Adımları:**
  1. Yeni bir cihazda aynı mağaza hesabıyla giriş yapıp `Explorer Premium > Satın Almaları Geri Yükle` butonuna dokunun.
  2. Test hesabında `Profil Ayarları > Hesabı Sil` akışını onaylayın.
- **Beklenen Sonuç:** Abonelik yeni cihazda geri yüklenir; silinen hesap ve ilişkili veriler kalıcı olarak kaldırılır.

### TC-03: Mülk Ekleme, Kiracı Daveti (Tam E-posta Eşleşmesi) ve Teklif Kabul / Revizyon
- **Kapsam:** Bireysel / Ev Sahibi + Kiracı
- **İlgili Makale:** `/support/add-property-invite-tenant`
- **Test Adımları:**
  1. Ev sahibi yeni mülk oluşturur (adres, aylık kira, para birimi EUR/RSD, ödeme günü).
  2. `Kiracı Davet Et` ile kiracı e-posta adresine davet gönderir.
  3. **Negatif Test:** Farklı bir e-posta ile kayıt olunduğunda davetin gelmediğini doğrulayın.
  4. **Pozitif Test:** Davet edilen tam e-posta adresiyle kayıt olun, bekleyen davet kartını açın.
  5. Gider dağılımını kontrol edin; önce `Revizyon Öner` (`Propose Revision`) akışını, ardından `Evet, burayı kiraladım` onayını test edin.
- **Beklenen Sonuç:** Yalnızca davet edilen e-posta ile sözleşme eşleşir; kabul sonrası kiracı ana ekranı ve mülk detayları senkronize olur.

### TC-04: Sözleşme PDF Yükleme, Yenileme Hatırlatması, Beli Karton ve Audit Log
- **Kapsam:** Bireysel / Ev Sahibi + Kiracı
- **İlgili Makale:** `/support/beli-karton-lease-tracking`
- **Test Adımları:**
  1. `Mülk > Sözleşme` sekmesinden kira sözleşmesi PDF'i ve başlangıç/bitiş tarihlerini kaydedin.
  2. Yabancı kiracı için Beli Karton kopyasını belgeler altına yükleyin.
  3. `Audit Log` sekmesini açarak sözleşme oluşturma, davet e-postası ve onay kayıtlarını kontrol edin.
- **Beklenen Sonuç:** Belge ve tarihler her iki tarafta görünür, 30 gün kala yenileme hatırlatması tetiklenir, tüm işlemler zaman damgalı Audit Log'da listelenir.

### TC-05: Değişken & Özel Fatura Girişi (Ev Sahibi Yükler → Acente Onaylar/Reddeder)
- **Kapsam:** Ev Sahibi + Acente (`Mülk & Kira Yönetimi`)
- **İlgili Makale:** `/support/rent-utility-receipts`, `/support/agency-payments-commissions`
- **Test Adımları:**
  1. `Girilmemiş Faturalar` (`Unentered Bills`) listesinde Infostan, EPS, internet veya özel gider kalemi seçin.
  2. Ev sahibi tutar ve fatura PDF/görselini yükler.
  3. **Senaryo A (Ret):** Acente faturayı reddeder.
  4. **Senaryo B (Onay):** Ev sahibi tekrar yükler ve acente onaylar.
- **Beklenen Sonuç:** Reddedilen fatura tekrar **Girilmemiş Fatura** (`Unentered`) durumuna döner; onaylanan fatura için kiracıya ödeme borcu oluşur.

### TC-06: Kiracı Kira & Fatura Ödeme Beyanı (Banka Dekontu veya Nakit) → Acente Onay/Ret
- **Kapsam:** Kiracı + Acente (`Mülk & Kira Yönetimi`)
- **İlgili Makale:** `/support/rent-utility-receipts`, `/support/agency-payments-commissions`
- **Test Adımları:**
  1. Kiracı kira veya onaylanmış fatura borcunda **Banka Transferi** seçip dekont yükler (ve ikinci bir kalemde **Nakit Ödeme** seçer).
  2. Kaydın `Onay Bekliyor` (`Awaiting Approval`) olduğunu doğrulayın.
  3. **Senaryo A (Ret):** Acente ret gerekçesi girerek reddeder → kaydın tekrar `Pending/Overdue` olduğunu doğrulayın.
  4. **Senaryo B (Onay):** Acente `Ödemeyi Onayla` tıklar → kaydın `Ödendi` (`Paid`) olduğunu ve kiracı bakiyesinin düştüğünü doğrulayın.
- **Beklenen Sonuç:** Hem banka dekontu hem nakit beyanları acente onayı olmadan `Paid` olmaz; onay sonrası bakiye anlık güncellenir.

### TC-07: Kurumlara Ödenen Faturalar ve Finansal Rapor Dışa Aktarma
- **Kapsam:** Ev Sahibi + Acente (`Mülk & Kira Yönetimi`)
- **İlgili Makale:** `/support/rent-utility-receipts`, `/support/agency-payments-commissions`
- **Test Adımları:**
  1. Kiraya dahil (`included in rent`) bir gider kalemini kurum ödemesi olarak işaretleyin.
  2. `Finans & Ödemeler > Rapor` sekmesini açın ve `Export / Share Report` butonunu test edin.
- **Beklenen Sonuç:** Tahsil edilen kira, kurum ödemeleri ve bakım giderleri raporda doğru toplanır ve paylaşılabilir.

### TC-08: Bakım Talebi Açma, Yürütme, Masraf Girişi ve Kiracı/Ev Sahibi Mahsup (`Tenant Offset`)
- **Kapsam:** Kiracı + Ev Sahibi + Acente (`Mülk & Kira Yönetimi`)
- **İlgili Makale:** `/support/maintenance-requests-mobile`, `/support/agency-maintenance-expenses`
- **Test Adımları:**
  1. Kiracı fotoğraflı bakım talebi açar; acente durumu `Pending → In Progress → Resolved` olarak günceller ve mesajlaşır.
  2. Kiracı veya acente onarım tutarını ve faturayı yükler.
  3. Kiracı (veya ev sahibi) **"Ben ödedim"** beyanında bulunur, faturayı ekler ve **Kiradan Mahsup Et (`Rent Offset`)** veya **Ayrı Ödeme** seçer.
  4. Acente inceleyip onaylar (veya reddeder).
- **Beklenen Sonuç:** Acente onayıyla mahsup seçildiyse `Tenant Offsets` altında mahsup kaydı/kiradan düşüm oluşur; aksi halde ilgili tarafa bakım borcu yansır.

---

## 2. Emlak Acentesi (Agency Panel) Senaryoları

### TC-09: Modüler Paket Seçimi, %20 Paket İndirimi ve Modül Bazlı Özellik Görünürlüğü
- **Kapsam:** Acente Paketleri (`portfolio_distribution` / `property_lease_management`)
- **İlgili Makale:** `/support/agency-packages-modules`
- **Test Adımları:**
  1. Yalnızca **Portföy & Dağıtım** aktif bir acente hesabıyla giriş yapın: İlanlar, CRM, XML, Vitrin ve Özel Alan Adı görünür; Managed Properties / Finans / Bakım kapalıdır.
  2. Yalnızca **Mülk & Kira Yönetimi** aktif hesapla giriş yapın: Managed Properties, Finans, Bakım görünür; İlanlar / XML / Vitrin kapalıdır.
  3. **Her iki modül** aktif hesapla giriş yapın: Tüm modüller + İlandan Mülk Yönetimine Devir (`Handover to PM`) + tüm Görev kaynakları açılır ve fiyatlamada %20 paket indirimi uygulanır.
- **Beklenen Sonuç:** Menü öğeleri, Görev kaynakları ve çapraz aksiyonlar aktif paket modüllerine birebir uyar.

### TC-10: Acente Kurulumu, Ekip Yönetimi ve Rol Bazlı Yetkilendirme
- **Kapsam:** Tüm Acente Paketleri (`core_agency`)
- **İlgili Makale:** `/support/agency-onboarding-team`
- **Test Adımları:**
  1. Ajans unvanı, PIB, MB, sicil numarası bilgilerini kaydedin.
  2. `Ekip Yönetimi` altından bir `Admin` ve bir `Agent` davet edin.
  3. `Agent` hesabıyla giriş yapıp yalnızca yetkili olduğu alanlara eriştiğini doğrulayın.
- **Beklenen Sonuç:** Roller doğru izole edilir; ajans sicil bilgileri EOP/AML çıktılarına otomatik yansır.

### TC-11: İlanlarım (Portföy) Oluşturma, Yayınlama ve Kiralandı → Managed Properties Devri
- **Kapsam:** `Portföy & Dağıtım` (+ Devir için `Mülk & Kira Yönetimi`)
- **İlgili Makale:** `/support/agency-listings-portfolio`
- **Test Adımları:**
  1. `Listings > Yeni İlan` ile kiralık bir ilan oluşturun ve fotoğrafları yükleyin.
  2. İlanı `Yayında` (Live) ↔ `Duraklatıldı` (Paused) yapıp filtre sayaçlarını doğrulayın.
  3. İlanı `Kiralandı` (Rented) olarak kapatın; iki modül de aktifse `Managed Properties'e Devret` seçeneğini işaretleyip onaylayın.
- **Beklenen Sonuç:** İlan durumu güncellenir ve bilgiler yeniden girilmeden `Managed Properties` altında yeni kayıt açılır.

### TC-12: Gelen Talepler & CRM Havuzları, WhatsApp İletişimi ve Hızlı Görev Atama
- **Kapsam:** `Portföy & Dağıtım`
- **İlgili Makale:** `/support/agency-leads-crm`
- **Test Adımları:**
  1. Acente vitrininden bir ilan için görüntüleme talebi gönderin.
  2. `Gelen Talepler & CRM` sekmesinde `Yeni` uyarısının belirdiğini doğrulayın.
  3. Talep kartından WhatsApp bağlantısını test edin, iç yorum ekleyin ve `Hızlı Görev Ata` ile bir danışmana görev oluşturun.
  4. Görev durumunu ve talep durumunu (`Converted`) güncelleyin.
- **Beklenen Sonuç:** Talep CRM'e anlık düşer, atanan görev hem talep kartında hem `Görevler` sekmesinde senkronize görünür.

### TC-13: XML Dağıtım & Portallar (Halo Oglasi, 4zida) ve Senkronizasyon Logları
- **Kapsam:** `Portföy & Dağıtım`
- **İlgili Makale:** `/support/agency-listings-xml-leads`
- **Test Adımları:**
  1. `XML Dağıtım & Portallar` sekmesinde Halo Oglasi ve 4zida kartlarının `Live` olduğunu doğrulayın.
  2. `URL Kopyala` ile feed URL'sini tarayıcıda açıp yalnızca `Yayında` olan ilanların XML'de yer aldığını kontrol edin.
  3. `Portal Logları` tablosunda son çekim zamanı ve ilan sayısını kontrol edin; talep üzerine bir portal için entegrasyon talebi formunu test edin.
- **Beklenen Sonuç:** XML geçerli formatta yalnızca yayındaki ilanları döndürür ve log tablosu güncellenir.

### TC-14: Acente Vitrini (`/agencija/[slug]`) ve 5 Dil Desteği
- **Kapsam:** `Portföy & Dağıtım`
- **İlgili Makale:** `/support/agency-storefront`
- **Test Adımları:**
  1. `/agencija/[slug]` sayfasını açın; logo, marka rengi ve yayındaki ilanları doğrulayın.
  2. Şehir/fiyat/işlem türü filtrelerini test edin ve dili değiştirin (`SR_LAT`, `SR_CYR`, `EN`, `TR`, `RU`).
  3. İlan detayından iletişim/görüntüleme formu gönderin.
- **Beklenen Sonuç:** Vitrin markalı ve 5 dilde çalışır; form gönderimi CRM'e düşer.

### TC-15: Acente & Vitrin Ayarları (Tema Çekme, Slug, Özel Alan Adı, White-Label)
- **Kapsam:** Tüm Acente Paketleri (Vitrin/Domain için `Portföy & Dağıtım`)
- **İlgili Makale:** `/support/agency-storefront-settings`
- **Test Adımları:**
  1. Logo yükleyin ve marka rengini değiştirin (veya web sitesinden otomatik tema çekmeyi test edin).
  2. Vitrin `slug` ve WhatsApp/Viber iletişim bilgilerini kaydedin.
  3. Özel Alan Adı (Custom Domain) girip DNS doğrulama (`Verify Domain`) durumunu test edin.
  4. Gönderilen davet e-postası ve mobil uygulama üst barında yeni logo/rengin göründüğünü doğrulayın.
- **Beklenen Sonuç:** Marka ayarları vitrin, e-postalar ve beyaz etiket uygulamaya tutarlı yansır.

### TC-16: Yönetilen Mülkler, Çoklu Malik Payları, Mal Sahibi Daveti ve Çevrimdışı Aktivasyon
- **Kapsam:** `Mülk & Kira Yönetimi`
- **İlgili Makale:** `/support/managed-properties-owners`
- **Test Adımları:**
  1. `Managed Properties > Edit Owner` ile kayıtlı müşteriden otomatik doldurma yapın; %50 + %50 iki ortak malik ve tapu/vekaletname PDF'i ekleyin.
  2. `(...) > Mal Sahibi Davetiyesi` penceresinde 5 dil önizlemesini kontrol edip davet e-postası gönderin; ev sahibi aynı e-posta ile kaydolup kabul etsin.
  3. İkinci bir mülkte **"Davetsiz Doğrudan Başlat"** (offline activation) akışını test edin.
- **Beklenen Sonuç:** Çoklu malik payları kaydedilir; davet kabulünde ev sahibi paneli açılır; çevrimdışı aktivasyonda davet beklemeden yönetim başlar.

### TC-17: Acente Önden Ödeme (`Agency Advance`), Borç Yansıtma ve Dekontla Kapanış
- **Kapsam:** `Mülk & Kira Yönetimi`
- **İlgili Makale:** `/support/agency-maintenance-expenses`
- **Test Adımları:**
  1. Bir bakım talebinde acente **"Acente Önden Ödedi"** seçer, tutarı ve faturayı yükler.
  2. **Senaryo A:** Sorumluluğu **Ev Sahibi** seçip kaydeder → ev sahibine bakım borcu oluşur.
  3. **Senaryo B:** Sorumluluğu **Kiracı** seçip kaydeder → kiracıya bakım borcu oluşur.
  4. Karşı taraf `Ödenmemiş Bakım` borcu için dekont yükler; acente dekontu inceleyip `Ödemeyi Onayla` ile kapatır.
- **Beklenen Sonuç:** Yansıtma tipine göre doğru tarafa borç oluşur, `Unpaid Maintenance` altında görünür ve dekont onayıyla `Paid` olur.

### TC-18: Görev Yönetimi (`Tasks`) ve Tüm Modüllerle Çapraz Bağlantı
- **Kapsam:** Tüm Acente Paketleri (Modüle Göre Dinamik)
- **İlgili Makale:** `/support/agency-tasks-workflow`
- **Test Adımları:**
  1. `Görevler` sekmesinden sırasıyla CRM, İlan, Yönetilen Mülk ve Bakım kaynaklı görevler oluşturun.
  2. Öncelik, son tarih ve danışman atayın; `Admin` vs `Agent` atama yetkisini test edin.
  3. CRM veya Bakım ekranından `Hızlı Görev Ata` ile görev açıp durumunu `todo → in_progress → done` yapın.
- **Beklenen Sonuç:** Görevler ilgili kaynak kaydına bağlı kalır; bakım görevleri aynı zamanda ilgili mülke bağlanır; aktif olmayan modüllerin kaynakları listede görünmez.

### TC-19: EOP (Evidencija o posredovanju) Kayıt ve Denetim Çıktısı
- **Kapsam:** Tüm Acente Paketleri (`core_agency`)
- **İlgili Makale:** `/support/eop-registry-compliance`
- **Test Adımları:**
  1. `Agency Panel > EOP > Yeni Kayıt` ile sözleşme no, tarih, müşteri (nalogodavac), mülk ve komisyon bilgilerini girin.
  2. Kronolojik sıra numarasını, arama/filtrelemeyi ve denetim dışa aktarımını doğrulayın.
- **Beklenen Sonuç:** EOP kaydı Sırbistan Aracılık Kanunu zorunlu alanlarıyla sıralı ve denetime hazır saklanır.

### TC-20: AML/KYC Müşteri Dosyası ve ZSPNFT Risk Motoru
- **Kapsam:** Tüm Acente Paketleri (`core_agency`)
- **İlgili Makale:** `/support/aml-kyc-risk-screening`
- **Test Adımları:**
  1. `Agency Panel > AML` sekmesinde gerçek ve tüzel kişi KYC profili oluşturun.
  2. PEP, ülke riski, işlem tutarı ve ödeme yöntemi kombinasyonlarıyla Düşük / Orta / Yüksek risk skorlarının hesaplandığını doğrulayın.
  3. Yüksek riskli senaryoda EDD belgelerini ekleyip zaman damgalı dosyayı arşivleyin.
- **Beklenen Sonuç:** Risk skoru anlık ve tutarlı hesaplanır, belgeler dosyada saklanır.

### TC-21: Bildirimler, Hatırlatmalar ve Şifre Sıfırlama Güvenliği
- **Kapsam:** Bireysel & Mobil/Web (`notifications` + `auth`)
- **İlgili Makale:** `/support/notifications-password-security`
- **Test Adımları:**
  1. Kira vadesi, fatura girişi, dekont onayı/reddi ve bakım güncellemesi sonrasında bildirim çanında (Notifications) kayıtların kronolojik listelendiğini doğrulayın.
  2. Giriş ekranından `Şifremi Unuttum` ile sıfırlama e-postası isteyin ve yeni şifre ile giriş yapın.
- **Beklenen Sonuç:** Tüm sistem olayları bildirim merkezine düşer; şifre sıfırlama bağlantısı güvenli şekilde şifreyi günceller.

### TC-22: Sözleşme Yenileme, Kiracı Çıkışı ve Depozito Mutabakatı
- **Kapsam:** Bireysel / Ev Sahibi + Kiracı (`lease` lifecycle)
- **İlgili Makale:** `/support/lease-renewal-move-out`
- **Test Adımları:**
  1. **Senaryo A (Yenileme):** Aktif sözleşmenin bitiş tarihini (+12 ay) ve güncel kira tutarını kaydedin → yeni dönem ödeme planının oluştuğunu doğrulayın.
  2. **Senaryo B (Çıkış):** Son ayın faturalarını ve depozito mutabakatını kapatıp sözleşmeyi sonlandırın; ardından yeni bir kiracı davet edin.
- **Beklenen Sonuç:** Mülk `Vacant` olur, eski kiracının geçmişi arşivde korunur ve yeni kiracıya asla gösterilmez.

### TC-23: Acente Hesap Ayarları, Stanomer Fatura PDF İndirme ve Şifre Değişimi
- **Kapsam:** Tüm Acente Paketleri (`AccountSettingsTab`)
- **İlgili Makale:** `/support/agency-account-billing`
- **Test Adımları:**
  1. `Agency Panel > Account Settings` sekmesinde aktif plan, aktif modüller ve sonraki fatura tarihini doğrulayın.
  2. `agency_invoices` tablosundan bir faturanın (`INV-2026-...`) PDF'ini indirin.
  3. Güvenlik bölümünden şifre değiştirme doğrulamasını (uzunluk ve eşleşme kontrolü) ve tek modüllü hesapta modül yükseltme talebini test edin.
- **Beklenen Sonuç:** Fatura PDF'i açılır, şifre başarıyla güncellenir, modül yükseltme talebi kaydedilir.

### TC-24: Acente Tavsiye Programı (Preporuka), QR Kod ve OTP İstatistik Paneli
- **Kapsam:** Tüm Acente Paketleri (`/agency-referral` & `/agency-stats`)
- **İlgili Makale:** `/support/agency-recommendation-qr-stats`
- **Test Adımları:**
  1. `/agency-referral` sayfasında ajans tavsiye kaydı oluşturup QR kod ve paylaşım bağlantısını indirin/kopyalayın.
  2. `/agency-stats` sayfasında ajans e-postasına gelen tek kullanımlık OTP kodu ile giriş yapın ve tavsiye/aktivasyon metriklerini doğrulayın.
- **Beklenen Sonuç:** QR kod ve bağlantı doğru üretilir; OTP doğrulaması olmadan istatistik verisi açılmaz.

### TC-25: Etkileşimli Demo Modül Seçimi, Doğrulama ve Acente Rehberi
- **Kapsam:** Acente Ön İzleme (`/agency-demo`, `/agency-demo/verify`, `/find-agency`)
- **İlgili Makale:** `/support/agency-demo-directory`
- **Test Adımları:**
  1. `/agency-demo` sayfasında tek modül ve çift modül seçerek Etkileşimli Demo başlatın; hiçbir modül seçilmediğinde doğrulama hatası verildiğini kontrol edin.
  2. E-posta doğrulamasını tamamlayıp demo verilerinin canlı veritabanını etkilemediğini doğrulayın.
  3. `/find-agency` (ve `/acente-bul`) rehberinde şehir filtresiyle acente vitrin bağlantısına geçişi test edin.
- **Beklenen Sonuç:** Seçilen modüllere göre demo oturumu açılır, acente rehberi doğru vitrin sayfasına yönlendirir.

### TC-26: Agency Dashboard, Dinamik Kurulum Çubuğu ve Kokpit Kartları
- **Kapsam:** Tüm Acente Paketleri (Modüle Göre Dinamik)
- **İlgili Makale:** `/support/agency-dashboard-cockpit`
- **Test Adımları:**
  1. `Home` (Ana Sayfa) sekmesinde kurulum ilerleme çubuğunun yalnızca aktif modüllere göre adım gösterdiğini doğrulayın.
  2. `Portföy & Dağıtım` kokpit kartına tıklayıp filtrelenmiş CRM ekranına geçişi test edin.
  3. `Mülk & Kira Yönetimi` 7 aksiyon kartından `Geciken Ödemeler`, `Girilmemiş Faturalar`, `Bekleyen Onaylar` ve `Boş Mülkler` kartlarına tıklayarak ilgili ekrana ön-filtrelenmiş geçişi doğrulayın.
- **Beklenen Sonuç:** Sayaçlar Finans ve Yönetilen Mülkler ekranlarıyla 1:1 eşleşir, her kart doğru filtreyle açılır.

### TC-27: Finans > Aksiyon Alınacaklar vs. Raporlar, Gelişmiş Filtreler ve Dışa Aktarma
- **Kapsam:** `Mülk & Kira Yönetimi` (`PaymentsTab`)
- **İlgili Makale:** `/support/agency-finance-reports-filters`
- **Test Adımları:**
  1. `Aksiyon Alınacaklar` altındaki 5 segmenti (`Pending Approvals`, `Unentered Bills`, `Overdue`, `Unpaid Maintenance`, `Tenant Offsets`) sırayla doğrulayın.
  2. `Raporlar` sekmesinde `Rent Collected`, `Bills Paid to Institutions`, `Maintenance Paid` ve `Maintenance Owed` toplamlarını doğrulayın.
  3. Mal sahibi, mülk, ödeme türü, dönem filtresi ile `Table / Grid` görünüm geçişini ve `Export / Share Report` çıktısını test edin.
- **Beklenen Sonuç:** Tüm segmentler ve filtreler tutarlı sonuç verir; dışa aktarılan rapor aktif filtreleri yansıtır.

### TC-28: Ev Detayında Toplu Ödendi İşaretleme (`Bulk Mark as Paid`)
- **Kapsam:** `Mülk & Kira Yönetimi` (`ManagedPropertiesTab`)
- **İlgili Makale:** `/support/property-detail-bulk-audit-relist`
- **Test Adımları:**
  1. Bir mülkün `Rent & Receipt History` sekmesinde aynı aydan 3 ödenmemiş kalem (örn. kira + Infostan + elektrik) seçin.
  2. Toplu Ödendi modalında ödeme yöntemi (`Bank Transfer` / `Cash` / `Card`), tarih, not ve tek ortak dekont yükleyip onaylayın.
- **Beklenen Sonuç:** Seçilen tüm kalemler tek işlemde `Paid` olur ve aynı dekont/not her kayda bağlanır.

### TC-29: Ev Detayında Aktivite Logları (`All / System / Manual`) ve Manuel Not Ekleme
- **Kapsam:** `Mülk & Kira Yönetimi` (`ManagedPropertiesTab`)
- **İlgili Makale:** `/support/property-detail-bulk-audit-relist`
- **Test Adımları:**
  1. Mülk detay çekmecesinde `Activity / Audit Log` sekmesini açın.
  2. Yeni bir manuel not (örn. anahtar teslimi / görüşme notu) ekleyip kaydedin.
  3. `All`, `System` ve `Manual` filtreleri arasında geçiş yaparak yalnızca ilgili kayıtların listelendiğini doğrulayın.
- **Beklenen Sonuç:** Manuel not tarih damgasıyla kaydedilir ve sistem olaylarından ayrıştırılarak filtrelenebilir.

### TC-30: Sözleşme Feshi, Tek Tıkla Yeniden İlana Çıkarma (`Re-List`) ve İkincil İletişim Kişileri
- **Kapsam:** `Mülk & Kira Yönetimi` (+ `Re-List` için `Portföy & Dağıtım`)
- **İlgili Makale:** `/support/property-detail-bulk-audit-relist`
- **Test Adımları:**
  1. Kiracı veya mal sahibi formuna bir **İkincil İletişim Kişisi** (`Secondary Contact`) ekleyip kaydedin.
  2. Aktif sözleşmede `Terminate Contract` akışını açıp `Re-List After Terminate` seçeneğini işaretleyin (veya işlem menüsünden `Re-List / Update in Portfolio` kullanın), yeni başlık/fiyat girip onaylayın.
- **Beklenen Sonuç:** Sözleşme sonlanır, mülk `Vacant` olur ve güncellenmiş fiyat/başlıkla doğrudan `Listings` modülünde yayınlanır.

---

## 3. Karşılaştırma & Kapatılan Boşluklar (Audit Özeti)

Makaleler ile gerçek test senaryoları ve mevcut Flutter testleri (`test/*.dart`) karşılaştırıldığında şu **4 boşluk** tespit edilip **5 dilde** makalelere işlendi:

| Tespit Edilen Boşluk | Kaynak Referans | Güncellenen Makale |
|---|---|---|
| Kiracı/Mal sahibi davette **aynı e-posta ile kayıt** zorunluluğu | `tenant_invite_email_flow_test.dart` | `/support/add-property-invite-tenant`, `/support/managed-properties-owners` |
| **Davetsiz Doğrudan Başlat** (çevrimdışı aktivasyon) akışı | `offline_activation_test.dart` | `/support/managed-properties-owners` |
| **Özel gider kalemleri** (aidat, otopark vb.) ve **Kayıtlı Müşteri otomatik doldurma + PDF belge** | `custom_expense_test.dart`, `agency_contact_autocomplete_test.dart` | `/support/rent-utility-receipts`, `/support/managed-properties-owners` |
| Bireysel mülk ekleme rehberinde yanlışlıkla kalan Agency `uiPath` yolu | `Support` vs `Agency Panel` ayrımı | `/support/add-property-invite-tenant` (`Home > + Add Property > Invite Tenant`) |
