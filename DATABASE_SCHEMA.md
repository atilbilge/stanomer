# Stanomer Veritabanı Tam Şema Dokümantasyonu (Supabase / PostgreSQL)

Bu doküman, Stanomer uygulamasının kullandığı tüm veritabanı yapısını (Tablolar, Sütunlar, Veri Tipleri, Kısıtlamalar, ENUM'lar, Görünümler, **Tüm Saklı Yordamların / RPC Fonksiyonlarının Tam Kodu**, Tetikleyiciler, Depolama Alanları ve RLS Güvenlik Politikaları) eksiksiz ve detaylı bir şekilde içermektedir.

> **Son Güncelleme: 2026-07-29 — B2B2C Acente (Agency) Desteği eklendi.**

---

## 1. Özel Veri Tipleri (ENUMs)

Veritabanında tanımlı özel ENUM tipleri:

### 1.1 `user_role`
Kullanıcının platformdaki ana rolünü belirler.
* `'landlord'`: Ev Sahibi
* `'tenant'`: Kiracı
* `'both'`: Hem Ev Sahibi hem Kiracı
* `'agency'`: **[YENİ]** Emlak Acentesi — B2B2C modeli için, mülkleri yönetir ve kiracılar ile ev sahipleri arasında aracılık yapar

### 1.2 `contract_status`
Kira sözleşmesinin mevcut durumunu temsil eder.
* `'pending'`: Davet edilmiş / onay bekliyor
* `'negotiating'`: Şartlar üzerinde çift taraflı pazarlık yapılıyor
* `'active'`: Onaylanmış ve yürürlükte
* `'rejected'`: Davet veya sözleşme reddedildi
* `'cancelled'`: Sözleşme iptal edildi
* `'terminated'`: Sözleşme vaktinden önce feshedildi
* `'expired'`: Sözleşme süresi doldu

### 1.3 `rent_payment_status`
Kira veya fatura ödeme kaleminin finansal durumunu gösterir.
* `'pending'`: Ödeme bekleniyor / Vadesi gelmedi veya ödenmedi
* `'declared'`: Kiracı ödemeyi yaptığını beyan etti (Dekont yüklendi/bildirildi)
* `'paid'`: Ev sahibi ödemeyi onayladı veya sistem 5 gün sonra otomatik onayladı
* `'overdue'`: Gecikmiş ödeme
* `'disputed'`: Ödemeye itiraz edildi (Ev sahibi beyanı reddetti)
* `'rejected'`: Ödeme reddedildi

### 1.4 `tax_type`
Sözleşme ve mülkteki vergi sorumluluk türünü temsil eder.
* `'included'`: Vergi kiraya dahildir
* `'excluded_tenant'`: Vergi kiraya dahil değildir (Kiracı öder)
* `'excluded_landlord'`: Vergi kiraya dahil değildir (Ev sahibi öder)

---

## 2. Veritabanı Tabloları (Tables) & RLS Politikaları

### 2.1 `profiles`
Kullanıcıların profil, kimlik ve rol bilgilerini saklar. `auth.users` ile Bire-Bir (1:1) ilişkilidir.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | - | **PK**, `REFERENCES auth.users(id) ON DELETE CASCADE` | Kullanıcı benzersiz kimliği |
| `email` | `TEXT` | YES | `NULL` | - | Kullanıcı e-posta adresi |
| `full_name` | `TEXT` | YES | `NULL` | - | Ad Soyad |
| `phone_number` | `TEXT` | YES | `NULL` | - | Telefon numarası |
| `avatar_url` | `TEXT` | YES | `NULL` | - | Profil fotoğrafı URL'si |
| `role` | `user_role` | YES | `'landlord'` | - | Kullanıcı ana rolü |
| `active_role` | `TEXT` | YES | `'landlord'` | - | Anlık aktif rol |
| `company_name` | `TEXT` | YES | `NULL` | - | **[YENİ]** Acente şirket adı (beyaz etiket branding) |
| `logo_url` | `TEXT` | YES | `NULL` | - | **[YENİ]** Acente logo URL'si |
| `color_scheme` | `JSONB` | YES | `'{}'::jsonb` | - | **[YENİ]** Acente renk şeması JSON (`primary`, `accent`, `brand_gold`, `bg_white`, `text_primary`, `border`) |
| `utm_source` | `TEXT` | YES | `NULL` | - | **[YENİ]** Pazarlama UTM kaynak bilgisi (örn. `google`, `facebook`) |
| `utm_medium` | `TEXT` | YES | `NULL` | - | **[YENİ]** Pazarlama UTM mecrası (örn. `cpc`, `email`) |
| `utm_campaign` | `TEXT` | YES | `NULL` | - | **[YENİ]** Pazarlama UTM kampanya adı (örn. `summer_promo`) |
| `referred_by_agency_code` | `TEXT` | YES | `NULL` | - | **[YENİ]** Kullanıcının bağlandığı acente referral kodu (örn. `agency_ref_axia-exclusive`) |
| `is_demo` | `BOOLEAN` | YES | `FALSE` | - | **[YENİ]** Sandbox/Demo acente hesabı mı |
| `demo_expires_at` | `TIMESTAMPTZ` | YES | `NULL` | - | **[YENİ]** Demo portföyünün 3 günlük silinme süresi (TTL) |
| `website_url` | `TEXT` | YES | `NULL` | - | **[YENİ]** Acente web sitesi URL'si (logo ve tema çekimi için) |
| `subscription_plan` | `TEXT` | YES | `'Property & Lease Management'` | - | **[YENİ]** Acente Stanomer paket adı (örn. `Property & Lease Management`, `Stanomer Professional Agency Suite`) |
| `subscription_status` | `TEXT` | YES | `'active'` | - | **[YENİ]** Abonelik durumu (`active`, `pending`, `past_due`, `cancelled`) |
| `active_modules` | `TEXT[]` | YES | `ARRAY['property_lease_management']` | - | **[YENİ]** Acenteye tahsis edilen aktif Stanomer çekirdek modülleri (`portfolio_distribution`, `property_lease_management`) |
| `monthly_fee` | `NUMERIC(10,2)` | YES | `0.00` | - | **[YENİ]** Acente aylık abonelik bedeli |
| `billing_currency` | `TEXT` | YES | `'EUR'` | - | **[YENİ]** Fatura para birimi |
| `next_billing_date` | `DATE` | YES | `NULL` | - | **[YENİ]** Sonraki fatura kesim tarihi |
| `registar_posrednika_no` | `TEXT` | YES | `NULL` | - | **[YENİ]** Sırbistan Emlak Aracıları Sicil No (*Registar posrednika*) |
| `pib` | `TEXT` | YES | `NULL` | - | **[YENİ]** Acente Vergi Kimlik Numarası (PIB) |
| `maticni_broj` | `TEXT` | YES | `NULL` | - | **[YENİ]** Acente Ticaret Sicil No (*Matični broj*) |
| `official_address` | `TEXT` | YES | `NULL` | - | **[YENİ]** Acente resmi sicil adresi (EOP & yasal çıktılar için) |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma zamanı |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncellenme zamanı |

#### RLS Politikaları (`public.profiles`)
* **`"Users can insert their own profile"`**: `FOR INSERT TO authenticated WITH CHECK (auth.uid() = id)`
* **`"Users can update their own profile"`**: `FOR UPDATE TO authenticated USING (auth.uid() = id)`
* **`"Authenticated users can see all profiles"`**: `FOR SELECT TO authenticated USING (true)`

---

### 2.2 `properties`
Ev sahiplerinin kaydettiği mülk (konut/daire) verilerini tutar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Mülk benzersiz kimliği |
| `landlord_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Ev sahibi kullanıcı ID (acente eklediğinde sahiplik devredilene kadar NULL olabilir) |
| `tenant_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Aktif kiracı kullanıcı ID |
| `agency_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE SET NULL` | **[YENİ]** Mülkü yöneten acente kullanıcı ID |
| `landlord_name` | `TEXT` | YES | `NULL` | - | **[YENİ]** Ev sahibinin adı soyadı (acente girişli) |
| `landlord_phone` | `TEXT` | YES | `NULL` | - | **[YENİ]** Ev sahibinin telefon numarası |
| `landlord_email` | `TEXT` | YES | `NULL` | - | **[YENİ]** Ev sahibinin e-posta adresi |
| `city` | `TEXT` | YES | `NULL` | - | **[YENİ]** Mülkün bulunduğu şehir (ör. İstanbul, Belgrad) |
| `title` | `TEXT` | **NO** | - | - | Mülk adı / başlığı |
| `address` | `TEXT` | **NO** | - | - | Mülk açık adresi |
| `default_monthly_rent` | `NUMERIC` | YES | `NULL` | - | Şablon varsayılan kira tutarı |
| `default_deposit_amount` | `NUMERIC` | YES | `NULL` | - | Şablon varsayılan depozito |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Para birimi (`EUR`, `RSD`, `USD`, vb.) |
| `default_due_day` | `INTEGER` | YES | `1` | `CHECK (due_day >= 1 AND due_day <= 31)` | Varsayılan aylık son ödeme günü |
| `expenses_template` | `JSONB` | YES | `'[]'::jsonb` | - | Şablon yan gider kalemleri |
| `is_detailed` | `BOOLEAN` | YES | `FALSE` | - | **[YENİ]** Detaylı ilan/mülk girişi yapıldı mı |
| `property_type` | `TEXT` | YES | `'apartment'` | - | **[YENİ]** Mülk tipi (`apartment`, `house`, `commercial`, `garage`) |
| `unit_number` | `TEXT` | YES | `NULL` | - | **[YENİ]** Daire / Birim kapı numarası (ör. 4, 12B) |
| `room_count` | `TEXT` | YES | `NULL` | - | **[YENİ]** Oda sayısı / Struktura (`studio`, `1.0`, `1.5`, `2.0`, `2.5`, `3.0`, `3.5`, `4.0`, `5.0+`) |
| `area_sqm` | `NUMERIC` | YES | `NULL` | - | **[YENİ]** Alan m² (Površina) |
| `floor` | `TEXT` | YES | `NULL` | - | **[YENİ]** Bulunduğu kat (`bodrum`, `suteren`, `prizemlje`, `1`, `2`, `3`, `4+` vb.) |
| `total_floors` | `INTEGER` | YES | `NULL` | - | **[YENİ]** Binadaki toplam kat sayısı |
| `furnishing` | `TEXT` | YES | `NULL` | - | **[YENİ]** Eşya durumu (`furnished`, `semi_furnished`, `unfurnished`) |
| `heating_type` | `TEXT` | YES | `NULL` | - | **[YENİ]** Isınma tipi (`cg`, `eg`, `gas`, `underfloor`, `ta`, `other`) |
| `amenities` | `JSONB` | YES | `'[]'::jsonb` | - | **[YENİ]** Öne çıkan olanaklar (`pets_allowed`, `elevator`, `balcony`, `parking`, `storage`) |
| `description` | `TEXT` | YES | `NULL` | - | **[YENİ]** Detaylı mülk / ilan açıklaması |
| `last_listing_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES listings(id) ON DELETE SET NULL` | **[YENİ]** Mülkün bağlandığı en son ilan (tahliyede tek tıkla yeniden ilana çıkmak için) |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Kayıt tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Son güncelleme tarihi |

#### RLS Politikaları (`public.properties`)
* **`landlord_select_properties`**: `FOR SELECT TO authenticated USING (landlord_id = auth.uid())`
* **`tenant_select_properties`**: `FOR SELECT TO authenticated USING (tenant_id = auth.uid())`
* **`tenant_view_invited_properties`**: `FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM invitations i WHERE i.property_id = properties.id AND LOWER(i.invitee_email) = LOWER(auth.jwt()->>'email')))`
* **`landlord_update_properties`**: `FOR UPDATE TO authenticated USING (landlord_id = auth.uid())`
* **`tenant_join_property`**: `FOR UPDATE TO authenticated USING (tenant_id IS NULL) WITH CHECK (tenant_id = auth.uid())`
* **`tenant_leave_property`**: `FOR UPDATE TO authenticated USING (tenant_id = auth.uid()) WITH CHECK (tenant_id IS NULL)`

---

### 2.2.1 `listings`
Acentelerin dış portallara (4zida.rs, Halo Oglasi, Sasomange, Nekretnine.rs) XML feed ile dağıtılan ve vitrinde sergilenen **halka açık satılık/kiralık emlak ilanlarını** (daire, müstakil ev, arsa/arazi, işyeri, garaj) tutar. Kira yönetimi (`public.properties`) tablosundan tamamen izoledir.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | İlan benzersiz kimliği |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | İlanın ait olduğu acente kullanıcı ID |
| `directory_agency_id` | `BIGINT` | YES | `NULL` | **FK** `REFERENCES agencies(id) ON DELETE SET NULL` | Rehberdeki acente kaydı bağlantısı |
| `managed_property_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES properties(id) ON DELETE SET NULL` | Kiralandığında eşleştiği iç yönetim mülk ID'si |
| `external_ref` | `TEXT` | YES | `NULL` | - | Acentenin dahili ilan referans kodu (örn: `BG-2041`) |
| `title` | `TEXT` | **NO** | - | - | İlan başlığı (Sırpça) |
| `description` | `TEXT` | YES | `NULL` | - | Detaylı açıklama metni |
| `transaction_type` | `TEXT` | **NO** | `'izdavanje'` | `CHECK (transaction_type IN ('izdavanje', 'prodaja'))` | İşlem tipi (`izdavanje` [kiralık], `prodaja` [satılık]) |
| `property_type` | `TEXT` | **NO** | `'apartment'` | - | İlan/mülk tipi (`apartment`, `house`, `commercial`, `land`, `garage`) |
| `price` | `NUMERIC(12,2)` | **NO** | `0` | - | İlan satış veya kira fiyatı |
| `deposit_amount` | `NUMERIC(12,2)` | YES | `NULL` | - | Depozito tutarı |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Para birimi (`EUR`, `RSD`) |
| `area_sqm` | `NUMERIC(10,2)` | YES | `NULL` | - | Metrekare (`m²`) |
| `room_count` | `TEXT` | YES | `NULL` | - | Oda yapısı (`studio`, `1.0`, `1.5`, `2.0`, `2.5`, `3.0`, `3.5`, `4.0`, `5.0+`) |
| `floor` | `TEXT` | YES | `NULL` | - | Bulunduğu kat |
| `total_floors` | `INTEGER` | YES | `NULL` | - | Binadaki toplam kat sayısı |
| `heating_type` | `TEXT` | YES | `NULL` | - | Isıtma tipi (`cg`, `eg`, `gas`, `underfloor`, `ta`, `klima`) |
| `condition` | `TEXT` | YES | `NULL` | - | Bina/mülk durumu (`novogradnja`, `renovirano`, `lux`, `izvorno`, `u_izgradnji`) |
| `furnishing` | `TEXT` | YES | `NULL` | - | Eşya durumu (`furnished`, `semi_furnished`, `unfurnished`) |
| `city` | `TEXT` | **NO** | `'Beograd'` | - | Şehir (`Beograd`, `Novi Sad`, `Niš`, vb.) |
| `municipality` | `TEXT` | YES | `NULL` | - | Sırbistan Opština (`Vračar`, `Novi Beograd`, vb.) |
| `neighborhood` | `TEXT` | YES | `NULL` | - | Sırbistan Naselje / Mikrolokacija (`Dorćol`, `Crveni Krst`, vb.) |
| `address` | `TEXT` | YES | `NULL` | - | Sokak ve kapı numarası |
| `latitude` | `NUMERIC(10,7)` | YES | `NULL` | - | Harita enlem koordinatı |
| `longitude` | `NUMERIC(10,7)` | YES | `NULL` | - | Harita boylam koordinatı |
| `amenities` | `JSONB` | **NO** | `'[]'::jsonb` | - | Özellikler (`elevator`, `balcony`, `parking`, `storage`, `pets_allowed`) |
| `is_published` | `BOOLEAN` | **NO** | `TRUE` | - | İlanın dış portallarda (XML) ve vitrinde yayında olup olmadığı |
| `listing_status` | `TEXT` | **NO** | `'active'` | `CHECK (listing_status IN ('active', 'reserved', 'rented', 'sold', 'archived'))` | **[YENİ]** İlan yaşam döngüsü aşaması |
| `closed_at` | `TIMESTAMPTZ` | YES | `NULL` | - | **[YENİ]** Kiralama / Satış kapanış tarihi |
| `closing_price` | `NUMERIC(12,2)` | YES | `NULL` | - | **[YENİ]** Kapanış kira veya satış bedeli |
| `closing_notes` | `TEXT` | YES | `NULL` | - | **[YENİ]** Kapanış notları ve detayları |
| `closing_contract_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES contracts(id) ON DELETE SET NULL` | **[YENİ]** Kiralama sonucu bağlanan resmi kontrat ID |
| `published_portals` | `JSONB` | **NO** | `'["stanomer", "4zida", "halooglasi", "sasomange", "nekretnine"]'::jsonb` | - | İlanın yayınlanacağı hedef portallar |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Son güncelleme tarihi |

#### RLS Politikaları (`public.listings`)
* **`public_select_published_listings`**: `FOR SELECT TO public USING (is_published = TRUE)`
* **`agency_select_own_listings`**: `FOR SELECT TO authenticated USING (agency_id = auth.uid())`
* **`agency_insert_own_listings`**: `FOR INSERT TO authenticated WITH CHECK (agency_id = auth.uid())`
* **`agency_update_own_listings`**: `FOR UPDATE TO authenticated USING (agency_id = auth.uid()) WITH CHECK (agency_id = auth.uid())`
* **`agency_delete_own_listings`**: `FOR DELETE TO authenticated USING (agency_id = auth.uid())`

---

### 2.2.2 `listing_images`
`listings` tablosundaki ilanlara ait sıralı fotoğrafları saklar (`1:N` ilişki).

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Fotoğraf benzersiz kimliği |
| `listing_id` | `UUID` | **NO** | - | **FK** `REFERENCES listings(id) ON DELETE CASCADE` | İlgili ilan ID |
| `url` | `TEXT` | **NO** | - | - | Supabase Storage (`property-photos`) veya CDN üzerindeki resim URL'si |
| `order_index` | `INTEGER` | **NO** | `0` | - | Sıralama indeksi (`0, 1, 2...`) |
| `is_cover` | `BOOLEAN` | **NO** | `FALSE` | - | Kapak fotoğrafı mı? |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma tarihi |

#### RLS Politikaları (`public.listing_images`)
* **`public_view_published_listing_images`**: `FOR SELECT TO public USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_images.listing_id AND l.is_published = TRUE))`
* **`agency_view_own_listing_images`**: `FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_images.listing_id AND (l.agency_id = auth.uid() OR l.is_published = TRUE)))`
* **`agency_manage_own_listing_images`**: `FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_images.listing_id AND l.agency_id = auth.uid()))`

---

### 2.2.3 `agency_leads`
Acentenin vitrin web sitesinden (`/agencija/[slug]`) gelen müşteri başvurularını, mülk sahibi portföy bırakma taleplerini ve yer görme / randevu isteklerini saklayan CRM tablosu.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Talep benzersiz kimliği |
| `agency_id` | `TEXT` | **NO** | - | - | Acente profile_id veya dizin ID |
| `lead_type` | `TEXT` | **NO** | `'owner_consignment'` | `CHECK (lead_type IN ('owner_consignment', 'viewing_request', 'general_inquiry'))` | Talep türü |
| `status` | `TEXT` | **NO** | `'new'` | `CHECK (status IN ('new', 'contacted', 'viewing_scheduled', 'converted', 'archived'))` | CRM aşama durumu |
| `client_name` | `TEXT` | **NO** | - | - | Başvuru sahibinin adı soyadı |
| `client_phone` | `TEXT` | **NO** | - | - | Telefon numarası |
| `client_email` | `TEXT` | YES | `NULL` | - | E-posta adresi |
| `transaction_type`| `TEXT` | YES | `'prodaja'` | `CHECK (transaction_type IN ('prodaja', 'izdavanje'))` | Satılık / Kiralık |
| `property_type` | `TEXT` | YES | `'apartment'` | - | Gayrimenkul tipi |
| `location` | `TEXT` | YES | `NULL` | - | İlçe / Semt / Açık Konum |
| `area_sqm` | `NUMERIC(10,2)`| YES | `NULL` | - | Yüzölçümü (m²) |
| `expected_price`| `NUMERIC(12,2)`| YES | `NULL` | - | Beklenen fiyat |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Para birimi |
| `notes` | `TEXT` | YES | `NULL` | - | Müşterinin bıraktığı not veya istek |
| `listing_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES listings(id) ON DELETE SET NULL` | İlgili ilan ID (varsa) |
| `listing_title` | `TEXT` | YES | `NULL` | - | İlgili ilan başlığı |
| `agent_notes` | `TEXT` | YES | `NULL` | - | Acentenin iç takip / CRM notu |
| `comments` | `JSONB` | **NO** | `'[]'::jsonb` | - | Zaman damgalı danışman yorumları ve geçmişi (`LeadComment[]`) |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncellenme tarihi |

#### RLS Politikaları (`public.agency_leads`)
* **`allow_anon_insert_agency_leads`**: `FOR INSERT TO anon, authenticated WITH CHECK (true)` (Vitrin ziyaretçilerinin talep bırakabilmesi için)
* **`allow_agency_select_leads`**: `FOR SELECT TO authenticated USING (agency_id = auth.uid()::text OR agency_id = 'demo')`
* **`allow_agency_update_leads`**: `FOR UPDATE TO authenticated USING (agency_id = auth.uid()::text OR agency_id = 'demo')`
* **`allow_agency_delete_leads`**: `FOR DELETE TO authenticated USING (agency_id = auth.uid()::text OR agency_id = 'demo')`

---

### 2.2.4 `portal_feed_logs`
Çoklu portal XML senkronizasyonunda portalların (4zida.rs, Halo Oglasi, Sasomange, Nekretnine.rs) crawler isteklerini, IP adreslerini, teslim edilen ilan adetlerini ve HTTP yanıt sürelerini saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Log benzersiz kimliği |
| `agency_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Acente profil kimliği |
| `directory_agency_id`| `BIGINT` | YES | `NULL` | **FK** `REFERENCES agencies(id) ON DELETE SET NULL` | Dizin acente kimliği (varsa) |
| `portal` | `TEXT` | **NO** | - | - | Hedef portal (`4zida`, `halooglasi`, `sasomange`, `nekretnine`) |
| `ip_address` | `TEXT` | YES | `NULL` | - | Botun bağlandığı IP adresi |
| `user_agent` | `TEXT` | YES | `NULL` | - | Botun User-Agent başlığı |
| `listing_count` | `INTEGER` | **NO** | `0` | - | Yanıtta teslim edilen ilan sayısı |
| `status_code` | `INTEGER` | **NO** | `200` | - | HTTP durum kodu |
| `duration_ms` | `INTEGER` | YES | `NULL` | - | Yanıt üretim süresi (milisaniye) |
| `error_message` | `TEXT` | YES | `NULL` | - | Varsa hata mesajı |
| `created_at` | `TIMESTAMPTZ`| **NO** | `now()` | - | Çekilme zamanı |

#### RLS Politikaları (`public.portal_feed_logs`)
* **`allow_insert_portal_feed_logs`**: `FOR INSERT TO public WITH CHECK (true)` (Edge API'den log kaydı için)
* **`agency_view_own_portal_feed_logs`**: `FOR SELECT TO authenticated USING (agency_id = auth.uid())` (Acentenin kendi senkronizasyon geçmişini görebilmesi için)

---

### 2.2.5 `portal_integration_requests`
Acentelerin henüz tam açık olmayan veya acente doğrulaması talep eden portallar (Nekretnine.rs, Sasomange vb.) için ücretsiz konsiyerj entegrasyon taleplerini toplar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Talep ID |
| `agency_id` | `TEXT` | **NO** | - | `idx_portal_int_req_agency_id` | Acente ID |
| `agency_name` | `TEXT` | **NO** | - | - | Acente Adı |
| `portal_name` | `TEXT` | **NO** | - | `idx_portal_int_req_portal` | Talep edilen portal (Nekretnine.rs, Sasomange vb.) |
| `contact_phone` | `TEXT` | YES | `NULL` | - | İletişim Telefonu / Viber |
| `contact_email` | `TEXT` | YES | `NULL` | - | İletişim E-postası |
| `portal_account_ref` | `TEXT` | YES | `NULL` | - | Portaldaki kullanıcı adı veya acente hesap numarası |
| `notes` | `TEXT` | YES | `NULL` | - | Varsa ek notlar |
| `status` | `TEXT` | **NO** | `'pending'` | `idx_portal_int_req_status` | Durum (`pending`, `contacted`, `activated`, `rejected`) |
| `created_at` | `TIMESTAMPTZ`| **NO** | `now()` | - | Oluşturulma tarihi |
| `updated_at` | `TIMESTAMPTZ`| **NO** | `now()` | - | Güncelleme tarihi |

#### RLS Politikaları (`public.portal_integration_requests`)
* **`Agencies can insert integration requests`**: `FOR INSERT TO public WITH CHECK (true)`
* **`Agencies can view their own integration requests`**: `FOR SELECT TO public USING (auth.uid()::text = agency_id OR agency_id = 'demo' OR auth.role() = 'service_role')`

---

### 2.2.6 `agency_demo_sessions`
Acentelerin "Demo Panelini Aç" butonuna basarak kişisel bilgilerini (acente adı, e-posta, telefon) girdiklerinde oluşturulan süreli (48 saat) ve kişiselleştirilmiş demo sandbox oturumlarını ve sihirli bağlantılarını (magic link) yönetir.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Oturum ID |
| `token` | `TEXT` | **NO** | - | **UNIQUE**, `idx_agency_demo_sessions_token` | Güvenli erişim ve magic link belirteci |
| `agency_name` | `TEXT` | **NO** | - | - | Acentenin girdiği şirket adı |
| `email` | `TEXT` | **NO** | - | `idx_agency_demo_sessions_email` | Acente e-posta adresi |
| `phone` | `TEXT` | YES | `NULL` | - | İletişim telefonu |
| `city` | `TEXT` | YES | `'Beograd'` | - | Acentenin faaliyet şehri |
| `expires_at` | `TIMESTAMPTZ`| **NO** | - | - | Oturum sona erme zamanı (Oluşturulma + 48 saat) |
| `last_accessed_at` | `TIMESTAMPTZ`| YES | `now()` | - | Son erişim zamanı |
| `created_at` | `TIMESTAMPTZ`| **NO** | `now()` | - | Oturum oluşturulma tarihi |

#### RLS Politikaları (`public.agency_demo_sessions`)
* **`agency_demo_sessions_public_insert`**: `FOR INSERT TO public WITH CHECK (true)`
* **`agency_demo_sessions_public_select`**: `FOR SELECT TO public USING (true)`
* **`agency_demo_sessions_public_update`**: `FOR UPDATE TO public USING (true)`

### 2.2.7 `agency_demo_consents`
Sırbistan Kişisel Verileri Koruma Kanunu (ZZPL) ve genel veri uyumluluğu kapsamında acente demo sandbox başlatma sürecinde verilen pazarlama/iletişim rızalarını, metin anahtarlarını, versiyonunu ve gösterilen dili zaman damgalı olarak denetlenebilir şekilde saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Kayıt ID |
| `email` | `TEXT` | **NO** | - | `idx_agency_demo_consents_email` | Acente e-posta adresi |
| `agency_name` | `TEXT` | **NO** | - | - | Acentenin şirket adı |
| `phone` | `TEXT` | YES | `NULL` | - | İletişim telefonu |
| `city` | `TEXT` | YES | `NULL` | - | Faaliyet şehri |
| `marketing_consent` | `BOOLEAN` | **NO** | `FALSE` | - | Pazarlama iletişimi onayı verildi mi |
| `consent_text_key` | `TEXT` | **NO** | `'consent.marketing'` | - | Gösterilen rıza metni anahtarı |
| `consent_text_version` | `TEXT` | **NO** | `'v1.0'` | - | Rıza metni sürümü |
| `shown_locale` | `TEXT` | **NO** | `'sr'` | - | Rıza anında aktif olan dil/locale |
| `ip_address` | `TEXT` | YES | `NULL` | - | İstemci IP adresi |
| `user_agent` | `TEXT` | YES | `NULL` | - | İstemci tarayıcı bilgisi |
| `created_at` | `TIMESTAMPTZ`| **NO** | `now()` | `idx_agency_demo_consents_created_at` | Rıza zaman damgası |

#### RLS Politikaları (`public.agency_demo_consents`)
* **`agency_demo_consents_public_insert`**: `FOR INSERT TO public WITH CHECK (true)`
* **`agency_demo_consents_authenticated_select`**: `FOR SELECT TO authenticated USING (true)`

### 2.2.8 `agency_invoices`
Stanomer platformunun emlak acentelerine kestiği resmi aylık hizmet bedeli faturaları, tahsilat makbuzları ve ödeme kayıtlarıdır.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Fatura benzersiz kimliği |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Faturanın ait olduğu acente |
| `invoice_number` | `TEXT` | **NO** | - | `agency_invoices_status_idx` | Resmi fatura seri no (örn. `INV-2026-011`) |
| `period` | `TEXT` | **NO** | - | - | Hizmet dönemi (örn. `Novembar 2026` / `11/2026`) |
| `amount` | `NUMERIC(10,2)` | **NO** | `0.00` | - | Fatura tutarı |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Fatura para birimi |
| `status` | `TEXT` | **NO** | `'paid'` | - | Fatura durumu (`paid`, `pending`, `overdue`) |
| `due_date` | `DATE` | YES | `NULL` | - | Son ödeme / vade tarihi |
| `paid_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Ödemenin tahsil edildiği zaman |
| `pdf_url` | `TEXT` | YES | `NULL` | - | Fatura resmi PDF/makbuz indirme bağlantısı |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Kayıt oluşturulma zamanı |

#### RLS Politikaları (`public.agency_invoices`)
* **`agency_invoices_select_policy`**: `FOR SELECT TO authenticated USING (agency_id = auth.uid() OR auth.role() = 'service_role')`
* **`agency_invoices_admin_all_policy`**: `FOR ALL TO service_role USING (true) WITH CHECK (true)`



---

### 2.3 `contracts`
Mülke bağlı ev sahibi ve kiracı arasındaki kira sözleşmelerini tutar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Sözleşme ID |
| `property_id` | `UUID` | **NO** | - | **FK** `REFERENCES properties(id) ON DELETE CASCADE` | İlgili mülk ID |
| `landlord_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id)` | Ev sahibi ID |
| `tenant_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Kiracı ID |
| `agency_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE SET NULL` | **[YENİ]** Sözleşmeyi yöneten acente ID |
| `invitee_email` | `TEXT` | YES | `NULL` | - | Davet edilen kiracı e-postası |
| `inviter_name` | `TEXT` | YES | `NULL` | - | Davet eden ev sahibi/acente adı |
| `token` | `TEXT` | YES | `NULL` | - | Davet/Sözleşme erişim tokeni |
| `deposit_currency` | `TEXT` | YES | `'EUR'` | - | Depozito para birimi |
| `tenant_feedback` | `TEXT` | YES | `NULL` | - | Kiracı geri bildirimi / revizyon notu |
| `status` | `contract_status` | **NO** | `'pending'` | - | Sözleşme durumu |
| `monthly_rent` | `NUMERIC` | **NO** | - | - | Aylık kira tutarı |
| `deposit_amount` | `NUMERIC` | YES | `0` | - | Depozito tutarı |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Para birimi |
| `due_day` | `INTEGER` | **NO** | `1` | `CHECK (due_day >= 1 AND due_day <= 31)` | Aylık son ödeme günü |
| `start_date` | `DATE` | **NO** | - | - | Başlangıç tarihi |
| `end_date` | `DATE` | **NO** | - | - | Bitiş tarihi |
| `expenses_config` | `JSONB` | YES | `'[]'::jsonb` | - | Sözleşmeye bağlı ödeme ve gider dağılımları |
| `contract_url` | `TEXT` | YES | `NULL` | - | Sözleşme PDF belge adresi |
| `additional_documents` | `JSONB` | YES | `'[]'::jsonb` | - | Ek belgeler URL listesi |
| `proposed_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Değişiklik teklif eden |
| `proposed_changes` | `JSONB` | YES | `NULL` | - | Müzakere aşamasındaki teklifler |
| `termination_requested_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Erken fesih isteyen kullanıcı |
| `termination_date` | `DATE` | YES | `NULL` | - | Talep edilen fesih tarihi |
| `termination_reason` | `TEXT` | YES | `NULL` | - | Fesih gerekçesi |
| `termination_approved` | `BOOLEAN` | YES | `FALSE` | - | Fesih karşı tarafça onaylandı mı? |
| `tax_type` | `tax_type` | YES | `'included'` | - | Vergi tipi |
| `tenant_name` | `TEXT` | YES | `NULL` | - | Kiracının Adı & Soyadı |
| `tenant_id_number` | `TEXT` | YES | `NULL` | - | Kiracı Kimlik / Pasaport / JMBG No |
| `tenant_phone` | `TEXT` | YES | `NULL` | - | Kiracı iletişim telefonu |
| `tenant_notes` | `TEXT` | YES | `NULL` | - | Kiracıya ilişkin özel notlar |
| `tenant_id_document_url` | `TEXT` | YES | `NULL` | - | Kiracı kimlik fotokopisi URL |
| `tenant_secondary_contacts` | `JSONB` | YES | `'[]'::jsonb` | - | Kiracı ek iletişim kişileri (asistan, PR, aile vb.) |
| `source_listing_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES listings(id) ON DELETE SET NULL` | **[YENİ]** Sözleşmenin türetildiği kaynak portföy ilanı |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncellenme tarihi |

#### Tetikleyici (Trigger)
* **`set_contracts_updated_at`**: `BEFORE UPDATE ON contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()`

#### RLS Politikaları (`public.contracts`)
* **`contracts_select_policy`**: `FOR SELECT TO authenticated USING (landlord_id = auth.uid() OR tenant_id = auth.uid() OR agency_id = auth.uid() OR public.is_agency_of_property(property_id, auth.uid()) OR (invitee_email IS NOT NULL AND LOWER(invitee_email) = LOWER(COALESCE(auth.jwt()->>'email', ''))))`
* **`contracts_insert_policy`**: `FOR INSERT TO authenticated WITH CHECK (landlord_id = auth.uid() OR agency_id = auth.uid() OR public.is_agency_of_property(property_id, auth.uid()))`
* **`contracts_update_policy`**: `FOR UPDATE TO authenticated USING (landlord_id = auth.uid() OR agency_id = auth.uid() OR public.is_agency_of_property(property_id, auth.uid()) OR tenant_id = auth.uid() OR tenant_id IS NULL OR (invitee_email IS NOT NULL AND LOWER(invitee_email) = LOWER(COALESCE(auth.jwt()->>'email', ''))))`
* **`contracts_delete_policy`**: `FOR DELETE TO authenticated USING (landlord_id = auth.uid() OR agency_id = auth.uid() OR public.is_agency_of_property(property_id, auth.uid()))`

> **Not:** Eski politikalar (`landlord_manage_contracts`, `tenant_view_update_contracts`, `tenant_respond_contract`) kaldırıldı ve acente desteği ile yeniden yazıldı.

---

### 2.4 `rent_payments`
Aylık kira ve bina/fatura ödeme kalemlerini saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Ödeme kaydı ID |
| `property_id` | `UUID` | **NO** | - | **FK** `REFERENCES properties(id) ON DELETE CASCADE` | Mülk ID |
| `contract_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES contracts(id) ON DELETE CASCADE` | Sözleşme ID |
| `tenant_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Kiracı ID |
| `title` | `TEXT` | **NO** | `'Kira'` | - | Kalem adı (`'Kira'`, `'İnternet'`, vb.) |
| `amount` | `NUMERIC` | **NO** | - | - | Tutar |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Para birimi |
| `due_date` | `DATE` | **NO** | - | - | Son ödeme tarihi |
| `declared_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Kiracının ödedim beyan tarihi |
| `paid_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Ev sahibinin ödemeyi onayladığı tarih |
| `status` | `rent_payment_status`| **NO** | `'pending'` | - | Ödeme durumu |
| `payment_method` | `TEXT` | YES | `'bank_transfer'` | `CHECK (payment_method IN ('cash', 'bank_transfer'))` | Ödeme yöntemi (`'cash'` veya `'bank_transfer'`) |
| `receiver_type` | `TEXT` | **NO** | `'owner'` | - | Alıcı türü (`'owner'`, `'third_party'`) |
| `receipt_url` | `TEXT` | YES | `NULL` | - | Ödeme dekontu URL |
| `invoice_url` | `TEXT` | YES | `NULL` | - | Fatura belgesi URL |
| `owner_note` | `TEXT` | YES | `NULL` | - | Notlar |
| `dispute_reason` | `TEXT` | YES | `NULL` | - | Ödeme itiraz nedeni |
| `disputed_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | İtiraz eden kullanıcı |
| `linked_charge_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES maintenance_charges(id) ON DELETE SET NULL` | Mahsup edilen bakım masrafı ID |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Kayıt tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncelleme tarihi |

#### Unique Kısıtlaması
* `rent_payments_contract_due_date_title_key`: `UNIQUE NULLS NOT DISTINCT (contract_id, due_date, title)`

#### RLS Politikaları (`public.rent_payments`)
* **`Users can view rent payments`**: `FOR SELECT TO authenticated USING (landlord_id = auth.uid() OR tenant_id = auth.uid() OR agency_id = auth.uid() OR public.is_agency_of_property(property_id, auth.uid()) OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = rent_payments.property_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid() OR p.agency_id = auth.uid())))`
* **`Landlords and tenants can update rent payments`**: `FOR UPDATE TO authenticated USING (landlord_id = auth.uid() OR tenant_id = auth.uid() OR agency_id = auth.uid() OR public.is_agency_of_property(property_id, auth.uid()) OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = rent_payments.property_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid() OR p.agency_id = auth.uid())))`
* **`Landlords and agencies can insert rent payments`**: `FOR INSERT TO authenticated WITH CHECK (landlord_id = auth.uid() OR agency_id = auth.uid() OR public.is_agency_of_property(property_id, auth.uid()) OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = rent_payments.property_id AND (p.landlord_id = auth.uid() OR p.agency_id = auth.uid())))`

---

### 2.5 `maintenance_requests`
Bakım ve arıza bildirimlerini saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Talep ID |
| `ticket_number` | `TEXT` | YES | `'MR-' || LPAD(nextval('public.maintenance_ticket_number_seq')::TEXT, 5, '0')` | `UNIQUE` | Sıralı bilet/takip numarası (örn: MR-10001) |
| `property_id` | `UUID` | **NO** | - | **FK** `REFERENCES properties(id) ON DELETE CASCADE` | Mülk ID |
| `contract_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES contracts(id) ON DELETE SET NULL` | İlgili sözleşme ID |
| `reporter_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id)` | Bildiren kullanıcı ID |
| `title` | `TEXT` | **NO** | - | - | Arıza başlığı |
| `description` | `TEXT` | YES | `NULL` | - | Arıza detaylı açıklaması |
| `category` | `TEXT` | **NO** | `'other'` | - | Arıza kategorisi (`plumbing`, `electrical`, `heating`, vb.) |
| `priority` | `TEXT` | **NO** | `'normal'` | `CHECK (priority IN ('normal', 'medium', 'low', 'urgent', 'high'))` | Öncelik derecesi |
| `status` | `TEXT` | **NO** | `'open'` | `CHECK (status IN ('open', 'investigating', 'resolved', 'closed', 'pending', 'in_progress', 'inProgress', 'cancelled'))` | Durumu |
| `photos_urls` | `TEXT[]` | **NO** | `'{}'` | - | Arıza fotoğrafları URL dizisi |
| `cost_amount` | `NUMERIC(12,2)` | YES | `NULL` | `CHECK (cost_amount >= 0)` | Toplam bakım masraf tutarı |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Para birimi |
| `paid_by` | `TEXT` | YES | `NULL` | `CHECK (paid_by IN ('tenant', 'landlord', 'agency'))` | Masrafı ödeyen taraf |
| `payment_date` | `TIMESTAMPTZ` | YES | `NULL` | - | Ödeme / masraf tarihi |
| `payment_status` | `TEXT` | **NO** | `'pending_review'` | `CHECK (payment_status IN ('pending_review', 'pending_agency_approval', 'pending_opposite_approval', 'pending_payment', 'paid', 'rejected'))` | Finansal onay ve mahsup durumu |
| `invoice_pdf_url` | `TEXT` | YES | `NULL` | - | Fatura / makbuz dosya URL'i |
| `rejection_reason` | `TEXT` | YES | `NULL` | - | Varsa ret gerekçesi |
| `rejected_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES auth.users(id) ON DELETE SET NULL` | Reddeden kullanıcı ID |
| `resolved_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Çözümlenme tarihi |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Kayıt tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncelleme tarihi |

#### RLS Politikaları (`public.maintenance_requests`)
* **`"Users can view maintenance requests"`**: `FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = maintenance_requests.property_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid() OR p.agency_id = auth.uid() OR public.is_agency_of_property(p.id, auth.uid()))))`
* **`"Users can update maintenance requests"`**: `FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = maintenance_requests.property_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid() OR p.agency_id = auth.uid() OR public.is_agency_of_property(p.id, auth.uid()))))`
* **`"Users can delete maintenance requests"`**: `FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = maintenance_requests.property_id AND (p.landlord_id = auth.uid() OR p.agency_id = auth.uid() OR public.is_agency_of_property(p.id, auth.uid()))))`

---

### 2.6 `maintenance_charges`
Bakım ve arıza taleplerine bağlı finansal masrafları, faturaları, usta ödemelerini ve kira mahsuplaşmalarını saklar (1:N ilişki).

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Masraf ID |
| `maintenance_request_id` | `UUID` | **NO** | - | **FK** `REFERENCES maintenance_requests(id) ON DELETE CASCADE` | İlgili bakım talebi ID |
| `property_id` | `UUID` | **NO** | - | **FK** `REFERENCES properties(id) ON DELETE CASCADE` | Mülk ID |
| `created_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Masrafı kaydeden kullanıcı |
| `title` | `TEXT` | YES | `NULL` | - | Masraf başlığı (örn: Malzeme Faturası, İşçilik) |
| `charge_type` | `TEXT` | **NO** | `'direct_charge'` | `CHECK (charge_type IN ('direct_charge', 'agency_advance', 'reimbursement'))` | Masraf türü |
| `approver_role` | `TEXT` | **NO** | `'counterparty'` | `CHECK (approver_role IN ('agency', 'counterparty'))` | Onaylayıcı merci |
| `debtor_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Borçlu taraf |
| `creditor_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Alacaklı taraf |
| `contractor_name`| `TEXT` | YES | `NULL` | - | Usta/Firma adı |
| `amount` | `NUMERIC(12,2)` | **NO** | - | `CHECK (amount >= 0)` | Masraf tutarı |
| `settled_amount` | `NUMERIC(12,2)` | **NO** | `0.00` | `CHECK (settled_amount >= 0)` | Mahsup edilen / ödenen tutar |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | Para birimi |
| `status` | `TEXT` | **NO** | `'pending'` | `CHECK (status IN ('pending', 'declared', 'disputed', 'approved', 'rejected', 'paid'))` | Süreç durumu |
| `contractor_payment_status` | `TEXT` | YES | `NULL` | `CHECK (contractor_payment_status IN ('unpaid', 'paid'))` | Acente usta ödeme durumu |
| `contractor_payment_date` | `TIMESTAMPTZ` | YES | `NULL` | - | Usta ödeme tarihi |
| `settlement_method` | `TEXT` | YES | `NULL` | `CHECK (settlement_method IN ('separate_payment', 'rent_offset'))` | Kapatılma yöntemi |
| `receipt_url` | `TEXT` | YES | `NULL` | - | Fatura/makbuz belge URL'i |
| `dispute_reason` | `TEXT` | YES | `NULL` | - | İtiraz gerekçesi |
| `rejection_reason`| `TEXT` | YES | `NULL` | - | Red gerekçesi |
| `rejected_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Reddeden kullanıcı |
| `declared_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Beyan tarihi |
| `approved_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Onay tarihi |
| `approved_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id)` | Onaylayan kullanıcı |
| `paid_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Ödenme/Kapanma tarihi |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncellenme tarihi |

#### RLS Politikaları (`public.maintenance_charges`)
* **`"Users can view maintenance charges"`**: `FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = maintenance_charges.property_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid() OR p.agency_id = auth.uid() OR public.is_agency_of_property(p.id, auth.uid()))))`
* **`"Users can insert maintenance charges"`**: `FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid() OR p.agency_id = auth.uid() OR public.is_agency_of_property(p.id, auth.uid()))))`
* **`"Users can update maintenance charges"`**: `FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = maintenance_charges.property_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid() OR p.agency_id = auth.uid() OR public.is_agency_of_property(p.id, auth.uid()))))`
* **`"Landlord and Agency can delete maintenance charges"`**: `FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = maintenance_charges.property_id AND (p.landlord_id = auth.uid() OR p.agency_id = auth.uid() OR public.is_agency_of_property(p.id, auth.uid()))))`

---

### 2.7 `maintenance_messages`
Arıza talepleri altındaki sohbet mesajlarını saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Mesaj ID |
| `request_id` | `UUID` | **NO** | - | **FK** `REFERENCES maintenance_requests(id) ON DELETE CASCADE` | Bakım talebi ID |
| `sender_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id)` | Gönderen kullanıcı ID |
| `message` | `TEXT` | **NO** | - | - | Mesaj metni |
| `attachments` | `JSONB` | YES | `'[]'::jsonb` | - | Eklenen resim URL dizisi |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Gönderilme zamanı |

#### RLS Politikaları (`public.maintenance_messages`)
* **`"Users can view maintenance messages"`**: `FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM maintenance_requests mr JOIN properties p ON p.id = mr.property_id WHERE mr.id = maintenance_messages.request_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid())))`
* **`"Users can insert maintenance messages"`**: `FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM maintenance_requests mr JOIN properties p ON p.id = mr.property_id WHERE mr.id = request_id AND (p.landlord_id = auth.uid() OR p.tenant_id = auth.uid())))`

---

### 2.7 `activity_logs`
Mülkteki tüm finansal ve idari eylemlerin zaman çizelgesi kaydı.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Günlük kaydı ID |
| `property_id` | `UUID` | **NO** | - | **FK** `REFERENCES properties(id) ON DELETE CASCADE` | Mülk ID |
| `user_id` | `UUID` | YES | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Eylemi yapan kullanıcı |
| `type` | `TEXT` | **NO** | - | - | Olay türü (`manual_note`, `rent_paid`, vb.) |
| `metadata` | `JSONB` | YES | `'{}'::jsonb` | - | Ek parametreler (not metni vb.) |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Olay zamanı |

#### RLS Politikaları (`public.activity_logs`)
* **`activity_logs_select_policy`**: `FOR SELECT TO authenticated` — Standart logları ev sahibi, kiracı ve acente görüntüleyebilir. `manual_note` türündeki notları YALNIZCA mülkün acentesi veya oluşturan kullanıcı görüntüleyebilir.
* **`activity_logs_insert_policy`**: `FOR INSERT TO authenticated` — Sistem olayları eklenirken `manual_note` türündeki kayıtları sadece acente veya oluşturan kullanıcı ekleyebilir.
* **`activity_logs_update_policy`**: `FOR UPDATE TO authenticated` — Yalnızca `manual_note` türündeki kayıtlar ve yalnızca mülkün acentesi veya oluşturan kullanıcı tarafından güncellenebilir.
* **`activity_logs_delete_policy`**: `FOR DELETE TO authenticated` — Yalnızca `manual_note` türündeki kayıtlar ve yalnızca mülkün acentesi veya oluşturan kullanıcı tarafından silinebilir.

---

### 2.8 `notifications`
Kullanıcıya özel sistem bildirimleri.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Bildirim ID |
| `user_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Alıcı kullanıcı ID |
| `title` | `TEXT` | **NO** | - | - | Bildirim başlığı |
| `body` | `TEXT` | **NO** | - | - | Bildirim gövdesi |
| `type` | `TEXT` | **NO** | - | - | Bildirim kategorisi |
| `is_read` | `BOOLEAN` | **NO** | `FALSE` | - | Okundu bilgisi |
| `data` | `JSONB` | YES | `'{}'::jsonb` | - | Uygulama içi yönlendirme bilgisi |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Bildirim oluşturulma zamanı |

#### RLS Politikaları (`public.notifications`)
* **`"Users can view their own notifications"`**: `FOR SELECT TO authenticated USING (user_id = auth.uid())`
* **`"Users can update their own notifications"`**: `FOR UPDATE TO authenticated USING (user_id = auth.uid())`
* **`"Users can delete their own notifications"`**: `FOR DELETE TO authenticated USING (user_id = auth.uid())`
* **`"Anyone can insert notifications"`**: `FOR INSERT TO authenticated WITH CHECK (true)`

---

### 2.9 `invitations`
Ev sahibinin kiracıyı sisteme davet etmek için oluşturduğu tek kullanımlık jetonlar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Davet ID |
| `property_id` | `UUID` | **NO** | - | **FK** `REFERENCES properties(id) ON DELETE CASCADE` | Mülk ID |
| `contract_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES contracts(id) ON DELETE CASCADE` | Bağlı sözleşme ID |
| `token` | `TEXT` | **NO** | - | **UNIQUE** | Benzersiz davet kodu |
| `invitee_email` | `TEXT` | YES | `NULL` | - | Davet edilen e-posta |
| `inviter_name` | `TEXT` | YES | `NULL` | - | Davet eden adı |
| `status` | `TEXT` | **NO** | `'pending'` | `CHECK (status IN ('pending', 'accepted', 'expired', 'revoked'))` | Davet durumu |
| `expires_at` | `TIMESTAMPTZ` | **NO** | - | - | Son kullanım tarihi |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Davet oluşturulma tarihi |

#### RLS Politikaları (`public.invitations`)
* **`landlord_select_invites`**: `FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = invitations.property_id AND p.landlord_id = auth.uid()))`
* **`tenant_select_invites`**: `FOR SELECT TO authenticated USING (LOWER(invitee_email) = LOWER(auth.jwt()->>'email') OR status = 'pending')`
* **`landlord_manage_invites`**: `FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.landlord_id = auth.uid()))`
* **`tenant_update_invite`**: `FOR UPDATE TO authenticated USING (LOWER(invitee_email) = LOWER(auth.jwt()->>'email') OR status = 'pending')`

---

### 2.10 `agency_demo_requests`
Acentelerin landing page / web sitesi üzerinden gönderdiği demo taleplerini tutar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Demo talep benzersiz kimliği |
| `agency_name` | `TEXT` | **NO** | - | - | Acente / şirket adı |
| `email` | `TEXT` | **NO** | - | - | İletişim e-posta adresi |
| `website` | `TEXT` | YES | `NULL` | - | Web sitesi URL |
| `phone_number` | `TEXT` | YES | `NULL` | - | Telefon numarası |
| `special_requests` | `TEXT` | YES | `NULL` | - | Özel istekler / notlar |
| `status` | `TEXT` | YES | `'pending'` | - | Talep durumu (`pending`, `email_verified`, `contacted`, `approved`, `rejected`) |
| `verification_token` | `UUID` | YES | `gen_random_uuid()` | - | E-posta doğrulama jetonu |
| `is_email_verified` | `BOOLEAN` | YES | `false` | - | E-posta doğrulandı mı? |
| `token_expires_at` | `TIMESTAMPTZ` | YES | `now() + 24 hours` | - | Jetonun geçerlilik bitiş zamanı |
| `utm_source` | `TEXT` | YES | `NULL` | - | **[YENİ]** Pazarlama UTM kaynak bilgisi |
| `utm_medium` | `TEXT` | YES | `NULL` | - | **[YENİ]** Pazarlama UTM mecrası |
| `utm_campaign` | `TEXT` | YES | `NULL` | - | **[YENİ]** Pazarlama UTM kampanya adı |
| `selected_modules` | `TEXT[]` | YES | `ARRAY['portfolio_distribution', 'property_lease_management']` | - | **[YENİ]** Demo modalında seçilen modüller (`portfolio_distribution`, `property_lease_management`) |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma zamanı |
| `updated_at` | `TIMESTAMPTZ` | YES | `now()` | - | Güncellenme zamanı |

#### RLS Politikaları (`public.agency_demo_requests`)
* **`agency_demo_requests_insert_policy`**: `FOR INSERT TO public WITH CHECK (true)` (Anonim ve giriş yapmış tüm kullanıcılar demo talebi gönderebilir)
* **`agency_demo_requests_select_policy`**: `FOR SELECT TO public USING (true)` (Giriş yapmış veya anonim tüm kullanıcılar talepleri sorgulayabilir/döndürebilir)

---

### 2.11 `agency_referral_partners`
Referral acente başvuruları ve üretilen kalıcı QR / referral kodlarını saklayan tablodur.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | - | Birincil Anahtar |
| `agency_name` | `TEXT` | NO | - | - | Acente Adı |
| `contact_name` | `TEXT` | NO | - | - | Yetkili Kişi Adı |
| `email` | `TEXT` | NO | - | - | E-posta Adresi (**UNIQUE Constraint**, Unique Index: `lower(email)`) |
| `phone` | `TEXT` | YES | `NULL` | - | Telefon Numarası (Opsiyonel) |
| `city` | `TEXT` | NO | - | - | Şehir / Bölge |
| `website` | `TEXT` | YES | `NULL` | - | Acente Web Sitesi (Opsiyonel) |
| `agency_size` | `TEXT` | YES | `NULL` | - | Acente Büyüklüğü (örn. '1-9', '10-49', '50+') |
| `referral_source` | `TEXT` | YES | `NULL` | - | Nereden Duydunuz bilgisi |
| `slug` | `TEXT` | NO | - | - | Acente Slug Kodu (**UNIQUE Constraint**, Unique Index: `lower(slug)`) |
| `referral_code` | `TEXT` | NO | - | - | Referral Kod (**UNIQUE Constraint**, Unique Index: `lower(referral_code)`) |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma Tarihi |
| `updated_at` | `TIMESTAMPTZ` | YES | `now()` | - | Güncellenme Tarihi |

#### RLS Politikaları (`public.agency_referral_partners`)
* **`agency_referral_partners_insert_policy`**: `FOR INSERT TO public WITH CHECK (true)`
* **`agency_referral_partners_select_policy`**: `FOR SELECT TO public USING (true)`

### 2.12 `email_unsubscribes`
E-posta bülten ve işlem e-postalarından abonelik iptali (unsubscribe) yapan kullanıcıların listesini tutar.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | - | Birincil Anahtar |
| `email` | `TEXT` | NO | - | - | Abonelikten çıkan e-posta adresi (**Unique Index**: `lower(email)`) |
| `reason` | `TEXT` | YES | `NULL` | - | Ayrılma sebebi |
| `created_at` | `TIMESTAMPTZ` | NO | `now()` | - | Oluşturulma Tarihi |
| `updated_at` | `TIMESTAMPTZ` | NO | `now()` | - | Güncellenme Tarihi |

#### RLS Politikaları (`public.email_unsubscribes`)
* **`email_unsubscribes_insert_policy`**: `FOR INSERT TO public WITH CHECK (true)`
* **`email_unsubscribes_select_policy`**: `FOR SELECT TO public USING (true)`

---

### 2.13 `agency_otp_codes`
Acente istatistik portalına (`/agency-stats`) şifresiz, tek kullanımlık e-posta kodu (OTP) ile güvenli giriş yapmak için kullanılan geçici kod tablosudur.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `UUID` | NO | `gen_random_uuid()` | - | Birincil Anahtar |
| `email` | `TEXT` | NO | - | - | OTP talep eden acente e-postası |
| `otp_hash` | `TEXT` | NO | - | - | SHA-256 ile özetlenmiş OTP şifresi |
| `attempts` | `INTEGER` | YES | `0` | - | Hatalı deneme sayısı |
| `is_used` | `BOOLEAN` | YES | `false` | - | Kod kullanıldı mı? |
| `expires_at` | `TIMESTAMPTZ` | NO | - | - | Kodun son geçerlilik zamanı |
| `blocked_until` | `TIMESTAMPTZ` | YES | `NULL` | - | Çok fazla hatalı denemede bloklanma bitiş zamanı |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma Tarihi |

#### RLS Politikaları (`public.agency_otp_codes`)
* **`agency_otp_codes_insert_policy`**: `FOR INSERT TO public WITH CHECK (true)`
* **`agency_otp_codes_select_policy`**: `FOR SELECT TO public USING (true)`
* **`agency_otp_codes_update_policy`**: `FOR UPDATE TO public USING (true)`

### 2.14 `agencies`
Sırbistan genelindeki kayıtlı emlak acentelerinin ana/üst veri tablosudur.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `BIGINT` | NO | `IDENTITY` | - | Birincil Anahtar |
| `name` | `TEXT` | NO | - | - | Acente Tanınan / Ticari Adı |
| `long_name` | `TEXT` | YES | `NULL` | - | Resmi Sicil Ünvanı |
| `city` | `TEXT` | YES | `NULL` | - | Şehir / Bölge |
| `country` | `TEXT` | NO | `'RS'` | - | Ülke Kodu (`RS`, `ME`) |
| `address` | `TEXT` | YES | `NULL` | - | Fiziksel Adres |
| `website` | `TEXT` | YES | `NULL` | - | Web Sitesi URL |
| `status` | `TEXT` | YES | `'NEW'` | - | Acente Durumu (`HIDDEN`, `OPTED_OUT`, `REMOVED` dizinden gizlenir) |
| `is_partner` | `BOOLEAN` | YES | `false` | - | Stanomer Partner Acente mi? |
| `uses_stanomer` | `BOOLEAN` | YES | `false` | - | Portföyünü Stanomer ile Yöneten Acente mi? |
| `logo_url` | `TEXT` | YES | `NULL` | - | Acente Logo URL |
| `notes` | `TEXT` | YES | `NULL` | - | Acente Tanıtım Notu (Rehber detay kartında gösterilir) |
| `supported_languages` | `TEXT[]` | NO | `'{}'` | - | Acentenin hizmet verdiği diller (`['SR', 'EN', ...]`) |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma Tarihi |
| `updated_at` | `TIMESTAMPTZ` | YES | `now()` | - | Güncellenme Tarihi |

#### RLS Politikaları (`public.agencies`)
* **`agencies_select_policy`**: `FOR SELECT TO public USING (true)`

---

### 2.15 `agency_phones`
Acentelere ait 1:N ilişkili telefon numaralarını saklayan child tablodur.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `BIGINT` | NO | `IDENTITY` | - | Birincil Anahtar |
| `agency_id` | `BIGINT` | YES | `NULL` | `REFERENCES agencies(id) ON DELETE CASCADE` | Bağlı olduğu acente |
| `phone` | `TEXT` | NO | - | - | Telefon Numarası |
| `is_whatsapp` | `BOOLEAN` | NO | `false` | - | Numara WhatsApp üzerinden aktif mi? |
| `is_viber` | `BOOLEAN` | NO | `false` | - | Numara Viber üzerinden aktif mi? |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma Tarihi |

#### RLS Politikaları (`public.agency_phones`)
* **`agency_phones_select_policy`**: `FOR SELECT TO public USING (true)`

---

### 2.16 `agency_emails`
Acentelere ait 1:N ilişkili e-posta adreslerini saklayan child tablodur.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `BIGINT` | NO | `IDENTITY` | - | Birincil Anahtar |
| `agency_id` | `BIGINT` | YES | `NULL` | `REFERENCES agencies(id) ON DELETE CASCADE` | Bağlı olduğu acente |
| `email` | `TEXT` | NO | - | - | E-posta Adresi |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma Tarihi |

#### RLS Politikaları (`public.agency_emails`)
* **`agency_emails_select_policy`**: `FOR SELECT TO public USING (true)`

---

### 2.16b `agency_branches`
Çok şubeli acentelere ait şube/bölge ofis bilgilerini (`city`, `label`, `is_hq`, `address`, `phones`, `email`, `working_hours`) saklayan 1:N ilişkili tablodur.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `BIGINT` | NO | `IDENTITY` | - | Birincil Anahtar |
| `agency_id` | `BIGINT` | NO | - | `REFERENCES agencies(id) ON DELETE CASCADE` | Bağlı olduğu ana acente |
| `city` | `TEXT` | NO | - | - | Şubenin bulunduğu şehir (örn. Beograd, Jagodina) |
| `label` | `TEXT` | YES | `NULL` | - | Şube başlığı / etiketi (örn. Poslovnica Beograd) |
| `is_hq` | `BOOLEAN` | NO | `false` | - | Merkez ofis mi? |
| `address` | `TEXT` | YES | `NULL` | - | Şube adresi |
| `phones` | `TEXT[]` | NO | `'{}'` | - | Şube telefon numaraları dizisi |
| `email` | `TEXT` | YES | `NULL` | - | Resmi şube e-posta adresi |
| `working_hours` | `TEXT` | YES | `NULL` | - | Çalışma saatleri metni |
| `display_order` | `INTEGER` | NO | `0` | - | Görüntüleme sırası |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma Tarihi |
| `updated_at` | `TIMESTAMPTZ` | YES | `now()` | - | Güncellenme Tarihi |

#### RLS Politikaları (`public.agency_branches`)
* **`agency_branches_select_policy`**: `FOR SELECT TO public USING (true)`

---

### 2.17 `view_clean_agencies`
Web sitesi üzerinden (`/real-estate-agencies`, `/find-agency`, `/acente-bul`) halka açık emlak acentelerinin listelendiği, filtrelendiği ve iletişim bilgilerinin sunulduğu optimize rehber tablosudur.

| Kolon | Tip | Nullable | Default | FK | Açıklama |
|---|---|---|---|---|---|
| `id` | `BIGINT` | NO | `IDENTITY` | - | Birincil Anahtar |
| `acente_adi` | `TEXT` | NO | - | - | Acente Ticari / Tanınan Adı |
| `resmi_tam_unvan` | `TEXT` | YES | `NULL` | - | Resmi Sicil Ünvanı |
| `sehir` | `TEXT` | YES | `NULL` | - | Şehir / Bölge |
| `adres` | `TEXT` | YES | `NULL` | - | Fiziksel Adres |
| `web_sitesi` | `TEXT` | YES | `NULL` | - | Web Sitesi URL |
| `telefonlar` | `TEXT` | YES | `NULL` | - | İletişim Telefon Numaraları |
| `eposta_adresleri` | `TEXT` | YES | `NULL` | - | İletişim E-posta Adresleri |
| `is_partner` | `BOOLEAN` | YES | `false` | - | Stanomer Anlaşmalı Partner Acente mi? |
| `uses_stanomer` | `BOOLEAN` | YES | `false` | - | Portföyünü Stanomer ile Yöneten Acente mi? |
| `logo_url` | `TEXT` | YES | `NULL` | - | Acente Logo URL |
| `notes` | `TEXT` | YES | `NULL` | - | Acente Tanıtım Notu |
| `country` | `TEXT` | NO | `'RS'` | - | Ülke Kodu (`RS`, `ME`) |
| `phone_items` | `JSONB` | NO | `'[]'` | - | Kanal bayraklı telefon listesi (`[{ phone, is_whatsapp, is_viber }]`) |
| `branches` | `JSONB` | NO | `'[]'` | - | Acente şubeleri (`[{ id, city, label, is_hq, address, phones, email, working_hours, display_order }]`) |
| `supported_languages` | `TEXT[]` | NO | `'{}'` | - | Acentenin hizmet verdiği diller (`['SR', 'EN', ...]`) |
| `created_at` | `TIMESTAMPTZ` | YES | `now()` | - | Oluşturulma Tarihi |
| `updated_at` | `TIMESTAMPTZ` | YES | `now()` | - | Güncellenme Tarihi |

#### RLS Politikaları (`public.view_clean_agencies`)
* **`view_clean_agencies_select_policy`**: `FOR SELECT TO public USING (true)`
* **Migration:** `migrations/2026-12-07_agency_languages_and_mustang.sql` (`supported_languages` alanı eklenir); `migrations/2026-12-07_agency_branches_and_heroldo.sql` (`branches` JSONB alanı eklenir); `migrations/2026-12-04_agency_phones_whatsapp_viber.sql` (`is_partner`, `uses_stanomer`, `logo_url`, `notes`, `country` ve `phone_items` alanları yansıtılır; `status IN ('HIDDEN', 'OPTED_OUT', 'REMOVED')` olan acenteler dizinden otomatik gizlenir).

---

### 2.18 `property_owners`
Bir mülkün birden fazla mülk sahibini (şahıs veya tüzel kişi / şirket), iletişim bilgilerini, yasal temsilcilerini ve destekleyici PDF belgelerini saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Malik benzersiz kimliği |
| `property_id` | `UUID` | **NO** | - | **FK** `REFERENCES properties(id) ON DELETE CASCADE` | İlgili mülk |
| `owner_type` | `TEXT` | **NO** | `'individual'` | `CHECK (owner_type IN ('individual', 'company'))` | Bireysel / Şirket ayrımı |
| `is_primary` | `BOOLEAN` | **NO** | `false` | - | Ana / Birincil malik mi |
| `ownership_percentage` | `NUMERIC` | YES | `100` | - | Sahiplik / Hisse oranı (%) |
| `first_name` | `TEXT` | YES | `NULL` | - | Gerçek kişi malik adı |
| `last_name` | `TEXT` | YES | `NULL` | - | Gerçek kişi malik soyadı |
| `phone` | `TEXT` | YES | `NULL` | - | İletişim telefonu |
| `secondary_contact` | `TEXT` | YES | `NULL` | - | İkincil telefon / iletişim bilgisi |
| `email` | `TEXT` | YES | `NULL` | - | E-posta adresi (Ana malik için zorunlu, ek maliklerde varsa ev sahibi erişimi sağlar) |
| `id_document_number` | `TEXT` | YES | `NULL` | - | Kimlik / Pasaport belge no |
| `id_details` | `TEXT` | YES | `NULL` | - | Diğer kimlik detayları |
| `company_name` | `TEXT` | YES | `NULL` | - | Şirket yasal unvanı |
| `registered_address` | `TEXT` | YES | `NULL` | - | Şirket resmi sicil adresi |
| `pib` | `TEXT` | YES | `NULL` | - | Vergi Kimlik Numarası (PIB) |
| `registration_number` | `TEXT` | YES | `NULL` | - | Şirket Sicil No (Matični broj) |
| `representative_name` | `TEXT` | YES | `NULL` | - | Yasal temsilci Ad Soyad |
| `representative_id_number` | `TEXT` | YES | `NULL` | - | Yasal temsilci kimlik no |
| `representative_id_details` | `TEXT` | YES | `NULL` | - | Yasal temsilci kimlik detayları |
| `documents` | `JSONB` | **NO** | `'[]'::jsonb` | - | PDF belgeleri (`id_document`, `ownership_proof`, `power_of_attorney`, `other`) |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma tarihi |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncellenme tarihi |

#### RLS Politikaları (`public.property_owners`)
* **`agency_manage_property_owners`**: `FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_owners.property_id AND p.agency_id = auth.uid()))`
* **`landlords_view_property_owners`**: `FOR SELECT TO authenticated USING (LOWER(email) = LOWER(auth.jwt()->>'email') OR EXISTS (SELECT 1 FROM properties p WHERE p.id = property_owners.property_id AND p.landlord_id = auth.uid()))`

---

### 2.19 `password_reset_tokens`
Kullanıcıların şifrelerini unuttuklarında e-posta adreslerine gönderilen çok dilli, tek kullanımlık 6 haneli doğrulama kodlarını ve güvenli sıfırlama token'larını saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Kayıt benzersiz kimliği |
| `email` | `TEXT` | **NO** | - | - | Şifre sıfırlama talep eden e-posta adresi |
| `token` | `TEXT` | **NO** | - | `UNIQUE` | E-posta bağlantısı için UUID sıfırlama token'ı |
| `code` | `TEXT` | **NO** | - | - | Ekrana girilebilecek 6 haneli doğrulama kodu |
| `attempts` | `INTEGER` | **NO** | `0` | - | Hatalı kod deneme sayısı (5 denemede bloke edilir) |
| `expires_at` | `TIMESTAMPTZ` | **NO** | `now() + 1 hour` | - | Kod ve token son geçerlilik zamanı (1 saat) |
| `used_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Sıfırlama tamamlandığında doldurulan zaman damgası |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma tarihi |

#### RLS Politikaları (`public.password_reset_tokens`)
* **`"No direct public access to password reset tokens"`**: `FOR ALL TO authenticated USING (false)` (Yalnızca `SECURITY DEFINER` RPC fonksiyonları üzerinden erişilebilir).

---

### 2.20 `agency_clients`
Acentenin aracılık ve uyumluluk (EOP / AML) süreçlerinde işlem yaptığı gerçek ve tüzel kişilerin (*Nalogodavac / Stranka*) tekil müşteri kayıtlarını saklar. `listings.client_id` ve `property_owners.client_id` alanları bu tabloya opsiyonel (`ON DELETE SET NULL`) olarak bağlanır.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Müşteri benzersiz kimliği |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Bağlı acente ID |
| `party_type` | `TEXT` | **NO** | `'individual'` | `CHECK (party_type IN ('individual', 'company'))` | Gerçek kişi / Tüzel kişi |
| `full_name` | `TEXT` | **NO** | - | - | Ad Soyad veya Şirket Unvanı |
| `jmbg_pib` | `TEXT` | YES | `NULL` | - | JMBG / Pasaport No (şahıs) veya PIB (şirket) |
| `maticni_broj` | `TEXT` | YES | `NULL` | - | Tüzel kişi Matični broj |
| `address` | `TEXT` | YES | `NULL` | - | Resmi adres |
| `phone` | `TEXT` | YES | `NULL` | - | Telefon numarası |
| `email` | `TEXT` | YES | `NULL` | - | E-posta adresi |
| `notes` | `TEXT` | YES | `NULL` | - | İç notlar |
| `created_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE SET NULL` | Kaydı oluşturan kullanıcı |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma zamanı |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Son güncelleme zamanı |

#### RLS Politikaları (`public.agency_clients`)
* **`Agency members can view/insert/update agency clients`**: `public.is_agency_member(agency_id, auth.uid())`
* **`Agency admins can delete agency clients`**: `agency_id = auth.uid()`

---

### 2.21 `eop_records`
Sırbistan Emlak Aracılık Yasası (*Zakon o posredovanju u prometu i zakupu nepokretnosti*) kapsamında her acentenin tutması zorunlu olan **Evidencija o posredovanju (EOP)** resmi aracılık defteridir. Paketten bağımsız olarak hem `listings` hem `properties`/`contracts` ile entegredir.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | EOP kayıt ID |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Bağlı acente ID |
| `sequence_year` | `INTEGER` | **NO** | Mevcut yıl | `UNIQUE (agency_id, sequence_year, sequence_number)` | Defter yılı |
| `sequence_number` | `INTEGER` | **NO** | Trigger ile otomatik | Atomik yıllık sıra no | Boşluksuz artan sıra no |
| `redni_broj` | `TEXT` | **NO** | Trigger ile otomatik | Örn. `1/2026`, `2/2026` | Resmi EOP sıra numarası |
| `mediation_contract_no` | `TEXT` | **NO** | - | UNIQUE değildir (çerçeve sözleşme desteklenir) | Aracılık sözleşmesi numarası |
| `mediation_contract_date` | `DATE` | **NO** | `CURRENT_DATE` | - | Aracılık sözleşmesi tarihi |
| `contract_valid_until` | `DATE` | YES | `NULL` | - | Aracılık yetkisi bitiş tarihi |
| `is_exclusive` | `BOOLEAN` | **NO** | `FALSE` | - | Münhasır (tek yetkili) sözleşme mi? |
| `client_role` | `TEXT` | **NO** | `'landlord'` | `CHECK (client_role IN ('seller', 'buyer', 'landlord', 'tenant'))` | Müşterinin işlemdeki rolü |
| `transaction_type` | `TEXT` | **NO** | `'izdavanje'` | `CHECK (transaction_type IN ('prodaja', 'izdavanje'))` | Satış / Kiralama |
| `status` | `TEXT` | **NO** | `'active'` | `CHECK (status IN ('active', 'realized', 'cancelled'))` | Aktif / Gerçekleşti / İptal (Storno) |
| `cancellation_reason` | `TEXT` | YES | `NULL` | - | Storno/iptal nedeni |
| `client_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES agency_clients(id) ON DELETE SET NULL` | Bağlı müşteri kartı |
| `listing_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES listings(id) ON DELETE SET NULL` | Bağlı portföy ilanı |
| `property_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES properties(id) ON DELETE SET NULL` | Bağlı yönetilen mülk |
| `lease_contract_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES contracts(id) ON DELETE SET NULL` | Bağlı kira sözleşmesi |
| `client_type` | `TEXT` | **NO** | `'individual'` | `CHECK (client_type IN ('individual', 'company'))` | Snapshot: Müşteri türü |
| `client_name_snapshot` | `TEXT` | **NO** | - | - | Snapshot: Ad Soyad / Unvan |
| `client_jmbg_pib_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: JMBG / Pasaport / PIB |
| `client_address_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Müşteri adresi |
| `client_phone_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Müşteri telefonu |
| `client_email_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Müşteri e-postası |
| `property_type_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Mülk tipi |
| `property_address_snapshot` | `TEXT` | **NO** | - | - | Snapshot: Mülk adresi |
| `property_municipality_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Belediye adı (`Naziv opštine` — Pravilnik Md. 3/6) |
| `property_cadastral_municipality_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Kadastro belediyesi (`Katastarska opština` — Pravilnik Md. 3/7) |
| `property_cadastral_parcel_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Kadastro parsel numarası (`Katastarska parcela` — Pravilnik Md. 3/7) |
| `property_specs_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: m², oda, kat özeti |
| `asking_price` | `NUMERIC(12,2)` | YES | `NULL` | - | İstenen / ilan fiyatı |
| `agreed_price` | `NUMERIC(12,2)` | YES | `NULL` | - | Gerçekleşen satış/kira bedeli |
| `currency` | `TEXT` | **NO** | `'EUR'` | - | İşlem para birimi |
| `commission_type` | `TEXT` | **NO** | `'percent'` | `CHECK (commission_type IN ('percent', 'fixed'))` | Komisyon tipi (`%` veya sabit) |
| `commission_value` | `NUMERIC(12,2)` | YES | `NULL` | - | Anlaşılan komisyon oranı veya tutarı |
| `commission_currency` | `TEXT` | YES | `'EUR'` | - | Sabit komisyon para birimi |
| `realized_at` | `DATE` | YES | `NULL` | - | İşlem gerçekleşme tarihi |
| `invoice_ref` | `TEXT` | YES | `NULL` | - | Komisyon fatura referansı |
| `contract_pdf_url` | `TEXT` | YES | `NULL` | - | İmzalı aracılık sözleşmesi PDF adresi |
| `notes` | `TEXT` | YES | `NULL` | - | Denetim / işlem notları |
| `created_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE SET NULL` | Kaydı oluşturan kullanıcı |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma zamanı |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Son güncelleme zamanı |

#### Tetikleyiciler & RLS (`public.eop_records`)
* **`trg_assign_eop_sequence_number`**: `BEFORE INSERT` — `pg_advisory_xact_lock` ile `(agency_id, sequence_year)` bazında atomik `sequence_number` ve `redni_broj` üretir.
* **`trg_protect_eop_sequence_on_update`**: `BEFORE UPDATE` — Sıra numarasının sonradan değiştirilmesini engeller.
* **RLS:** `SELECT`, `INSERT`, `UPDATE` politikaları `public.is_agency_member(agency_id, auth.uid())` ile tanımlıdır. **`DELETE` politikası kasıtlı olarak yoktur** (yasal defter satırları silinemez, `status = 'cancelled'` / storno yapılır).

---

### 2.22 `aml_records`
Sırbistan Kara Para Aklamanın Önlenmesi Yasası (*Zakon o sprečavanju pranja novca i finansiranja terorizma — ZSPNFT*) kapsamında müşteri tanıma formu (**Upitnik za stranku**), deterministik risk puanlama ve **10 yıllık yasal arşiv kilidi** (*Madde 95*) kayıtlarını saklar.

#### Tablo Yapısı
| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | AML kayıt ID |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Bağlı acente ID |
| `sequence_year` | `INTEGER` | **NO** | Mevcut yıl | `UNIQUE (agency_id, sequence_year, sequence_number)` | Kayıt yılı |
| `sequence_number` | `INTEGER` | **NO** | Trigger ile otomatik | Atomik yıllık sıra no | Boşluksuz artan sıra no |
| `aml_ref_no` | `TEXT` | **NO** | Trigger ile otomatik | Örn. `AML-1/2026` | Resmi AML dosya referans no |
| `client_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES agency_clients(id) ON DELETE SET NULL` | Bağlı müşteri kartı (1:N) |
| `eop_record_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES eop_records(id) ON DELETE SET NULL` + `UNIQUE WHERE status <> 'superseded'` | Bağlı EOP kaydı (EOP başına en fazla 1 aktif AML) |
| `property_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES properties(id) ON DELETE SET NULL` | Bağlı yönetilen mülk |
| `listing_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES listings(id) ON DELETE SET NULL` | Bağlı portföy ilanı |
| `superseded_by_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES aml_records(id) ON DELETE SET NULL` | Kilitli kaydın yeni revizyonuna bağlantı |
| `party_type` | `TEXT` | **NO** | `'individual'` | `CHECK (party_type IN ('individual', 'company'))` | Gerçek kişi / Tüzel kişi |
| `client_name_snapshot` | `TEXT` | **NO** | - | - | Snapshot: Ad Soyad / Şirket Unvanı |
| `jmbg_pib_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: JMBG / Pasaport / PIB |
| `maticni_broj_snapshot` | `TEXT` | YES | `NULL` | - | Snapshot: Tüzel kişi Matični broj |
| `id_doc_type` | `TEXT` | YES | `NULL` | `CHECK (... IN ('licna_karta', 'pasos', 'boravisna', 'apr_izvod', 'other'))` | Kimlik / sicil belge tipi |
| `id_doc_number` / `id_doc_issuer` / `id_doc_expiry` | `TEXT` / `TEXT` / `DATE` | YES | `NULL` | - | Kimlik belge no, veren makam ve geçerlilik |
| `birth_date` / `citizenship` / `residency_country` | `DATE` / `TEXT` / `TEXT` | YES | `NULL` / `NULL` / `'RS'` | - | Doğum tarihi, uyruk ve ikamet ülkesi |
| `address_snapshot` / `phone_snapshot` / `email_snapshot` / `occupation_or_activity` | `TEXT` | YES | `NULL` | - | Snapshot iletişim & meslek/faaliyet |
| `is_pep` / `pep_details` | `BOOLEAN` / `TEXT` | **NO** / YES | `FALSE` / `NULL` | - | Kamu görevlisi (*Funkcioner*) durumu |
| `ubo_list` / `ubo_unclear` | `JSONB` / `BOOLEAN` | **NO** | `'[]'::jsonb` / `FALSE` | - | Gerçek faydalanıcılar (*Stvarni vlasnik*) |
| `acts_on_behalf_of_third_party` / `third_party_details` | `BOOLEAN` / `TEXT` | **NO** / YES | `FALSE` / `NULL` | - | Üçüncü kişi adına işlem beyanı |
| `transaction_type` / `transaction_value_eur` / `transaction_date` | `TEXT` / `NUMERIC(14,2)` / `DATE` | **NO** / YES / **NO** | `'prodaja'` / `NULL` / `CURRENT_DATE` | `CHECK (transaction_type IN ('prodaja', 'izdavanje'))` | İşlem türü, EUR tutarı ve tarihi |
| `payment_method` / `source_of_funds_category` / `source_of_funds` / `purpose_of_relationship` | `TEXT` | **NO** / YES | `'bank_transfer'` | `CHECK (payment_method IN ('bank_transfer', 'cash', 'mixed', 'crypto'))` | Ödeme yöntemi ve fon kaynağı (*Poreklo novca*) |
| `high_risk_country_involved` | `BOOLEAN` | **NO** | `FALSE` | - | FATF / yüksek riskli ülke bağlantısı |
| `risk_score` / `risk_level` / `risk_factors` | `INTEGER` / `TEXT` / `JSONB` | **NO** | `0` / `'low'` / `'[]'::jsonb` | `CHECK (risk_score BETWEEN 0 AND 100)`, `CHECK (risk_level IN ('low', 'medium', 'high'))` | Deterministik risk puanı ve faktör kırılımı |
| `enhanced_due_diligence_notes` / `next_review_at` | `TEXT` / `DATE` | YES | `NULL` | - | Artırılmış tedbir notu ve sonraki inceleme |
| `status` | `TEXT` | **NO** | `'draft'` | `CHECK (status IN ('draft', 'approved', 'rejected', 'superseded'))` | Durum |
| `is_locked` / `locked_at` / `locked_by` / `retention_until` | `BOOLEAN` / `TIMESTAMPTZ` / `UUID` / `DATE` | **NO** / YES | `FALSE` / `NULL` | - | 10 yıllık yasal arşiv kilidi (`transaction_date + 10 yıl`) |
| `decision_notes` / `created_by` / `created_at` / `updated_at` | `TEXT` / `UUID` / `TIMESTAMPTZ` | YES / **NO** | `now()` | - | Karar notları ve denetim izi |

#### Tetikleyiciler & RLS (`public.aml_records`)
* **`trg_assign_aml_sequence_number`**: `BEFORE INSERT` — Atomik `AML-N/YYYY` sıra numarası üretir.
* **`trg_enforce_aml_archive_lock`**: `BEFORE UPDATE OR DELETE` — Kilitleme geçişini yalnızca `agency_admin` rolüne (`auth.uid() = agency_id`) sınırlar; kilitli ve `CURRENT_DATE < retention_until` kayıtların değiştirilmesini ve silinmesini `RAISE EXCEPTION` ile engeller (yalnızca tek seferlik `superseded_by_id` bağlantısına ve `is_demo = TRUE` sandbox sıfırlamasına izin verir).
* **RLS:** `SELECT`, `INSERT`, `UPDATE` politikaları `public.is_agency_member(agency_id, auth.uid())` ile; `DELETE` yalnızca `agency_id = auth.uid() AND is_locked = FALSE AND status = 'draft'` için açıktır.

---

### 2.23 `aml_documents`
Private `aml-documents` bucket'ına yüklenen KYC/AML belgelerinin metadata kayıtlarını tutar (`1:N` `aml_records`).

| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Açıklama |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` |
| `aml_record_id` | `UUID` | **NO** | - | **FK** `REFERENCES aml_records(id) ON DELETE CASCADE` |
| `doc_type` | `TEXT` | **NO** | `'id_card'` | `id_card`, `passport`, `apr_extract`, `ubo_declaration`, `source_of_funds`, `signed_upitnik`, `sanctions_check`, `other` |
| `file_name` / `storage_path` | `TEXT` | **NO** | - | Dosya adı ve private bucket göreli yolu (`{agency_id}/{aml_record_id}/...`) |
| `mime_type` / `file_size_bytes` | `TEXT` / `BIGINT` | YES | `NULL` | MIME türü ve boyut |
| `uploaded_by` / `created_at` | `UUID` / `TIMESTAMPTZ` | YES / **NO** | `now()` | Yükleyen kullanıcı ve zamanı |

* **`trg_protect_aml_documents_lock`**: Bağlı `aml_records` kaydı 10 yıllık arşiv kilidindeyse yeni belge eklenmesini, güncellenmesini ve silinmesini engeller.

---

## 3. Görünümler (Views)

### 3.1 `properties_with_names`
Mülklerin ev sahibi, kiracı ve acente ad ve e-posta bilgileri ile birlikte tek sorguda çekilmesini sağlayan veritabanı görünümüdür.

```sql
DROP VIEW IF EXISTS public.properties_with_names CASCADE;

CREATE VIEW public.properties_with_names AS
SELECT 
    p.*,
    l.full_name AS landlord_name,
    l.email AS landlord_email,
    t.full_name AS tenant_name,
    t.email AS tenant_email,
    a.company_name AS agency_name,
    a.email AS agency_email
FROM public.properties p
LEFT JOIN public.profiles l ON p.landlord_id = l.id
LEFT JOIN public.profiles t ON p.tenant_id = t.id
LEFT JOIN public.profiles a ON p.agency_id = a.id;

ALTER VIEW public.properties_with_names SET (security_invoker = on);
```

### 3.2 `view_agency_financial_ledger`
Acentelerin finansal yönetim paneli için tek doğruluk kaynağıdır (Single Source of Truth - SSOT).
`rent_payments` tablosundaki kiraları ve kurum faturalarını (ay ve başlık bazında PostgreSQL `DISTINCT ON` ile tekilleştirerek) ile `maintenance_requests` (bakım talepleri) ve `maintenance_charges` (rücu/mahsup masraf paylaştırma) kayıtlarını tek bir standart satır formatında birleştirir.

İçerdiği hazır KPI bayrakları ve alanlar:
- `dispute_reason`, `disputed_at`: Kiracının veya ev sahibinin borç/fatura itiraz açıklaması ve tarihi.
- `is_pending_approval`: Beyan edilmiş (`declared`) veya kiracı tarafından itiraz edilmiş (`disputed`), acente aksiyonu bekleyen ödeme veya bakım onayları.
- `is_unentered_bill`: Tutar = 0 olan ev sahibi veya dahil faturalar.
- `is_overdue`: Vadesi geçmiş, ödenmemiş borçlar (amount > 0).
- `is_rent_collected`: Tahsil edilen kira tutarı.
- `is_bills_collected`: Kiracıdan tahsil edilen faturalar (receiver_type = 'owner').
- `is_bills_to_institutions`: Kurumlara ödenen faturalar (receiver_type = 'included').
- `is_maintenance_paid`: Ev sahibi veya acente tarafından karşılanan, tahsilatı tamamlanmış bakım masrafları.
- `is_maintenance_owed_to_agency`: Acentenin peşin ödediği ve ev sahibinin acenteye borçlu olduğu masraflar.
- `is_unpaid_maintenance`: Onaylanmış ama henüz ödenmemiş bakım masrafları.
- `is_unpaid_bills_to_institutions`: Kurumlara henüz ödenmemiş faturalar.
- `is_tenant_offset`: Kiracının peşin ödediği ve kiradan mahsup edilmesi gereken masraflar.

Güvenlik: `WITH (security_invoker = true)` ile sorgulayan kullanıcının RLS izinleri işletilir.
Migration: `migrations/2026-11-18_view_agency_financial_ledger.sql`

---

## 4. Saklı Yordamlar ve RPC Fonksiyonları (Stored Procedures & Complete SQL Bodies)

Aşağıda veritabanında yer alan 14 adet saklı yordamın ve RPC fonksiyonunun **EKSİKSİZ VE TAM PL/pgSQL SQL KODLARI** yer almaktadır:

### 4.1 `generate_missing_rent_payments`
**Açıklama**: Mülkün aktif sözleşmesine bağlı olarak aylık kira ve ev sahibine ödenecek yan gider kalemlerini otomatik üretir, 5 günden eski ödenmiş beyanlarını otomatik onaylar.

```sql
CREATE FUNCTION public.generate_missing_rent_payments(p_property_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
DECLARE
  v_contract_id   uuid;
  v_start_date    date;
  v_end_date      date;
  v_current_date  date;
  v_monthly_rent  numeric;
  v_currency      text;
  v_tenant_id     uuid;
  v_due_day       integer;
  v_expenses_cfg  jsonb;
  v_expense       jsonb;
  v_exp_name      text;
  v_exp_amount    numeric;
  v_exp_receiver  text;
  v_approved_row  record;
BEGIN
  -- Get the ACTIVE contract for the property
  SELECT id, start_date, monthly_rent, currency, tenant_id,
         COALESCE(due_day, 1), COALESCE(expenses_config, '[]'::jsonb)
  INTO v_contract_id, v_start_date, v_monthly_rent, v_currency, v_tenant_id, v_due_day, v_expenses_cfg
  FROM public.contracts
  WHERE property_id = p_property_id 
    AND status = 'active'
    AND (start_date IS NULL OR start_date <= CURRENT_DATE)
  ORDER BY 
    CASE 
      WHEN start_date <= CURRENT_DATE AND (end_date IS NULL OR end_date >= CURRENT_DATE) THEN 1
      WHEN start_date <= CURRENT_DATE THEN 2
      ELSE 3
    END,
    start_date DESC NULLS LAST,
    updated_at DESC
  LIMIT 1;

  -- No active contract → nothing to do
  -- Note: v_tenant_id can be NULL for offline / physical contracts managed by agencies
  IF v_contract_id IS NULL OR v_monthly_rent IS NULL THEN
    RETURN;
  END IF;

  -- AUTO-APPROVE: Mark 'declared' as 'paid' after 5 days
  FOR v_approved_row IN
    UPDATE public.rent_payments
    SET status = 'paid', paid_at = (declared_at + interval '5 days')
    WHERE contract_id = v_contract_id
      AND status = 'declared'
      AND declared_at < (now() - interval '5 days')
    RETURNING id, due_date
  LOOP
    INSERT INTO public.activity_logs (property_id, type, metadata)
    VALUES (p_property_id, 'rent_auto_approved',
            jsonb_build_object('month', v_approved_row.due_date));
  END LOOP;

  -- CLEANUP: Remove pending rows before contract start month
  DELETE FROM public.rent_payments
  WHERE contract_id = v_contract_id
    AND status = 'pending'
    AND date_trunc('month', due_date) < date_trunc('month', v_start_date);

  -- Generate rows from start up to and including the CURRENT month (not future)
  v_current_date := (date_trunc('month', v_start_date) + (v_due_day - 1) * interval '1 day')::date;
  v_end_date     := (date_trunc('month', now()) + (v_due_day - 1) * interval '1 day')::date;

  WHILE v_current_date <= v_end_date LOOP

    -- A. Ana kira satırı
    INSERT INTO public.rent_payments
      (property_id, contract_id, tenant_id, amount, currency, due_date, status, title, receiver_type)
    VALUES
      (p_property_id, v_contract_id, v_tenant_id, v_monthly_rent, v_currency, v_current_date, 'pending', 'Kira', 'owner')
    ON CONFLICT (contract_id, due_date, title)
    DO UPDATE SET
      amount    = EXCLUDED.amount,
      currency  = EXCLUDED.currency,
      tenant_id = COALESCE(EXCLUDED.tenant_id, rent_payments.tenant_id)
    WHERE rent_payments.status = 'pending';

    -- B. Masraf kalemleri: sadece receiver = 'owner' (kiracı → ev sahibi) olanlar
    IF jsonb_array_length(v_expenses_cfg) > 0 THEN
      FOR v_expense IN SELECT jsonb_array_elements(v_expenses_cfg)
      LOOP
        v_exp_name     := v_expense->>'name';
        v_exp_amount   := COALESCE((v_expense->>'amount')::numeric, 0);
        v_exp_receiver := v_expense->>'receiver';

        IF v_exp_name IS NOT NULL AND v_exp_receiver = 'owner' THEN
          INSERT INTO public.rent_payments
            (property_id, contract_id, tenant_id, amount, currency, due_date, status, title, receiver_type)
          VALUES
            (p_property_id, v_contract_id, v_tenant_id, v_exp_amount, v_currency, v_current_date, 'pending', v_exp_name, 'owner')
          ON CONFLICT (contract_id, due_date, title)
          DO UPDATE SET
            -- If an invoice was uploaded OR the amount is manually set (> 0), DO NOT overwrite it!
            amount    = CASE 
                          WHEN rent_payments.invoice_url IS NOT NULL THEN rent_payments.amount 
                          WHEN rent_payments.amount > 0 THEN rent_payments.amount 
                          ELSE EXCLUDED.amount 
                        END,
            currency  = CASE 
                          WHEN rent_payments.invoice_url IS NOT NULL THEN rent_payments.currency 
                          WHEN rent_payments.amount > 0 THEN rent_payments.currency 
                          ELSE EXCLUDED.currency 
                        END,
            tenant_id = COALESCE(EXCLUDED.tenant_id, rent_payments.tenant_id)
          WHERE rent_payments.status = 'pending';
        END IF;
      END LOOP;
    END IF;

    v_current_date := (date_trunc('month', v_current_date + interval '1.5 month') + (v_due_day - 1) * interval '1 day')::date;
  END LOOP;
END;
$$;
```

---

### 4.2 `accept_contract`
**Açıklama**: Davet token'ı üzerinden kiracının sözleşmeyi kabul etmesini sağlar. Kiracıyı mülke atar ve sözleşmeyi aktif yapar.

```sql
CREATE OR REPLACE FUNCTION public.accept_contract(contract_token text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_contract_id UUID;
    v_property_id UUID;
    v_invitee_email TEXT;
    v_current_tenant_id UUID;
    v_current_status public.contract_status;
    v_user_id UUID;
    v_user_email TEXT;
    v_rent NUMERIC;
    v_deposit NUMERIC;
    v_currency TEXT;
    v_due_day INTEGER;
    v_start_date TIMESTAMPTZ;
    v_end_date TIMESTAMPTZ;
    v_contract_url TEXT;
BEGIN
    v_user_id := auth.uid();
    v_user_email := auth.jwt() ->> 'email';

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- 1. Token ile veya (token null ise) kullanıcının e-postası ile sözleşmeyi bul
    SELECT 
        id, property_id, invitee_email, tenant_id, status,
        monthly_rent, deposit_amount, currency, due_day, start_date, end_date, contract_url
    INTO 
        v_contract_id, v_property_id, v_invitee_email, v_current_tenant_id, v_current_status,
        v_rent, v_deposit, v_currency, v_due_day, v_start_date, v_end_date, v_contract_url
    FROM public.contracts
    WHERE (
        (contract_token IS NOT NULL AND contract_token != '' AND token = contract_token)
        OR (
            (contract_token IS NULL OR contract_token = '') 
            AND invitee_email IS NOT NULL 
            AND LOWER(invitee_email) = LOWER(v_user_email)
            AND (tenant_id IS NULL OR tenant_id = v_user_id)
        )
    )
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Contract not found or already accepted';
    END IF;

    -- 2. Idempotent check: if user already accepted this contract, succeed gracefully
    IF v_current_tenant_id = v_user_id AND v_current_status = 'active' THEN
        UPDATE public.properties
        SET tenant_id = v_user_id
        WHERE id = v_property_id AND tenant_id IS NULL;
        RETURN;
    END IF;

    -- 3. Prevent overwriting another tenant
    IF v_current_tenant_id IS NOT NULL AND v_current_tenant_id != v_user_id THEN
        RAISE EXCEPTION 'This contract is already assigned to another tenant';
    END IF;

    -- 4. Update contract status and assign tenant
    UPDATE public.contracts
    SET status = 'active',
        tenant_id = v_user_id,
        updated_at = now()
    WHERE id = v_contract_id;

    -- 5. Sync property primary tenant_id
    UPDATE public.properties
    SET tenant_id = v_user_id
    WHERE id = v_property_id;

    -- 6. Sync leases table if it exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'leases') THEN
        INSERT INTO public.leases (property_id, tenant_id, tenant_email, start_date, end_date, status, contract_pdf_url, invitation_token)
        VALUES (v_property_id, v_user_id, v_user_email, v_start_date::date, v_end_date::date, 'active', v_contract_url, contract_token)
        ON CONFLICT (invitation_token) DO UPDATE 
        SET tenant_id = v_user_id, status = 'active';
    END IF;

    -- 7. Sync invitations table if invitation exists
    UPDATE public.invitations
    SET status = 'accepted'
    WHERE (contract_id = v_contract_id OR token = contract_token) AND status = 'pending';
END;
$$;
```

---

### 4.3 `accept_invitation`
**Açıklama**: Mülk davet jetonunu doğrular, kiracıyı mülkle ve sözleşmeyle eşleştirir, sözleşmeyi aktif yapar ve leases tablosunu senkronize eder.

```sql
CREATE OR REPLACE FUNCTION public.accept_invitation(p_invite_token text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_property_id UUID;
    v_contract_id UUID;
    v_invitee_email TEXT;
    v_user_id UUID;
    v_user_email TEXT;
    v_start_date DATE;
    v_end_date DATE;
    v_contract_url TEXT;
BEGIN
    v_user_id := auth.uid();
    v_user_email := auth.jwt() ->> 'email';

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    SELECT property_id, contract_id, invitee_email 
    INTO v_property_id, v_contract_id, v_invitee_email
    FROM public.invitations
    WHERE token = p_invite_token AND status = 'pending'
    FOR UPDATE;

    IF NOT FOUND THEN
        -- Fallback: check if this token exists directly in contracts table
        IF EXISTS (SELECT 1 FROM public.contracts WHERE token = p_invite_token) THEN
            PERFORM public.accept_contract(p_invite_token);
            RETURN;
        END IF;
        RAISE EXCEPTION 'Invitation not found or already accepted';
    END IF;

    -- Email soft check
    IF v_invitee_email IS NOT NULL AND v_invitee_email != '' THEN
        IF LOWER(v_invitee_email) != LOWER(COALESCE(v_user_email, ''))
           AND COALESCE(v_user_email, '') NOT LIKE '%@privaterelay.appleid.com' THEN
            RAISE EXCEPTION 'This invitation was sent to %, but you are logged in as %', 
                v_invitee_email, v_user_email;
        END IF;
    END IF;

    -- Update invitation status
    UPDATE public.invitations
    SET status = 'accepted'
    WHERE token = p_invite_token;

    -- Update contract if associated
    IF v_contract_id IS NOT NULL THEN
        SELECT start_date::date, end_date::date, contract_url
        INTO v_start_date, v_end_date, v_contract_url
        FROM public.contracts
        WHERE id = v_contract_id;

        UPDATE public.contracts
        SET status = 'active',
            tenant_id = v_user_id,
            updated_at = now()
        WHERE id = v_contract_id;
    ELSE
        SELECT start_date::date, end_date::date, contract_url
        INTO v_start_date, v_end_date, v_contract_url
        FROM public.contracts
        WHERE property_id = v_property_id AND (status IN ('pending', 'active') AND (tenant_id IS NULL OR tenant_id = v_user_id))
        ORDER BY created_at DESC
        LIMIT 1;

        UPDATE public.contracts
        SET status = 'active',
            tenant_id = v_user_id,
            updated_at = now()
        WHERE property_id = v_property_id AND (status IN ('pending', 'active') AND (tenant_id IS NULL OR tenant_id = v_user_id));
    END IF;

    -- Sync leases
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'leases') THEN
        INSERT INTO public.leases (property_id, tenant_id, tenant_email, start_date, end_date, status, contract_pdf_url, invitation_token)
        VALUES (v_property_id, v_user_id, v_user_email, v_start_date, v_end_date, 'active', v_contract_url, p_invite_token)
        ON CONFLICT (invitation_token) DO UPDATE
        SET tenant_id = v_user_id, status = 'active';
    END IF;

    -- Update property
    UPDATE public.properties
    SET tenant_id = v_user_id
    WHERE id = v_property_id;
END;
$$;

    INSERT INTO leases (property_id, tenant_id, tenant_email, start_date, end_date, status, contract_pdf_url, invitation_token)
    VALUES (v_property_id, v_user_id, v_user_email, v_start_date, v_end_date, 'active', v_contract_url, p_invite_token)  -- ← p_ prefix
    ON CONFLICT (invitation_token) DO NOTHING;

    UPDATE properties
    SET tenant_id = v_user_id
    WHERE id = v_property_id AND tenant_id IS NULL;

END;
$$;
```

---

### 4.4 `propose_contract_changes`
**Açıklama**: Sözleşme şartlarında (kira, depozito, son ödeme günü, giderler vb.) çift taraflı revizyon teklifi başlatır.

```sql
CREATE FUNCTION public.propose_contract_changes(p_contract_id uuid, p_changes jsonb) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_current_status TEXT;
  v_landlord_id UUID;
  v_tenant_id UUID;
BEGIN
  SELECT status::text, landlord_id, tenant_id
  INTO v_current_status, v_landlord_id, v_tenant_id
  FROM contracts
  WHERE id = p_contract_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;

  -- Security check: Only participants can propose changes
  IF auth.uid() NOT IN (v_landlord_id, v_tenant_id) THEN
    RAISE EXCEPTION 'Unauthorized: Only landlord or tenant can propose terms/counter-offers';
  END IF;

  -- Logic depends on who is proposing and what is the current state
  IF auth.uid() = v_landlord_id AND (v_current_status = 'negotiating' OR v_current_status = 'pending') THEN
    -- LANDLORD updating initial draft/invite
    UPDATE contracts
    SET
      monthly_rent     = COALESCE((p_changes->>'monthly_rent')::NUMERIC, monthly_rent),
      currency         = COALESCE(p_changes->>'currency', currency),
      deposit_amount   = COALESCE((p_changes->>'deposit_amount')::NUMERIC, deposit_amount),
      deposit_currency = COALESCE(p_changes->>'deposit_currency', p_changes->>'currency', deposit_currency),
      due_day          = COALESCE((p_changes->>'due_day')::INTEGER, due_day),
      start_date       = COALESCE((p_changes->>'start_date')::TIMESTAMPTZ, start_date),
      end_date         = COALESCE((p_changes->>'end_date')::TIMESTAMPTZ, end_date),
      expenses_config  = COALESCE(p_changes->'expenses_config', expenses_config),
      tenant_feedback  = NULL,
      proposed_changes = NULL,
      proposed_by      = NULL,
      status           = 'pending'::public.contract_status,
      updated_at       = now()
    WHERE id = p_contract_id;
  ELSE
    -- ANY PARTY proposing a revision to be accepted by the other
    UPDATE contracts
    SET
      proposed_changes = p_changes,
      proposed_by      = auth.uid(),
      status           = 'revision_requested'::public.contract_status,
      updated_at       = now()
    WHERE id = p_contract_id;
  END IF;
END;
$$;
```

---

### 4.5 `accept_proposed_changes`
**Açıklama**: Teklif edilen sözleşme revizyonunu kabul ederek ana sözleşme sütunlarını günceller.

```sql
CREATE FUNCTION public.accept_proposed_changes(p_contract_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_landlord_id UUID;
  v_tenant_id UUID;
  v_proposed_by UUID;
  v_changes JSONB;
  v_current_end_date TIMESTAMPTZ;
  v_prev_status TEXT;
BEGIN
  -- We assume if status was revision_requested, and it wasn't active, it should go back to its transition state
  SELECT landlord_id, tenant_id, proposed_by, proposed_changes, end_date, status::text
  INTO v_landlord_id, v_tenant_id, v_proposed_by, v_changes, v_current_end_date, v_prev_status
  FROM contracts
  WHERE id = p_contract_id AND status IN ('revision_requested', 'termination_requested');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found or not in a pending state';
  END IF;

  IF auth.uid() NOT IN (v_landlord_id, v_tenant_id) THEN
    RAISE EXCEPTION 'Only participants can accept proposed changes';
  END IF;

  IF auth.uid() = v_proposed_by THEN
    RAISE EXCEPTION 'You cannot accept your own proposed changes';
  END IF;

  IF v_changes IS NULL THEN
    RAISE EXCEPTION 'No proposed changes found';
  END IF;

  -- Handle Termination Proposal
  IF v_changes ? 'is_termination' AND (v_changes->>'is_termination')::boolean = true THEN
    UPDATE contracts
    SET
      end_date = (v_changes->>'new_end_date')::timestamptz,
      status = 'active',
      termination_approved = true,
      proposed_changes = NULL,
      proposed_by = NULL,
      updated_at = now()
    WHERE id = p_contract_id;
  ELSE
    -- Handle standard Revision Proposal
    UPDATE contracts
    SET
      monthly_rent      = COALESCE((v_changes->>'monthly_rent')::numeric,         monthly_rent),
      deposit_amount    = COALESCE((v_changes->>'deposit_amount')::numeric,       deposit_amount),
      due_day           = COALESCE((v_changes->>'due_day')::integer,              due_day),
      currency          = COALESCE(v_changes->>'currency',                         currency),
      start_date        = COALESCE((v_changes->>'start_date')::timestamptz,       start_date),
      end_date          = COALESCE((v_changes->>'end_date')::timestamptz,         end_date),
      tax_type          = COALESCE((v_changes->>'tax_type')::public.tax_type,     tax_type),
      expenses_config   = COALESCE(v_changes->'expenses_config',                  expenses_config),
      proposed_changes  = NULL,
      proposed_by       = NULL,
      -- If tenant has already joined, it stays active, else stays pending
      status            = CASE 
                            WHEN v_tenant_id IS NOT NULL THEN 'active'::public.contract_status
                            ELSE 'pending'::public.contract_status
                          END,
      updated_at        = now()
    WHERE id = p_contract_id;
  END IF;
END;
$$;
```

---

### 4.6 `decline_proposed_changes`
**Açıklama**: Sözleşme revizyon teklifini reddederek sözleşmeyi önceki aktif/bekleyen durumuna döndürür.

```sql
CREATE FUNCTION public.decline_proposed_changes(p_contract_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_landlord_id UUID;
  v_tenant_id UUID;
  v_proposed_by UUID;
  v_current_status TEXT;
  v_has_active_invite BOOLEAN;
BEGIN
  SELECT landlord_id, tenant_id, proposed_by, status::text
  INTO v_landlord_id, v_tenant_id, v_proposed_by, v_current_status
  FROM contracts
  WHERE id = p_contract_id AND status IN ('revision_requested', 'negotiating', 'termination_requested');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found or not in a negotiable state';
  END IF;

  -- Security: Anyone who is a participant can decline/cancel
  IF auth.uid() NOT IN (v_landlord_id, v_tenant_id) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Determine the fallback status
  -- Logic: If it has a tenant_id, it means the tenant has already joined, so return to 'active'.
  -- If it was a termination request, it must go back to 'active'.
  -- If no tenant_id, it's still in the invitation/draft phase, so return to 'pending'.
  UPDATE contracts
  SET
    proposed_changes = NULL,
    proposed_by      = NULL,
    tenant_feedback  = NULL,
    status           = CASE 
                        WHEN v_current_status = 'termination_requested' THEN 'active'::public.contract_status
                        WHEN v_tenant_id IS NOT NULL THEN 'active'::public.contract_status
                        ELSE 'pending'::public.contract_status
                      END,
    updated_at       = now()
  WHERE id = p_contract_id;
END;
$$;
```

---

### 4.7 `propose_contract_termination`
**Açıklama**: Yürürlükteki sözleşmenin vaktinden önce sonlandırılması için erken fesih talebi başlatır.

```sql
CREATE FUNCTION public.propose_contract_termination(p_contract_id uuid, p_termination_date timestamp with time zone) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_landlord_id UUID;
  v_tenant_id UUID;
  v_status TEXT;
BEGIN
  SELECT landlord_id, tenant_id, status::text
  INTO v_landlord_id, v_tenant_id, v_status
  FROM contracts
  WHERE id = p_contract_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;

  IF auth.uid() NOT IN (v_landlord_id, v_tenant_id) THEN
    RAISE EXCEPTION 'Only the landlord or tenant can propose termination';
  END IF;

  IF v_status != 'active' THEN
    RAISE EXCEPTION 'Cannot propose termination on a contract with status: %', v_status;
  END IF;

  UPDATE contracts
  SET
    proposed_changes = jsonb_build_object(
      'is_termination', true,
      'new_end_date', p_termination_date
    ),
    proposed_by = auth.uid(),
    status = 'termination_requested',
    updated_at = now()
  WHERE id = p_contract_id;
END;
$$;
```

---

### 4.8 `leave_property`
**Açıklama**: Kiracının evden ayrılması durumunda mülk ilişkisini temizler ve aktif sözleşmeyi expired durumuna getirir.

```sql
CREATE FUNCTION public.leave_property(p_property_id uuid, p_invite_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
DECLARE
    v_landlord_id uuid;
    v_tenant_id uuid;
BEGIN
    -- 1. Get property ownership info
    SELECT landlord_id, tenant_id INTO v_landlord_id, v_tenant_id
    FROM properties
    WHERE id = p_property_id;

    -- 2. Security Check: Only the landlord or the current tenant can call this
    IF auth.uid() != v_landlord_id AND auth.uid() != v_tenant_id THEN
        RAISE EXCEPTION 'Unauthorized: Only the landlord or the tenant of this property can perform this action.';
    END IF;

    -- 3. Atomically clear the property and delete the invitation
    
    -- Clear tenant from property
    UPDATE properties
    SET tenant_id = NULL
    WHERE id = p_property_id;

    -- Delete the specific invitation record
    DELETE FROM invitations
    WHERE id = p_invite_id AND property_id = p_property_id;

END;
$$;
```

---

### 4.9 `delete_own_account`
**Açıklama**: Giriş yapmış kullanıcının profilini ve auth.users hesabını güvenli bir şekilde siler.

```sql
CREATE FUNCTION public.delete_own_account() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- 1. Giriş yapmış kullanıcının ID'sini al
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- 2. Kiracı (Tenant) referanslarını temizle
  -- Mülkleri ve kontratları silmiyoruz, sadece kiracı referansını boşa çıkarıyoruz
  UPDATE public.properties SET tenant_id = NULL WHERE tenant_id = v_user_id;
  UPDATE public.contracts SET tenant_id = NULL WHERE tenant_id = v_user_id;
  
  -- 3. İlişkili kiracı kayıtlarını (leases) sil
  DELETE FROM public.leases WHERE tenant_id = v_user_id;

  -- 4. Bakım talepleri (maintenance_requests) referanslarını temizle
  UPDATE public.maintenance_requests SET reporter_id = NULL WHERE reporter_id = v_user_id;

  -- 5. Eğer kullanıcı bir ev sahini (Landlord) ise, ona ait mülkleri sil
  -- (Bu işlem cascade sayesinde o mülke ait ödemeleri ve kontratları da temizler)
  DELETE FROM public.properties WHERE landlord_id = v_user_id;

  -- 6. Kullanıcının profilini sil
  DELETE FROM public.profiles WHERE id = v_user_id;

  -- 7. Son olarak auth.users tablosundan sil (Bu asıl hesabı yok eder)
  DELETE FROM auth.users WHERE id = v_user_id;
END;
$$;
```

---

### 4.10 `delete_old_notifications`
**Açıklama**: 30 günden eski bildirimleri veritabanından temizler.

```sql
CREATE FUNCTION public.delete_old_notifications() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
BEGIN
  DELETE FROM public.notifications
  WHERE created_at < now() - interval '1 month';
END;
$$;
```

---

### 4.11 `handle_new_user`
**Açıklama**: Yeni kaydolan auth kullanıcısı için otomatik profiles kaydı oluşturur.

```sql
CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Kullanıcı'),
    COALESCE(new.raw_user_meta_data->>'role', 'tenant') -- Rol yoksa 'tenant' olarak kaydet
  );
  RETURN new;
END;
$$;
```

---

### 4.12 `check_is_landlord_of_property`
**Açıklama**: Kullanıcının verilen mülkün ev sahibi olup olmadığını doğrular.

```sql
CREATE FUNCTION public.check_is_landlord_of_property(p_id uuid, u_id uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.properties WHERE id = p_id AND landlord_id = u_id
  );
END;
$$;
```

---

### 4.13 `check_is_tenant_of_property`
**Açıklama**: Kullanıcının verilen mülkün kiracısı olup olmadığını doğrular.

```sql
CREATE FUNCTION public.check_is_tenant_of_property(p_id uuid, u_id uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.leases WHERE property_id = p_id AND tenant_id = u_id
  );
END;
$$;
```

---

### 4.14 `update_updated_at_column`
**Açıklama**: Tablo güncellemelerinde updated_at alanını otomatik güncelleyen tetikleyici fonksiyonu.

```sql
CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;
```

### 4.14.1 `verify_agency_demo_token(p_token UUID)`
**Açıklama**: E-posta doğrulama token'ını kontrol ederek acente kullanıcısını yetkilendirir ve oturum açmasını sağlar.
- **Otomatik Süre Yenileme**: Eğer bağlantı süresi dolmuşsa (`token_expires_at < now()`) hata fırlatmak yerine token ve profil süresini (`demo_expires_at`) **3 gün daha uzatır** (`now() + interval '3 days'`).
- **Koşullu Portföy Üretimi ("Data yoksa tekrar üret, varsa dokunma")**: Acenteye ait mülk kaydı (`properties`) yoksa `generate_agency_demo_data()` tetiklenerek 10 dairelik örnek portföy hazırlanır; mevcut mülkler varsa dokunulmaz.
- Geriye `was_expired: boolean` ve acente giriş parametrelerini döner.

---

### 4.15 `generate_agency_demo_data(p_agency_id UUID)`
**Açıklama**: Verilen acente kimliği için 10 daire, 10 sözleşme, standart Stanomer formatında (`title = 'Kira'`, `receiver_type = 'owner'`) geçmiş ve cari ay ödemeleri, Sırpça bakım talepleri, mesajlar ve masraf kayıtlarından oluşan tam teşekküllü gerçekçi bir sandbox portföyü üretir. Acente profilini `is_demo = true` ve `demo_expires_at = now() + 3 days` olarak işaretler.

---

### 4.16 `clear_agency_demo_data(p_agency_id UUID)`
**Açıklama**: Belirtilen acenteye ait tüm demo mülkleri, sözleşmeleri, ödemeleri, bakım kayıtlarını (`maintenance_requests`, `maintenance_charges`, `maintenance_messages`), aktivite loglarını, sahiplik/davet kayıtlarını (`property_owners`, `invitations`), Portfolio & Distribution tablolarını (`listings`, `listing_images`, `agency_leads`) ve 8 karakterlik acente önekiyle üretilen ilişkili sentetik demo kullanıcıları (`@demo.stanomer.local`) temizler. Acente profilini korur.

---

### 4.17 `cleanup_expired_demo_data()`
**Açıklama**: 7 günlük deneme süresi (`demo_expires_at < now()`) dolan acentelerin demo portföy verilerini otomatik olarak temizler. Acente profili korunur ve yeniden portföy oluşturma çağrısına hazır bırakılır.

---

### 4.18 `update_agency_demo_theme(p_agency_id UUID, p_logo_url TEXT, p_website_url TEXT, p_color_scheme JSONB)`
**Açıklama**: Demo veya normal acentenin profil logosunu (`logo_url`), web sitesini (`website_url`) ve kurumsal renk paletini (`color_scheme`) güvenli şekilde (`SECURITY DEFINER`) günceller. Acente dashboard ve web scraper entegrasyonu tarafından kullanılır.

---

### 4.19 GoTrue Uyumluluğu & Token / Kimlik Yönetimi
**Açıklama**: Supabase Auth (GoTrue Go runtime) motorunun `Scan error on column ... converting NULL to string is unsupported` (500 Database error querying schema) hatasını önlemek için `verify_agency_demo_token` ve ilgili fonksiyonlarda `confirmation_token`, `recovery_token`, `email_change` kolonları `NULL` yerine boş dize (`''`) olarak yazılır ve `auth.identities` kaydı otomatik oluşturulur.

---

### 4.20 `request_password_reset(p_email TEXT)`
**Kullanım Amacı**: Şifre sıfırlama talebinde bulunan e-postanın kayıtlı ve e-posta tabanlı olup olmadığını doğrular, 6 haneli tek kullanımlık doğrulama kodu ve UUID token üretir.
```sql
CREATE OR REPLACE FUNCTION public.request_password_reset(p_email TEXT)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
...
$$;
```

---

### 4.21 `verify_and_reset_password(p_email TEXT, p_token_or_code TEXT, p_new_password TEXT)`
**Kullanım Amacı**: Kullanıcının girdiği 6 haneli kodu veya bağlantıdaki UUID token'ı doğrular. Süresi dolmamışsa ve hatalı deneme limiti (5) aşılmamışsa, kullanıcının şifresini bcrypt (`extensions.crypt`) ile günceller ve token'ı kullanıldı (`used_at`) olarak işaretler.
```sql
CREATE OR REPLACE FUNCTION public.verify_and_reset_password(
    p_email TEXT,
    p_token_or_code TEXT,
    p_new_password TEXT
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
...
$$;
```

---

### 4.22 `get_invite_details(p_token TEXT)`
**Kullanım Amacı**: Davet token'ı (`token`) üzerinden hem `contracts` (henüz sahiplenilmemiş / pending kiracı sözleşmeleri) hem de `invitations` (ev sahibi mülkiyet devri / kiracı davetleri) kayıtlarını RLS kısıtlamalarına takılmadan güvenlik tanımlı (`SECURITY DEFINER`) olarak çözer ve `active_contract` alanı ile birlikte detaylı JSON nesnesi döner.
```sql
CREATE OR REPLACE FUNCTION public.get_invite_details(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_invite_json JSONB;
    v_contract_json JSONB;
BEGIN
    SELECT (to_jsonb(c.*) || jsonb_build_object(
        'type', 'contract',
        'active_contract', to_jsonb(c.*),
        'properties', jsonb_build_object(
            'id', p.id,
            'name', p.name,
            'title', p.title,
            'address', p.address,
            'default_monthly_rent', p.default_monthly_rent,
            'default_deposit_amount', p.default_deposit_amount,
            'currency', p.currency,
            'landlord_id', p.landlord_id,
            'tenant_id', p.tenant_id,
            'agency_id', p.agency_id,
            'landlord_name', p.landlord_name,
            'landlord_email', p.landlord_email,
            'landlord_phone', p.landlord_phone
        )
    ))
    INTO v_contract_json
    FROM public.contracts c
    JOIN public.properties p ON p.id = c.property_id
    WHERE c.token = p_token
      AND (c.status IN ('pending', 'negotiating', 'revision_requested') OR (c.status = 'active' AND c.tenant_id IS NULL))
    ORDER BY c.created_at DESC
    LIMIT 1;

    SELECT (to_jsonb(i.*) || jsonb_build_object(
        'type', CASE WHEN i.target_role = 'landlord' THEN 'landlord_ownership' ELSE COALESCE(v_contract_json->>'type', 'invitation') END,
        'active_contract', COALESCE(
            v_contract_json,
            (
                SELECT to_jsonb(c2.*)
                FROM public.contracts c2
                WHERE (c2.id = i.contract_id OR c2.property_id = i.property_id)
                  AND c2.status IN ('pending', 'negotiating', 'active', 'revision_requested')
                ORDER BY c2.created_at DESC
                LIMIT 1
            )
        ),
        'properties', jsonb_build_object(
            'id', p.id,
            'name', p.name,
            'title', p.title,
            'address', p.address,
            'default_monthly_rent', p.default_monthly_rent,
            'default_deposit_amount', p.default_deposit_amount,
            'currency', p.currency,
            'landlord_id', p.landlord_id,
            'tenant_id', p.tenant_id,
            'agency_id', p.agency_id,
            'landlord_name', p.landlord_name,
            'landlord_email', p.landlord_email,
            'landlord_phone', p.landlord_phone
        )
    ))
    INTO v_invite_json
    FROM public.invitations i
    JOIN public.properties p ON p.id = i.property_id
    WHERE i.token = p_token
      AND i.status = 'pending'
      AND (i.expires_at IS NULL OR i.expires_at > now());

    IF v_invite_json IS NOT NULL AND (v_invite_json->>'target_role' = 'landlord' OR v_contract_json IS NULL) THEN
        RETURN v_invite_json;
    END IF;

    IF v_contract_json IS NOT NULL THEN
        RETURN v_contract_json;
    END IF;

    RETURN v_invite_json;
END;
$$;
```

### 4.23 `is_invited_to_property(check_property_id UUID, check_email TEXT)`
**Açıklama**: RLS politikalarında özyinelemeli (circular recursion) kilitlenmeleri önlemek amacıyla `SECURITY DEFINER` ve dinamik SQL (`EXECUTE`) ile çalışan yardımcı güvenlik fonksiyonudur. Belirtilen e-posta adresine ilgili mülk için bir davet olup olmadığını döner.

```sql
CREATE OR REPLACE FUNCTION public.is_invited_to_property(check_property_id UUID, check_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result BOOLEAN := FALSE;
BEGIN
  IF to_regclass('public.invitations') IS NULL THEN
    RETURN FALSE;
  END IF;
  EXECUTE 'SELECT EXISTS (
    SELECT 1 FROM public.invitations
    WHERE property_id = $1
      AND LOWER(invitee_email) = LOWER(COALESCE($2, ''''))
  )' INTO v_result USING check_property_id, check_email;
  RETURN v_result;
END;
$$;
```

### 4.24 `is_agency_of_property(check_property_id UUID, check_user_id UUID)`
**Açıklama**: Mülk veya ilişkili tabloların (kiralar, faturalar, bakım talepleri, sözleşmeler) RLS politikalarında acente yetkisini kontrol etmek üzere tasarlanmış, özyinelemeyi engelleyen `SECURITY DEFINER` yardımcı fonksiyondur.

```sql
CREATE OR REPLACE FUNCTION public.is_agency_of_property(check_property_id UUID, check_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result BOOLEAN := FALSE;
BEGIN
  IF to_regclass('public.properties') IS NULL THEN
    RETURN FALSE;
  END IF;
  EXECUTE 'SELECT EXISTS (
    SELECT 1 FROM public.properties
    WHERE id = $1
      AND agency_id = $2
  )' INTO v_result USING check_property_id, check_user_id;
  RETURN v_result;
END;
$$;
```

---

## 5. Depolama Alanları (Storage Buckets) & Erişim Politikaları

### 5.1 `receipts` (Genel Okuma / Kimlik Doğrulamalı Yükleme)
* **Public**: `true`
* **Erişim Politikaları**:
  * **Yükleme**: `bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text`
  * **Okuma**: `bucket_id = 'receipts'` (Herkese Açık)

### 5.2 `contracts` (Genel Okuma / Kimlik Doğrulamalı Yükleme)
* **Public**: `true`
* **Erişim Politikaları**:
  * **Yükleme**: `bucket_id = 'contracts' AND (storage.foldername(name))[1] = auth.uid()::text`
  * **Okuma**: `bucket_id = 'contracts'` (Herkese Açık)

### 5.3 `maintenance` & `maintenance-photos` (Genel Okuma / Kimlik Doğrulamalı Yükleme)
* **Public**: `true`
* **Erişim Politikaları**:
  * **Yükleme**: `(bucket_id = 'maintenance' OR bucket_id = 'maintenance-photos') AND auth.uid() IS NOT NULL`
  * **Okuma**: `(bucket_id = 'maintenance' OR bucket_id = 'maintenance-photos')` (Herkese Açık)
  * **Güncelleme & Silme**: `(bucket_id = 'maintenance' OR bucket_id = 'maintenance-photos') AND auth.uid() IS NOT NULL`

### 5.4 `invoices` (Mülk Bazlı Güvenli Depolama)
* **Public**: `true`
* **Erişim Politikaları**:
  * **Okuma & Yükleme & Silme**: İlgili mülkün ev sahibi, kiracısı veya yetkili acentesi (`is_agency_of_property`) ya da nesne sahibi (`auth.uid()`).

### 5.5 `aml-documents` (Private KYC/AML Arşiv Kovası — 10 Yıl Korumalı)
* **Public**: `false` (Maksimum 10 MB; yalnızca `application/pdf`, `image/jpeg`, `image/png`, `image/webp`; erişim yalnızca kısa ömürlü `createSignedUrl` ile).
* **Path Kuralı**: `{agency_id}/{aml_record_id}/{uuid}_{filename}`
* **Erişim Politikaları**:
  * **Okuma**: `public.is_agency_member(try_parse_uuid((storage.foldername(name))[1]), auth.uid())`
  * **Yükleme & Silme**: Acente üyeliği **VE** bağlı `aml_record_id` kaydının 10 yıllık arşiv kilidinde olmaması (`is_locked = FALSE` veya `CURRENT_DATE >= retention_until`).

---

## 6. Dart / Flutter Domain Model Eşleşme Tablosu

| PostgreSQL Tablosu | Dart Model Sınıfı | Dosya Yolu |
| :--- | :--- | :--- |
| `profiles` | `UserProfile` | [auth_repository.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/auth/data/auth_repository.dart) |
| `properties` | `Property` | [property.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/property/domain/property.dart) |
| `contracts` | `Contract` | [contract.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/property/domain/contract.dart) |
| `rent_payments` | `RentPayment` | [rent_payment.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/property/domain/rent_payment.dart) |
| `maintenance_requests` | `MaintenanceRequest` | [maintenance_request.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/maintenance/domain/maintenance_request.dart) |
| `maintenance_messages` | `MaintenanceMessage` | [maintenance_message.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/maintenance/domain/maintenance_message.dart) |
| `activity_logs` | `ActivityLog` | [activity_log.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/property/domain/activity_log.dart) |
| `notifications` | `NotificationItem` | [notification_item.dart](file:///Users/atilbilgeorum/projects/stanomer/lib/features/notifications/domain/notification_item.dart) |
| `agency_referral_partners` | `ReferralPartner` | [agency-referral/page.tsx](file:///Users/atilbilgeorum/projects/stanomer/website/app/agency-referral/page.tsx) |
| `agency_otp_codes` | `AgencyOtpCode` | [api/agency-stats](file:///Users/atilbilgeorum/projects/stanomer/website/app/api/agency-stats) |


---

### `public.agency_members` (Agency Team Management v0)
Bir acenteye bağlı alt operasyon kullanıcılarını (`agency_operation`) tutar. Mevcut `agency` hesapları doğal olarak **Agency Admin** kabul edilir ve yalnızca kendi `agency_id = auth.uid()` üyelerini ekleyip/güncelleyip/kaldırabilir.

| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Üyelik kaydı kimliği |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Ana acente (Agency Admin) profil ID'si |
| `user_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Alt kullanıcı (`auth.users` / `profiles`) ID'si |
| `email` | `TEXT` | **NO** | - | - | Üye e-posta adresi |
| `full_name` | `TEXT` | YES | `NULL` | - | Üye ad soyad |
| `phone_number` | `TEXT` | YES | `NULL` | - | Üye telefon numarası |
| `member_role` | `TEXT` | **NO** | `'agency_operation'` | `CHECK (member_role IN ('agency_operation'))` | Ekip içi rol |
| `status` | `TEXT` | **NO** | `'active'` | `CHECK (status IN ('active', 'suspended', 'revoked'))` | Üyelik durumu |
| `invited_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE SET NULL` | Ekleyen Agency Admin ID'si |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma zamanı |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncellenme zamanı |

- **Yardımcı Fonksiyonlar:** `public.effective_agency_id(p_user_id UUID)`, `public.is_agency_member(p_agency_id UUID, p_user_id UUID)`.
- **Migration:** `migrations/2026-11-25_agency_team_management_v0.sql`.

---

### `public.agency_tasks` (Modül Bağımsız Task Management v0)
Acente içi tüm görevleri (sıfırdan, mülk, ilan, CRM talebi veya bakım kaydı kaynaklı) tek tabloda toplar.

| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Görev kimliği |
| `agency_id` | `UUID` | **NO** | - | **FK** `REFERENCES profiles(id) ON DELETE CASCADE` | Bağlı acente (Admin) ID |
| `title` | `TEXT` | **NO** | - | - | Görev başlığı |
| `description` | `TEXT` | YES | `NULL` | - | Görev açıklaması / notlar |
| `status` | `TEXT` | **NO** | `'todo'` | `CHECK (status IN ('todo', 'in_progress', 'done', 'cancelled'))` | Görev durumu |
| `priority` | `TEXT` | **NO** | `'medium'` | `CHECK (priority IN ('low', 'medium', 'high', 'urgent'))` | Öncelik seviyesi |
| `due_date` | `DATE` | YES | `NULL` | - | Hedef bitiş tarihi |
| `source_type` | `TEXT` | **NO** | `'manual'` | `CHECK (source_type IN ('manual', 'property', 'listing', 'lead', 'maintenance'))` | Görev kaynağı |
| `property_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES properties(id) ON DELETE SET NULL` | İlişkili mülk |
| `listing_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES listings(id) ON DELETE SET NULL` | İlişkili ilan |
| `lead_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES agency_leads(id) ON DELETE SET NULL` | İlişkili CRM talebi |
| `maintenance_request_id` | `UUID` | YES | `NULL` | **FK** `REFERENCES maintenance_requests(id) ON DELETE SET NULL` | İlişkili bakım talebi |
| `assigned_to` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE SET NULL` | Atanan kullanıcı (`agency_admin` veya `agency_operation`) |
| `created_by` | `UUID` | YES | `NULL` | **FK** `REFERENCES profiles(id) ON DELETE SET NULL` | Oluşturan kullanıcı |
| `comments` | `JSONB` | **NO** | `'[]'::jsonb` | - | Görev yorumları (`[{ id, author_id, author_name, text, created_at, updated_at }]`) |
| `completed_at` | `TIMESTAMPTZ` | YES | `NULL` | - | Tamamlanma zamanı |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma zamanı |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Güncellenme zamanı |

- **RLS:** Tüm aktif acente üyeleri görevleri görür ve yorum ekleyebilir/düzenleyebilir; herkes kendine görev yaratabilir ve atanmamış görevleri üzerine alabilir; yalnızca Agency Admin (`agency_id = auth.uid()`) başkasına görev atayabilir/yeniden atayabilir.
- **Migration:** `migrations/2026-11-25_agency_tasks_v0.sql`, `migrations/2026-11-25_agency_tasks_comments.sql`.


### `public.agency_profile_requests`
`/real-estate-agencies` dizinindeki acentelerin giriş/şifre gerektirmeden profil güncelleme veya listeden çıkma taleplerini `PENDING` durumunda toplar. `public.agencies` tablosunu otomatik değiştirmez; manuel doğrulama sonrası işlenir.

| Sütun Adı | Veri Tipi | Nullable | Varsayılan Değer | Kısıtlamalar & İlişkiler | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | **PK** | Talep kimliği |
| `agency_id` | `INTEGER` | YES | `NULL` | - | Dizin acente ID'si (`agencies.id`) |
| `agency_name` | `TEXT` | **NO** | - | - | Acente adı |
| `request_type` | `TEXT` | **NO** | - | `CHECK (request_type IN ('UPDATE', 'REMOVE'))` | Talep türü |
| `contact_channel` | `TEXT` | **NO** | - | `CHECK (contact_channel IN ('EMAIL', 'VIBER', 'WHATSAPP'))` | Tercih edilen doğrulama kanalı |
| `contact_info` | `TEXT` | **NO** | - | - | E-posta veya Viber/WhatsApp numarası |
| `website_url` | `TEXT` | YES | `NULL` | - | Yeni/güncel web sitesi (`UPDATE` için opsiyonel) |
| `message` | `TEXT` | YES | `NULL` | - | Ek açıklama / düzeltme notu |
| `status` | `TEXT` | **NO** | `'PENDING'` | `CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'))` | İnceleme durumu |
| `created_at` | `TIMESTAMPTZ` | **NO** | `now()` | - | Oluşturulma zamanı |

- **RLS:** `anon` ve `authenticated` yalnızca `INSERT` yapabilir (`status = 'PENDING'`); `SELECT`, `UPDATE` ve `DELETE` tamamen kapalıdır (yalnızca `service_role` okuyup yönetebilir).
- **Migration:** `migrations/2026-12-02_agency_profile_requests.sql`.
