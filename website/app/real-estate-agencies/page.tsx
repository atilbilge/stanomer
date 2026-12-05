"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useDemoGlow } from "../../lib/useDemoGlow";
import {
  Building2,
  Search,
  MapPin,
  Phone,
  Mail,
  Globe,
  Filter,
  CheckCircle2,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  X,
  RefreshCw,
  ArrowRight,
  Copy,
  Check,
  Star,
  Award,
  Zap,
  Share2
} from "lucide-react";
import { Navbar } from "../../components/Navbar";
import { useLanguage, Language } from "../../components/LanguageProvider";
import { supabase, prodPublicClient } from "../../lib/supabaseClient";

interface PhoneItem {
  phone: string;
  is_whatsapp: boolean;
  is_viber: boolean;
}

interface CleanAgency {
  id: number;
  acente_adi: string;
  resmi_tam_unvan?: string | null;
  sehir?: string | null;
  adres?: string | null;
  web_sitesi?: string | null;
  telefonlar?: string | null;
  eposta_adresleri?: string | null;
  is_partner?: boolean | null;
  uses_stanomer?: boolean | null;
  logo_url?: string | null;
  notes?: string | null;
  country?: string | null;
  phone_items?: PhoneItem[] | null;
}

type CountryCode = "RS" | "ME" | "BA" | "HR";


interface ContactModalState {
  isOpen: boolean;
  type: "phone" | "email";
  agencyName: string;
  items: string[];
  phoneItems?: PhoneItem[];
}

const PAGE_TEXTS: Record<Language, {
  badge: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  allCountries: string;
  countryRS: string;
  countryME: string;
  countryBA: string;
  countryHR: string;
  allCities: string;
  popularLabel: string;
  loadError: string;
  retry: string;
  filterPartner: string;
  filterStanomer: string;
  foundCount: string;
  noResultsTitle: string;
  noResultsDesc: string;
  clearFilters: string;
  call: string;
  email: string;
  website: string;
  verifiedBadge: string;
  partnerBadge: string;
  stanomerBadge: string;
  loadMore: string;
  showingCount: string;
  footerRights: string;
  showPhones: string;
  showEmails: string;
  phoneModalTitle: string;
  emailModalTitle: string;
  callAction: string;
  emailAction: string;
  copyAction: string;
  copiedAction: string;
  close: string;
  ctaTitle: string;
  ctaButton: string;
  optOutText: string;
  optOutLink: string;
  profileReqTrigger: string;
  profileReqTitle: string;
  profileReqAgencyLabel: string;
  profileReqTypeLabel: string;
  profileReqTypeUpdate: string;
  profileReqTypeRemove: string;
  profileReqChannelLabel: string;
  profileReqChannelEmail: string;
  profileReqChannelViber: string;
  profileReqChannelWhatsapp: string;
  profileReqContactLabel: string;
  profileReqContactPlaceholderEmail: string;
  profileReqContactPlaceholderPhone: string;
  profileReqWebsiteLabel: string;
  profileReqWebsitePlaceholder: string;
  profileReqMessageLabel: string;
  profileReqMessagePlaceholder: string;
  profileReqSubmit: string;
  profileReqSubmitting: string;
  profileReqSuccess: string;
  profileReqErrRequired: string;
  profileReqErrEmail: string;
  profileReqErrRateLimit: string;
  profileReqErrGeneric: string;
  previewShareLink: string;
  previewLinkCopied: string;
  previewAddressLabel: string;
  previewContactLabel: string;
  previewWebsiteLabel: string;
  previewOfficialNameLabel: string;
  previewNoContact: string;
  previewVisitWebsite: string;
  previewOpenMap: string;
  previewDirectoryLabel: string;
  previewChannelsLabel: string;
  previewAllAgencies: string;
  previewOwnerPrompt: string;
  previewOwnerSub: string;
  previewAboutLabel: string;
}> = {
  TR: {
    badge: "Balkanlar Emlak Rehberi",
    title: "Emlak Acenteleri",
    subtitle: "Sırbistan, Karadağ, Bosna-Hersek ve Hırvatistan genelindeki doğrulanmış emlak acentelerini inceleyin, telefon, e-posta veya web adresleri üzerinden iletişime geçin.",
    searchPlaceholder: "Acente adı, ülke, şehir veya adres ara...",
    allCountries: "Tüm Ülkeler",
    countryRS: "Sırbistan",
    countryME: "Karadağ",
    countryBA: "Bosna-Hersek",
    countryHR: "Hırvatistan",
    allCities: "Tüm Şehirler",
    popularLabel: "Popüler:",
    loadError: "Veriler yüklenirken bir hata oluştu.",
    retry: "Tekrar Deneyin",
    filterStanomer: "Portföyünü Stanomer ile Yönetenler",
    filterPartner: "Anlaşmalı Partnerler",
    foundCount: "Acente Bulundu",
    noResultsTitle: "Acente Bulunamadı",
    noResultsDesc: "Arama kriterlerinize uygun acente bulunamadı. Lütfen farklı bir arama kelimesi veya filtre deneyin.",
    clearFilters: "Filtreleri Temizle",
    call: "Ara",
    email: "E-posta",
    website: "Web Sitesi",
    verifiedBadge: "Kayıtlı Acente",
    partnerBadge: "Stanomer Anlaşmalı Partner",
    stanomerBadge: "Portföyünü Stanomer ile Yönetiyor",
    loadMore: "Daha Fazla Acente Göster",
    showingCount: "Acente Gösteriliyor",
    footerRights: "Tüm Hakları Saklıdır.",
    showPhones: "Telefon Numarasını Göster",
    showEmails: "E-posta Adresini Göster",
    phoneModalTitle: "Telefon Numaraları",
    emailModalTitle: "E-posta Adresleri",
    callAction: "Ara",
    emailAction: "E-posta Gönder",
    copyAction: "Kopyala",
    copiedAction: "Kopyalandı!",
    close: "Kapat",
    ctaTitle: "Bu sizin acenteniz mi?",
    ctaButton: "Partner olun, öne çıkın",
    optOutText: "Bu bilgiler size mi ait?",
    optOutLink: "Listeden çıkmak için bize ulaşın",
    profileReqTrigger: "Profili güncelle veya kaldır",
    profileReqTitle: "Profili Güncelle / Kaldır",
    profileReqAgencyLabel: "Acente",
    profileReqTypeLabel: "Talep Türü",
    profileReqTypeUpdate: "Bilgileri Güncelle / Web Sitesi Ekle",
    profileReqTypeRemove: "Profili Kaldır",
    profileReqChannelLabel: "İletişim Kanalı",
    profileReqChannelEmail: "E-posta",
    profileReqChannelViber: "Viber",
    profileReqChannelWhatsapp: "WhatsApp",
    profileReqContactLabel: "E-posta, Viber veya WhatsApp",
    profileReqContactPlaceholderEmail: "ornek@acente.rs",
    profileReqContactPlaceholderPhone: "+381 60 123 4567",
    profileReqWebsiteLabel: "Web Sitesi (opsiyonel)",
    profileReqWebsitePlaceholder: "https://acente.rs",
    profileReqMessageLabel: "Açıklama (opsiyonel)",
    profileReqMessagePlaceholder: "Güncellenecek bilgileri veya notunuzu yazın...",
    profileReqSubmit: "Talebi Gönder",
    profileReqSubmitting: "Gönderiliyor...",
    profileReqSuccess: "Talebiniz alındı, doğrulama sonrası en kısa sürede işlenecektir.",
    profileReqErrRequired: "Lütfen iletişim bilginizi girin.",
    profileReqErrEmail: "Lütfen geçerli bir e-posta adresi girin.",
    profileReqErrRateLimit: "Çok fazla talep gönderdiniz. Lütfen daha sonra tekrar deneyin.",
    profileReqErrGeneric: "Talep gönderilemedi. Lütfen tekrar deneyin.",
    previewShareLink: "Profil Linkini Kopyala",
    previewLinkCopied: "Link Kopyalandı!",
    previewAddressLabel: "Adres",
    previewContactLabel: "İletişim Bilgileri",
    previewWebsiteLabel: "Resmi Web Sitesi",
    previewOfficialNameLabel: "Resmi Unvan",
    previewNoContact: "Bu acente için kayıtlı iletişim bilgisi bulunmuyor.",
    previewVisitWebsite: "Web Sitesini Ziyaret Et",
    previewOpenMap: "Haritada Aç",
    previewDirectoryLabel: "Balkanlar Emlak Rehberi",
    previewChannelsLabel: "Doğrudan İletişim Kanalları",
    previewAllAgencies: "Tüm Acenteleri Gör",
    previewOwnerPrompt: "Bu acenteyi mi temsil ediyorsunuz?",
    previewOwnerSub: "Bilgilerinizi güncel tutun veya Stanomer ile portföyünüzü tek panelden yönetin.",
    previewAboutLabel: "Acente Hakkında"
  },
  SR_LAT: {
    badge: "Regionalni Registar Agencija — Balkan",
    title: "Agencije Za Nekretnine",
    subtitle: "Pretražite registrovane agencije za nekretnine u Srbiji, Crnoj Gori, Bosni i Hercegovini i Hrvatskoj i kontaktirajte ih direktno putem telefona, email-a ili veb sajta.",
    searchPlaceholder: "Pretraži po nazivu, državi, gradu ili adresi...",
    allCountries: "Sve države",
    countryRS: "Srbija",
    countryME: "Crna Gora",
    countryBA: "Bosna i Hercegovina",
    countryHR: "Hrvatska",
    allCities: "Svi gradovi",
    popularLabel: "Popularno:",
    loadError: "Došlo je do greške pri učitavanju podataka.",
    retry: "Pokušaj ponovo",
    filterStanomer: "Upravlja Portfolijom Putem Stanomera",
    filterPartner: "Partner Agencije",
    foundCount: "Pronađeno agencija",
    noResultsTitle: "Nijedna agencija nije pronađena",
    noResultsDesc: "Nismo pronašli agencije koje odgovaraju vašim kriterijumima. Pokušajte sa drugim parametrima.",
    clearFilters: "Očisti filtere",
    call: "Pozovi",
    email: "Email",
    website: "Veb sajt",
    verifiedBadge: "Registrovana Agencija",
    partnerBadge: "Stanomer Partner Agencija",
    stanomerBadge: "Upravlja Portfolijom Putem Stanomera",
    loadMore: "Prikaži više agencija",
    showingCount: "Prikazano agencija",
    footerRights: "Sva prava zadržana.",
    showPhones: "Prikaži telefon",
    showEmails: "Prikaži email",
    phoneModalTitle: "Brojevi telefona",
    emailModalTitle: "Email adrese",
    callAction: "Pozovi",
    emailAction: "Pošalji email",
    copyAction: "Kopiraj",
    copiedAction: "Kopirano!",
    close: "Zatvori",
    ctaTitle: "Da li je ovo vaša agencija?",
    ctaButton: "Postanite partner, istaknite se",
    optOutText: "Da li su ovi podaci vaši?",
    optOutLink: "Kontaktirajte nas za uklanjanje",
    profileReqTrigger: "Ažuriraj ili ukloni profil",
    profileReqTitle: "Ažuriraj ili ukloni profil",
    profileReqAgencyLabel: "Agencija",
    profileReqTypeLabel: "Vrsta zahteva",
    profileReqTypeUpdate: "Ažuriraj podatke / Dodaj sajt",
    profileReqTypeRemove: "Ukloni profil",
    profileReqChannelLabel: "Kanal komunikacije",
    profileReqChannelEmail: "Email",
    profileReqChannelViber: "Viber",
    profileReqChannelWhatsapp: "WhatsApp",
    profileReqContactLabel: "Email, Viber ili WhatsApp",
    profileReqContactPlaceholderEmail: "kontakt@agencija.rs",
    profileReqContactPlaceholderPhone: "+381 60 123 4567",
    profileReqWebsiteLabel: "Veb sajt (opciono)",
    profileReqWebsitePlaceholder: "https://agencija.rs",
    profileReqMessageLabel: "Kratak opis (opciono)",
    profileReqMessagePlaceholder: "Navedite podatke koje želite da izmenite ili napomenu...",
    profileReqSubmit: "Pošalji zahtev",
    profileReqSubmitting: "Slanje...",
    profileReqSuccess: "Zahtev je primljen i biće obrađen nakon provere u najkraćem roku.",
    profileReqErrRequired: "Molimo unesite kontakt podatke.",
    profileReqErrEmail: "Molimo unesite ispravnu email adresu.",
    profileReqErrRateLimit: "Poslali ste previše zahteva. Pokušajte ponovo kasnije.",
    profileReqErrGeneric: "Slanje zahteva nije uspelo. Pokušajte ponovo.",
    previewShareLink: "Kopiraj link profila",
    previewLinkCopied: "Link kopiran!",
    previewAddressLabel: "Adresa",
    previewContactLabel: "Kontakt podaci",
    previewWebsiteLabel: "Zvanični veb sajt",
    previewOfficialNameLabel: "Zvaničan naziv",
    previewNoContact: "Nema unetih kontakt podataka za ovu agenciju.",
    previewVisitWebsite: "Poseti veb sajt",
    previewOpenMap: "Otvori na mapi",
    previewDirectoryLabel: "Regionalni registar agencija — Balkan",
    previewChannelsLabel: "Direktni kanali kontakta",
    previewAllAgencies: "Prikaži sve agencije",
    previewOwnerPrompt: "Predstavljate ovu agenciju?",
    previewOwnerSub: "Ažurirajte podatke profila ili istražite kako Stanomer olakšava rad vašeg tima.",
    previewAboutLabel: "O agenciji"
  },
  SR_CYR: {
    badge: "Регионални Регистар Агенција — Балкан",
    title: "Агенције За Некретнине",
    subtitle: "Претражите регистроване агенције за некретнине у Србији, Црној Гори, Босни и Херцеговини и Хрватској и контактирајте их директно путем телефона, емаил-а или веб сајта.",
    searchPlaceholder: "Претражи по називу, држави, граду или адреси...",
    allCountries: "Све државе",
    countryRS: "Србија",
    countryME: "Црна Гора",
    countryBA: "Босна и Херцеговина",
    countryHR: "Хрватска",
    allCities: "Сви градови",
    popularLabel: "Популарно:",
    loadError: "Дошло је до грешке при учитавању података.",
    retry: "Покушај поново",
    filterStanomer: "Управља Портфолијом Путем Станомера",
    filterPartner: "Партнер Агенције",
    foundCount: "Пронађено агенција",
    noResultsTitle: "Ниједна агенција није пронађена",
    noResultsDesc: "Нисмо пронашли агенције које одговарају вашим критеријумима.",
    clearFilters: "Очисти филтере",
    call: "Позови",
    email: "Емаил",
    website: "Веб сајт",
    verifiedBadge: "Регистрована Агенција",
    partnerBadge: "Станомер Партнер Агенција",
    stanomerBadge: "Управља Портфолијом Путем Станомера",
    loadMore: "Прикажи више агенција",
    showingCount: "Приказано агенција",
    footerRights: "Сва права задржана.",
    showPhones: "Прикажи телефон",
    showEmails: "Прикажи емаил",
    phoneModalTitle: "Бројеви телефона",
    emailModalTitle: "Емаил адресе",
    callAction: "Позови",
    emailAction: "Пошаљи емаил",
    copyAction: "Копирај",
    copiedAction: "Копирано!",
    close: "Затвори",
    ctaTitle: "Да ли је ово ваша агенција?",
    ctaButton: "Постаните партнер, истакните се",
    optOutText: "Да ли су ови подаци ваши?",
    optOutLink: "Контактирајте нас за уклањање",
    profileReqTrigger: "Ажурирај или уклони профил",
    profileReqTitle: "Ажурирај или уклони профил",
    profileReqAgencyLabel: "Агенција",
    profileReqTypeLabel: "Врста захтева",
    profileReqTypeUpdate: "Ажурирај податке / Додај сајт",
    profileReqTypeRemove: "Уклони профил",
    profileReqChannelLabel: "Канал комуникације",
    profileReqChannelEmail: "Емаил",
    profileReqChannelViber: "Viber",
    profileReqChannelWhatsapp: "WhatsApp",
    profileReqContactLabel: "Емаил, Viber или WhatsApp",
    profileReqContactPlaceholderEmail: "kontakt@agencija.rs",
    profileReqContactPlaceholderPhone: "+381 60 123 4567",
    profileReqWebsiteLabel: "Веб сајт (опционо)",
    profileReqWebsitePlaceholder: "https://agencija.rs",
    profileReqMessageLabel: "Кратак опис (опционо)",
    profileReqMessagePlaceholder: "Наведите податке које желите да измените или напомену...",
    profileReqSubmit: "Пошаљи захтев",
    profileReqSubmitting: "Слање...",
    profileReqSuccess: "Захтев је примљен и биће обрађен након провере у најкраћем року.",
    profileReqErrRequired: "Молимо унесите контакт податке.",
    profileReqErrEmail: "Молимо унесите исправну емаил адресу.",
    profileReqErrRateLimit: "Послали сте превише захтева. Покушајте поново касније.",
    profileReqErrGeneric: "Слање захтева није успело. Покушајте поново.",
    previewShareLink: "Копирај линк профила",
    previewLinkCopied: "Линк копиран!",
    previewAddressLabel: "Адреса",
    previewContactLabel: "Контакт подаци",
    previewWebsiteLabel: "Званични веб сајт",
    previewOfficialNameLabel: "Званичан назив",
    previewNoContact: "Нема унетих контакт података за ову агенцију.",
    previewVisitWebsite: "Посети веб сајт",
    previewOpenMap: "Отвори на мапи",
    previewDirectoryLabel: "Регионални регистар агенција — Балкан",
    previewChannelsLabel: "Директни канали контакта",
    previewAllAgencies: "Прикажи све агенције",
    previewOwnerPrompt: "Представљате ову агенцију?",
    previewOwnerSub: "Ажурирајте податке профила или истражите како Станомер олакшава рад вашег тима.",
    previewAboutLabel: "О агенцији"
  },
  EN: {
    badge: "Balkans Real Estate Directory",
    title: "Real Estate Agencies",
    subtitle: "Explore registered real estate agencies across Serbia, Montenegro, Bosnia & Herzegovina, and Croatia and contact them directly via phone, email, or official website.",
    searchPlaceholder: "Search by agency name, country, city or address...",
    allCountries: "All Countries",
    countryRS: "Serbia",
    countryME: "Montenegro",
    countryBA: "Bosnia & Herzegovina",
    countryHR: "Croatia",
    allCities: "All Cities",
    popularLabel: "Popular:",
    loadError: "An error occurred while loading agencies.",
    retry: "Try Again",
    filterStanomer: "Manages Portfolio with Stanomer",
    filterPartner: "Official Partners",
    foundCount: "Agencies Found",
    noResultsTitle: "No Agencies Found",
    noResultsDesc: "No agencies match your search criteria. Please try adjusting your search or filters.",
    clearFilters: "Clear Filters",
    call: "Call",
    email: "Email",
    website: "Website",
    verifiedBadge: "Registered Agency",
    partnerBadge: "Official Stanomer Partner",
    stanomerBadge: "Manages Portfolio with Stanomer",
    loadMore: "Load More Agencies",
    showingCount: "Agencies Shown",
    footerRights: "All Rights Reserved.",
    showPhones: "Show Phone Number",
    showEmails: "Show Email Address",
    phoneModalTitle: "Phone Numbers",
    emailModalTitle: "Email Addresses",
    callAction: "Call",
    emailAction: "Send Email",
    copyAction: "Copy",
    copiedAction: "Copied!",
    close: "Close",
    ctaTitle: "Is this your agency?",
    ctaButton: "Become a partner, stand out",
    optOutText: "Do these details belong to you?",
    optOutLink: "Contact us to remove your listing",
    profileReqTrigger: "Update or remove profile",
    profileReqTitle: "Update or remove profile",
    profileReqAgencyLabel: "Agency",
    profileReqTypeLabel: "Request Type",
    profileReqTypeUpdate: "Update Info / Add Website",
    profileReqTypeRemove: "Remove Profile",
    profileReqChannelLabel: "Contact Channel",
    profileReqChannelEmail: "Email",
    profileReqChannelViber: "Viber",
    profileReqChannelWhatsapp: "WhatsApp",
    profileReqContactLabel: "Email, Viber or WhatsApp",
    profileReqContactPlaceholderEmail: "contact@agency.rs",
    profileReqContactPlaceholderPhone: "+381 60 123 4567",
    profileReqWebsiteLabel: "Website (optional)",
    profileReqWebsitePlaceholder: "https://agency.rs",
    profileReqMessageLabel: "Message (optional)",
    profileReqMessagePlaceholder: "Describe the changes you need or add a note...",
    profileReqSubmit: "Submit Request",
    profileReqSubmitting: "Submitting...",
    profileReqSuccess: "Your request has been received and will be processed after verification as soon as possible.",
    profileReqErrRequired: "Please enter your contact details.",
    profileReqErrEmail: "Please enter a valid email address.",
    profileReqErrRateLimit: "Too many requests. Please try again later.",
    profileReqErrGeneric: "Could not submit your request. Please try again.",
    previewShareLink: "Copy Profile Link",
    previewLinkCopied: "Link Copied!",
    previewAddressLabel: "Address",
    previewContactLabel: "Contact Details",
    previewWebsiteLabel: "Official Website",
    previewOfficialNameLabel: "Registered Name",
    previewNoContact: "No contact details listed for this agency yet.",
    previewVisitWebsite: "Visit Website",
    previewOpenMap: "Open in Maps",
    previewDirectoryLabel: "Balkans Real Estate Directory",
    previewChannelsLabel: "Direct Contact Channels",
    previewAllAgencies: "View All Agencies",
    previewOwnerPrompt: "Representing this agency?",
    previewOwnerSub: "Keep your public profile up to date or explore Stanomer tools for your team.",
    previewAboutLabel: "About the Agency"
  },
  RU: {
    badge: "Каталог Агентств Балкан",
    title: "Агентства Недвижимости",
    subtitle: "Ищите зарегистрированные агентства недвижимости по Сербии, Черногории, Боснии и Герцеговине и Хорватии и связывайтесь с ними напрямую по телефону, email или через сайт.",
    searchPlaceholder: "Поиск по названию, стране, городу или адресу...",
    allCountries: "Все страны",
    countryRS: "Сербия",
    countryME: "Черногория",
    countryBA: "Босния и Герцеговина",
    countryHR: "Хорватия",
    allCities: "Все города",
    popularLabel: "Популярные:",
    loadError: "Произошла ошибка при загрузке данных.",
    retry: "Повторить",
    filterStanomer: "Управляет Портфелем через Stanomer",
    filterPartner: "Официальные Партнеры",
    foundCount: "Агентств найдено",
    noResultsTitle: "Агентства не найдены",
    noResultsDesc: "По вашему запросу ничего не найдено. Попробуйте изменить параметры поиска.",
    clearFilters: "Сбросить фильтры",
    call: "Позвонить",
    email: "Email",
    website: "Веб-сайт",
    verifiedBadge: "Проверенное Агентство",
    partnerBadge: "Официальный Партнер Stanomer",
    stanomerBadge: "Управляет Портфелем через Stanomer",
    loadMore: "Показать больше агентств",
    showingCount: "Показано агентств",
    footerRights: "Все права защищены.",
    showPhones: "Показать телефон",
    showEmails: "Показать email",
    phoneModalTitle: "Номера телефонов",
    emailModalTitle: "Email адреса",
    callAction: "Позвонить",
    emailAction: "Написать email",
    copyAction: "Копировать",
    copiedAction: "Скопировано!",
    close: "Закрыть",
    ctaTitle: "Это ваше агентство?",
    ctaButton: "Станьте партнером, выделитесь",
    optOutText: "Эти данные принадлежат вам?",
    optOutLink: "Свяжитесь с нами для удаления",
    profileReqTrigger: "Обновить или удалить профиль",
    profileReqTitle: "Обновить или удалить профиль",
    profileReqAgencyLabel: "Агентство",
    profileReqTypeLabel: "Тип запроса",
    profileReqTypeUpdate: "Обновить данные / Добавить сайт",
    profileReqTypeRemove: "Удалить профиль",
    profileReqChannelLabel: "Канал связи",
    profileReqChannelEmail: "Email",
    profileReqChannelViber: "Viber",
    profileReqChannelWhatsapp: "WhatsApp",
    profileReqContactLabel: "Email, Viber или WhatsApp",
    profileReqContactPlaceholderEmail: "contact@agency.rs",
    profileReqContactPlaceholderPhone: "+381 60 123 4567",
    profileReqWebsiteLabel: "Веб-сайт (необязательно)",
    profileReqWebsitePlaceholder: "https://agency.rs",
    profileReqMessageLabel: "Комментарий (необязательно)",
    profileReqMessagePlaceholder: "Укажите данные для обновления или добавьте примечание...",
    profileReqSubmit: "Отправить запрос",
    profileReqSubmitting: "Отправка...",
    profileReqSuccess: "Ваш запрос получен и будет обработан после проверки в кратчайшие сроки.",
    profileReqErrRequired: "Пожалуйста, укажите контактные данные.",
    profileReqErrEmail: "Пожалуйста, введите корректный email.",
    profileReqErrRateLimit: "Слишком много запросов. Попробуйте позже.",
    profileReqErrGeneric: "Не удалось отправить запрос. Попробуйте снова.",
    previewShareLink: "Копировать ссылку профиля",
    previewLinkCopied: "Ссылка скопирована!",
    previewAddressLabel: "Адрес",
    previewContactLabel: "Контактные данные",
    previewWebsiteLabel: "Официальный сайт",
    previewOfficialNameLabel: "Официальное название",
    previewNoContact: "Контактные данные для этого агентства не указаны.",
    previewVisitWebsite: "Перейти на сайт",
    previewOpenMap: "Открыть на карте",
    previewDirectoryLabel: "Каталог агентств Балкан",
    previewChannelsLabel: "Прямые каналы связи",
    previewAllAgencies: "Все агентства",
    previewOwnerPrompt: "Вы представляете это агентство?",
    previewOwnerSub: "Обновите данные профиля или узнайте, как Stanomer помогает управлять портфелем.",
    previewAboutLabel: "Об агентстве"
  }
};

const POPULAR_CITIES_BY_COUNTRY: Record<"" | CountryCode, string[]> = {
  "": ["Beograd", "Novi Sad", "Budva", "Podgorica", "Sarajevo", "Mostar", "Zagreb", "Rijeka"],
  RS: ["Beograd", "Novi Sad", "Niš", "Kragujevac", "Subotica", "Pančevo", "Šabac", "Kruševac", "Inđija"],
  ME: ["Budva", "Podgorica", "Tivat", "Kotor", "Herceg Novi", "Bar", "Ulcinj", "Nikšić", "Kolašin"],
  BA: ["Sarajevo", "Mostar", "Tuzla", "Zenica", "Ilidža", "Međugorje"],
  HR: ["Zagreb", "Rijeka", "Šibenik", "Bjelovar"],
};
const SUPABASE_PAGE_SIZE = 1000;

function normalizeCountryCode(value?: string | null): CountryCode {
  const code = (value || "").trim().toUpperCase();
  if (code === "ME" || code === "BA" || code === "HR") return code;
  return "RS";
}

const COUNTRY_SEARCH_ALIASES: Record<CountryCode, string[]> = {
  RS: ["rs", "serbia", "srbija", "sırbistan", "sirbistan", "србија", "сербия"],
  ME: ["me", "montenegro", "crna gora", "karadağ", "karadag", "црна гора", "черногория"],
  BA: ["ba", "bih", "bosna", "bosnia", "hercegovina", "herzegovina", "bosna i hercegovina", "bosna-hersek", "bosna hersek", "босна", "босния"],
  HR: ["hr", "croatia", "hrvatska", "hırvatistan", "hirvatistan", "хрватска", "хорватия"],
};

function parseCsvList(value?: string | null): string[] {
  if (!value) return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function getAgencyPhoneItems(agency: CleanAgency): PhoneItem[] {
  if (Array.isArray(agency.phone_items) && agency.phone_items.length > 0) {
    return agency.phone_items
      .filter((p) => p && typeof p.phone === "string" && p.phone.trim())
      .map((p) => ({
        phone: p.phone.trim(),
        is_whatsapp: Boolean(p.is_whatsapp) || /\b(whatsapp|wa)\b/i.test(p.phone),
        is_viber: Boolean(p.is_viber) || /\bviber\b/i.test(p.phone),
      }));
  }
  return parseCsvList(agency.telefonlar).map((phone) => ({
    phone,
    is_whatsapp: /\b(whatsapp|wa)\b/i.test(phone),
    is_viber: /\bviber\b/i.test(phone),
  }));
}

function extractDialablePhone(raw: string): string {
  // Remove optional trunk "(0)" after country code e.g. "+382 (0)33 453 990" -> "+382 33 453 990"
  const normalized = raw.replace(/\(\s*0\s*\)/g, "");
  const match = normalized.match(/\+?\d[\d\s\-/.()]{5,}/);
  const target = match ? match[0] : normalized;
  const hasPlus = target.trim().startsWith("+");
  const digits = target.replace(/\D/g, "");
  return digits ? (hasPlus ? `+${digits}` : digits) : "";
}

function getWhatsAppHref(raw: string): string | null {
  const dialable = extractDialablePhone(raw).replace(/^\+/, "");
  return dialable.length >= 7 ? `https://wa.me/${dialable}` : null;
}

function getViberHref(raw: string): string | null {
  const dialable = extractDialablePhone(raw);
  const digits = dialable.replace(/^\+/, "");
  return digits.length >= 7 ? `viber://chat?number=${encodeURIComponent(`+${digits}`)}` : null;
}

function parsePhoneDisplay(raw: string): { number: string; note: string | null } {
  // Strip redundant WhatsApp / Viber text tags first
  const withoutChannel = raw
    .replace(/\(\s*(whatsapp|whats\s*app|wa|viber)(\s*[,/&+]\s*(whatsapp|whats\s*app|wa|viber))*\s*\)/gi, "")
    .replace(/\b(whatsapp|whats\s*app|viber)\b\s*[:\-]?\s*/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  // Extract the phone number portion and any remaining human/office note (e.g. "Viktoriji Moroz: +382..." or "+382... (Budva)")
  const phoneMatch = withoutChannel.match(/\+?\d[\d\s\-/.()]{5,}\d/);
  if (!phoneMatch) {
    return { number: withoutChannel || raw.trim(), note: null };
  }

  const number = phoneMatch[0].replace(/\s{2,}/g, " ").trim();
  const remainder = withoutChannel
    .replace(phoneMatch[0], " ")
    .replace(/[()]/g, " ")
    .replace(/^[\s,:;\-/]+|[\s,:;\-/]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  return {
    number,
    note: remainder.length > 0 ? remainder : null,
  };
}

function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.13-.97-.32-1.67-.62-2.94-1.27-4.86-4.23-5.01-4.43-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.29.59-.37.79-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.04.9 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.29.15.46.12.63-.07.17-.2.73-.85.93-1.15.2-.29.39-.24.66-.15.27.1 1.72.81 2.01.96.29.15.49.22.56.34.07.12.07.71-.17 1.39Z" />
    </svg>
  );
}

function ViberIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.4 2C6.7 2 3 5.4 3 10c0 2.4 1 4.5 2.7 6v3.7c0 .3.3.5.6.3l3.1-1.9c.6.1 1.3.2 2 .2 4.7 0 8.6-3.4 8.6-8.3S16.1 2 11.4 2Zm4.7 11.8c-.2.6-1.1 1.1-1.6 1.2-.4.1-.9.1-1.5-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.6 0-1.2.6-1.8.9-2.1.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .5.4.2.5.7 1.7.8 1.9.1.1.1.3 0 .4l-.3.4c-.1.2-.3.3-.4.4-.1.1-.2.3-.1.5.2.3.7 1.1 1.5 1.8 1 .9 1.8 1.2 2.1 1.3.2.1.4.1.5-.1.2-.2.6-.7.8-.9.2-.2.3-.2.6-.1.2.1 1.5.7 1.7.8.2.1.4.2.5.3 0 .1 0 .6-.2 1.2Z" />
    </svg>
  );
}

function parseWebsites(value?: string | null): string[] {
  return parseCsvList(value).filter((w) => w.includes(".") && !/\s/.test(w));
}

function getPrimaryWebsiteHost(websites: string[]): string | null {
  const first = websites[0];
  if (!first) return null;
  const href = /^https?:\/\//i.test(first) ? first : "https://" + first;
  try {
    return new URL(href).hostname.replace(/^www\./i, "");
  } catch (_) {
    return null;
  }
}

function getAgencyFaviconUrl(websites: string[]): string | null {
  const host = getPrimaryWebsiteHost(websites);
  return host ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128` : null;
}

function getAgencyInitials(name?: string | null): string {
  return (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

const ALLOWED_RICH_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h3", "h4", "a", "blockquote", "span"
]);

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sanitizeRichNotes(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";

  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(trimmed);
  if (!looksLikeHtml) {
    // Plain text / lightweight markdown (**bold**, line breaks)
    return trimmed
      .split(/\n{2,}/)
      .map((para) => {
        const escaped = escapeHtmlText(para)
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\n/g, "<br/>");
        return `<p>${escaped}</p>`;
      })
      .join("");
  }

  // Strip dangerous blocks first, then sanitize via browser DOMParser when available
  const stripped = trimmed
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed)[^>]*\/?>/gi, "");

  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return escapeHtmlText(stripped);
  }

  const doc = new DOMParser().parseFromString(stripped, "text/html");
  const cleanNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHtmlText(node.textContent || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const childrenHtml = Array.from(el.childNodes).map(cleanNode).join("");

    if (!ALLOWED_RICH_TAGS.has(tag)) {
      return childrenHtml;
    }
    if (tag === "br") return "<br/>";
    if (tag === "a") {
      const href = (el.getAttribute("href") || "").trim();
      const safeHref = /^(https?:\/\/|mailto:|tel:)/i.test(href) ? href : "";
      if (!safeHref) return childrenHtml;
      return `<a href="${escapeHtmlText(safeHref)}" target="_blank" rel="noopener noreferrer" class="text-[#1B5888] underline underline-offset-2 hover:text-[#12406A]">${childrenHtml}</a>`;
    }
    return `<${tag}>${childrenHtml}</${tag}>`;
  };

  return Array.from(doc.body.childNodes).map(cleanNode).join("");
}

function getCompletenessScore(agency: CleanAgency): number {
  const hasWebsite = parseWebsites(agency.web_sitesi).length > 0;
  const hasEmail = parseCsvList(agency.eposta_adresleri).length > 0;
  const hasPhone = parseCsvList(agency.telefonlar).length > 0;
  const hasAddress = Boolean((agency.adres || "").trim());

  let score = 0;
  if (agency.uses_stanomer === true) score += 1000;
  if (agency.is_partner === true) score += 500;
  if (hasWebsite && hasEmail) score += 40;
  if (hasWebsite) score += 20;
  if (hasEmail) score += 15;
  if (hasPhone) score += 5;
  if (hasAddress) score += 2;
  return score;
}

async function fetchAllCleanAgencies(client: typeof supabase): Promise<{ rows: CleanAgency[]; totalCount: number | null; error: any }> {
  const FULL_SELECT =
    "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes, country, phone_items";
  const COUNTRY_ONLY_SELECT =
    "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes, country";
  const NOTES_ONLY_SELECT =
    "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer, logo_url, notes";
  const LEGACY_SELECT =
    "id, acente_adi, resmi_tam_unvan, sehir, adres, web_sitesi, telefonlar, eposta_adresleri, is_partner, uses_stanomer";

  const runPaged = async (selectCols: string) => {
    const rows: CleanAgency[] = [];
    let totalCount: number | null = null;
    let from = 0;

    while (true) {
      const to = from + SUPABASE_PAGE_SIZE - 1;
      const { data, count, error } = await client
        .from("view_clean_agencies")
        .select(selectCols, { count: "exact" })
        .order("id", { ascending: true })
        .range(from, to);

      if (error) {
        return { rows, totalCount, error };
      }

      if (typeof count === "number") {
        totalCount = count;
      }

      const chunk = (data || []) as unknown as CleanAgency[];
      rows.push(...chunk);

      if (chunk.length < SUPABASE_PAGE_SIZE || (totalCount !== null && rows.length >= totalCount)) {
        break;
      }
      from += SUPABASE_PAGE_SIZE;
    }

    return { rows, totalCount, error: null };
  };

  const primary = await runPaged(FULL_SELECT);
  // Graceful fallback if view_clean_agencies hasn't been migrated with phone_items/country/logo_url/notes yet
  if (primary.error && (primary.error.code === "42703" || /phone_items|country|logo_url|notes/i.test(primary.error.message || ""))) {
    const withCountry = await runPaged(COUNTRY_ONLY_SELECT);
    if (withCountry.error && (withCountry.error.code === "42703" || /country|logo_url|notes/i.test(withCountry.error.message || ""))) {
      const withNotes = await runPaged(NOTES_ONLY_SELECT);
      if (withNotes.error && (withNotes.error.code === "42703" || /logo_url|notes/i.test(withNotes.error.message || ""))) {
        return runPaged(LEGACY_SELECT);
      }
      return withNotes;
    }
    return withCountry;
  }
  return primary;
}

async function fetchAllRawAgencies(client: typeof supabase): Promise<{ rows: any[]; error: any }> {
  const rows: any[] = [];
  let from = 0;

  while (true) {
    const to = from + SUPABASE_PAGE_SIZE - 1;
    const { data, count, error } = await client
      .from("agencies")
      .select("id, name, long_name, city, address, website, is_partner, uses_stanomer", { count: "exact" })
      .order("id", { ascending: true })
      .range(from, to);

    if (error) return { rows, error };
    const chunk = data || [];
    rows.push(...chunk);

    if (chunk.length < SUPABASE_PAGE_SIZE || (typeof count === "number" && rows.length >= count)) {
      break;
    }
    from += SUPABASE_PAGE_SIZE;
  }

  return { rows, error: null };
}

export default function FindAgencyPage() {
  const { lang } = useLanguage();
  const t = PAGE_TEXTS[lang] || PAGE_TEXTS.TR;

  const [agencies, setAgencies] = useState<CleanAgency[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCountry, setSelectedCountry] = useState<"" | CountryCode>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedAgencyId, setSelectedAgencyId] = useState<number | null>(null);
  const [partnerOnly, setPartnerOnly] = useState<boolean>(false);
  const [stanomerOnly, setStanomerOnly] = useState<boolean>(false);
  const urlSyncedRef = useRef<boolean>(false);
  useDemoGlow();

  const [displayCount, setDisplayCount] = useState<number>(24);

  // Modal State
  const [modal, setModal] = useState<ContactModalState>({
    isOpen: false,
    type: "phone",
    agencyName: "",
    items: []
  });

  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [previewAgency, setPreviewAgency] = useState<CleanAgency | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<number | null>(null);

  useEffect(() => {
    if (!previewAgency) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewAgency(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewAgency]);

  const handleCopyProfileLink = (agencyId: number) => {
    if (typeof window === "undefined") return;
    const origin = window.location.origin || "https://stanomer.online";
    const url = `${origin}/real-estate-agencies?id=${agencyId}`;
    navigator.clipboard.writeText(url);
    setCopiedLinkId(agencyId);
    setTimeout(() => setCopiedLinkId(null), 2000);
  };

  // Profile Update / Removal Request Modal State
  const [requestAgency, setRequestAgency] = useState<CleanAgency | null>(null);
  const [reqType, setReqType] = useState<"UPDATE" | "REMOVE">("UPDATE");
  const [reqChannel, setReqChannel] = useState<"EMAIL" | "VIBER" | "WHATSAPP">("EMAIL");
  const [reqContact, setReqContact] = useState<string>("");
  const [reqWebsite, setReqWebsite] = useState<string>("");
  const [reqMessage, setReqMessage] = useState<string>("");
  const [reqHoneypot, setReqHoneypot] = useState<string>("");
  const [reqSubmitting, setReqSubmitting] = useState<boolean>(false);
  const [reqError, setReqError] = useState<string | null>(null);
  const [reqToast, setReqToast] = useState<string | null>(null);

  const openProfileRequestModal = (agency: CleanAgency) => {
    setRequestAgency(agency);
    setReqType("UPDATE");
    setReqChannel("EMAIL");
    setReqContact("");
    setReqWebsite("");
    setReqMessage("");
    setReqHoneypot("");
    setReqError(null);
  };

  const handleSubmitProfileRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestAgency || reqSubmitting) return;

    const cleanContact = reqContact.trim();
    if (!cleanContact) {
      setReqError(t.profileReqErrRequired);
      return;
    }
    if (reqChannel === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact)) {
      setReqError(t.profileReqErrEmail);
      return;
    }

    setReqSubmitting(true);
    setReqError(null);

    try {
      const res = await fetch("/api/agency-profile-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agency_id: requestAgency.id,
          agency_name: requestAgency.acente_adi,
          request_type: reqType,
          contact_channel: reqChannel,
          contact_info: cleanContact,
          website_url: reqType === "UPDATE" ? reqWebsite.trim() : "",
          message: reqMessage.trim(),
          company_fax: reqHoneypot,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429 || data?.code === "rate_limited") {
          setReqError(t.profileReqErrRateLimit);
        } else if (data?.code === "invalid_email") {
          setReqError(t.profileReqErrEmail);
        } else if (data?.code === "contact_required") {
          setReqError(t.profileReqErrRequired);
        } else {
          setReqError(t.profileReqErrGeneric);
        }
        return;
      }

      setRequestAgency(null);
      setReqToast(t.profileReqSuccess);
      setTimeout(() => setReqToast(null), 6000);
    } catch (_) {
      setReqError(t.profileReqErrGeneric);
    } finally {
      setReqSubmitting(false);
    }
  };

  useEffect(() => {
    async function fetchAgencies() {
      // Clear any stale legacy localStorage cache so live DB updates appear immediately
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("stanomer_agencies_cache_v2");
        } catch (_) { }
      }

      setLoading(true);
      setError(null);

      try {
        // Fetch agency logos (optional) and ALL rows from view_clean_agencies via paginated .range()
        const [profilesRes, agenciesRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("email, company_name, logo_url, role")
            .eq("role", "agency"),
          fetchAllCleanAgencies(supabase)
        ]);

        const logoMap = new Map<string, string>();
        (profilesRes.data || []).forEach((p: any) => {
          const email = p.email ? p.email.toLowerCase().trim() : null;
          const company = p.company_name ? p.company_name.toLowerCase().trim() : null;
          if (p.logo_url) {
            if (email) logoMap.set(email, p.logo_url);
            if (company) logoMap.set(company, p.logo_url);
          }
        });

        let data = agenciesRes.rows;
        let queryError = agenciesRes.error;

        // If current database has 0 agencies (e.g. empty dev database on localhost),
        // fallback to public production directory with the same paginated .range() fetch
        if (queryError || !data || data.length === 0) {
          try {
            const prodRes = await fetchAllCleanAgencies(prodPublicClient);
            if (!prodRes.error && prodRes.rows.length > 0) {
              data = prodRes.rows;
              queryError = null;
            }
          } catch (e) {
            console.warn("Production directory public fallback error:", e);
          }
        }

        if (queryError) {
          console.error("Supabase view query error, trying fallback:", queryError);
          const { rows: rawAgencies, error: rawError } = await fetchAllRawAgencies(supabase);
          if (rawError) throw rawError;

          const mapped: CleanAgency[] = rawAgencies.map((a: any) => {
            const logo = a.name ? logoMap.get(a.name.toLowerCase().trim()) : null;
            return {
              id: a.id,
              acente_adi: a.name,
              resmi_tam_unvan: a.long_name || null,
              sehir: a.city || null,
              adres: a.address || null,
              web_sitesi: a.website || null,
              telefonlar: null,
              eposta_adresleri: null,
              is_partner: a.is_partner === true,
              uses_stanomer: a.uses_stanomer === true,
              logo_url: logo || null,
              country: normalizeCountryCode(a.country)
            };
          });
          setAgencies(mapped);
        } else {
          const enriched: CleanAgency[] = data.map((a) => {
            let logo = a.logo_url || null;
            if (!logo) {
              if (a.acente_adi && logoMap.has(a.acente_adi.toLowerCase().trim())) {
                logo = logoMap.get(a.acente_adi.toLowerCase().trim()) || null;
              } else if (a.resmi_tam_unvan && logoMap.has(a.resmi_tam_unvan.toLowerCase().trim())) {
                logo = logoMap.get(a.resmi_tam_unvan.toLowerCase().trim()) || null;
              } else if (a.eposta_adresleri) {
                for (const em of parseCsvList(a.eposta_adresleri)) {
                  const found = logoMap.get(em.toLowerCase());
                  if (found) {
                    logo = found;
                    break;
                  }
                }
              }
            }
            return {
              ...a,
              is_partner: a.is_partner === true,
              uses_stanomer: a.uses_stanomer === true,
              logo_url: logo || null,
              country: normalizeCountryCode(a.country)
            };
          });
          setAgencies(enriched);
        }
      } catch (err: any) {
        console.error("Error fetching agencies:", err);
        setError(t.loadError);
      } finally {
        setLoading(false);
      }
    }

    fetchAgencies();
  }, []);

  // Hydrate filters from URL query params (?id=, ?q=, ?country=, ?city=, ?partner=1, ?stanomer=1)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    const qParam = params.get("q");
    const countryParam = (params.get("country") || "").trim().toUpperCase();
    const cityParam = params.get("city");
    const partnerParam = params.get("partner");
    const stanomerParam = params.get("stanomer");

    if (idParam && /^\d+$/.test(idParam.trim())) setSelectedAgencyId(Number(idParam.trim()));
    if (qParam) setSearchQuery(qParam);
    if (countryParam === "RS" || countryParam === "ME" || countryParam === "BA" || countryParam === "HR") setSelectedCountry(countryParam);
    if (cityParam) setSelectedCity(cityParam);
    if (partnerParam === "1" || partnerParam === "true") setPartnerOnly(true);
    if (stanomerParam === "1" || stanomerParam === "true") setStanomerOnly(true);
    urlSyncedRef.current = true;
  }, []);

  // Keep URL query params in sync with active filters (shareable shortcuts, no history spam)
  useEffect(() => {
    if (!urlSyncedRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedAgencyId !== null) params.set("id", String(selectedAgencyId));
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedCountry) params.set("country", selectedCountry);
    if (selectedCity) params.set("city", selectedCity);
    if (partnerOnly) params.set("partner", "1");
    if (stanomerOnly) params.set("stanomer", "1");

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [selectedAgencyId, searchQuery, selectedCountry, selectedCity, partnerOnly, stanomerOnly]);

  const filteredAgencies = useMemo(() => {
    // Default sort: DB partner/Stanomer flags first, then most complete profiles (website + email -> website/email -> phone -> address -> missing)
    const sorted = [...agencies].sort((a, b) => {
      const scoreDiff = getCompletenessScore(b) - getCompletenessScore(a);
      if (scoreDiff !== 0) return scoreDiff;
      return a.id - b.id;
    });

    return sorted.filter((item) => {
      if (selectedAgencyId !== null && item.id !== selectedAgencyId) {
        return false;
      }

      const itemCountry = normalizeCountryCode(item.country);
      if (selectedCountry && itemCountry !== selectedCountry) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (item.acente_adi || "").toLowerCase().includes(q);
        const matchLongName = (item.resmi_tam_unvan || "").toLowerCase().includes(q);
        const matchCity = (item.sehir || "").toLowerCase().includes(q);
        const matchAddress = (item.adres || "").toLowerCase().includes(q);
        const matchCountry = COUNTRY_SEARCH_ALIASES[itemCountry].some((alias) => alias.includes(q));

        if (!matchName && !matchLongName && !matchCity && !matchAddress && !matchCountry) {
          return false;
        }
      }

      if (selectedCity) {
        const normItemCity = (item.sehir || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("sr-Latn");
        const normSelectedCity = selectedCity.trim().replace(/\s+/g, " ").toLocaleLowerCase("sr-Latn");
        if (normItemCity !== normSelectedCity) {
          return false;
        }
      }

      if (partnerOnly && item.is_partner !== true) return false;
      if (stanomerOnly && item.uses_stanomer !== true) return false;

      return true;
    });
  }, [agencies, selectedAgencyId, selectedCountry, searchQuery, selectedCity, partnerOnly, stanomerOnly]);

  const countryCounts = useMemo(() => {
    const counts: Record<CountryCode, number> = { RS: 0, ME: 0, BA: 0, HR: 0 };
    agencies.forEach((a) => {
      counts[normalizeCountryCode(a.country)] += 1;
    });
    return { all: agencies.length, ...counts };
  }, [agencies]);

  const citiesList = useMemo(() => {
    const byKey = new Map<string, string>();
    const isMixedCase = (s: string) =>
      s !== s.toLocaleUpperCase("sr-Latn") && s !== s.toLocaleLowerCase("sr-Latn");
    const toTitleCase = (s: string) =>
      s
        .toLocaleLowerCase("sr-Latn")
        .replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("sr-Latn"));

    agencies.forEach((a) => {
      if (selectedCountry && normalizeCountryCode(a.country) !== selectedCountry) {
        return;
      }
      const raw = (a.sehir || "").trim().replace(/\s+/g, " ");
      if (!raw) return;
      const key = raw.toLocaleLowerCase("sr-Latn");
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, isMixedCase(raw) ? raw : toTitleCase(raw));
      } else if (!isMixedCase(existing) && isMixedCase(raw)) {
        byKey.set(key, raw);
      }
    });
    return Array.from(byKey.values()).sort((a, b) => a.localeCompare(b, "sr-Latn"));
  }, [agencies, selectedCountry]);

  const popularCities = POPULAR_CITIES_BY_COUNTRY[selectedCountry];

  const handleSelectCountry = (nextCountry: "" | CountryCode) => {
    setSelectedCountry(nextCountry);
    if (selectedCity) {
      const stillExists = agencies.some(
        (a) =>
          (!nextCountry || normalizeCountryCode(a.country) === nextCountry) &&
          (a.sehir || "").trim().toLowerCase() === selectedCity.toLowerCase()
      );
      if (!stillExists) setSelectedCity("");
    }
    setDisplayCount(24);
  };

  const getCountryLabel = (code?: string | null) => {
    switch (normalizeCountryCode(code)) {
      case "ME":
        return t.countryME;
      case "BA":
        return t.countryBA;
      case "HR":
        return t.countryHR;
      default:
        return t.countryRS;
    }
  };

  const visibleAgencies = filteredAgencies.slice(0, displayCount);

  const resetFilters = () => {
    setSelectedAgencyId(null);
    setSearchQuery("");
    setSelectedCountry("");
    setSelectedCity("");
    setPartnerOnly(false);
    setStanomerOnly(false);
    setDisplayCount(24);
  };

  const openPhoneModal = (agencyName: string, phoneItems: PhoneItem[]) => {
    setModal({
      isOpen: true,
      type: "phone",
      agencyName,
      items: phoneItems.map((p) => p.phone),
      phoneItems,
    });
  };

  const openEmailModal = (agencyName: string, emailStr: string) => {
    const items = emailStr.split(",").map(e => e.trim()).filter(Boolean);
    setModal({
      isOpen: true,
      type: "email",
      agencyName,
      items
    });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(text);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const renderAgencyShowcase = (agency: CleanAgency, isModal: boolean) => {
    const phoneItems = getAgencyPhoneItems(agency);
    const phones = phoneItems.map((p) => p.phone);
    const emails = parseCsvList(agency.eposta_adresleri);
    const websites = parseWebsites(agency.web_sitesi);
    const primaryWeb = websites[0] || null;
    const primaryWebHref = primaryWeb
      ? /^https?:\/\//i.test(primaryWeb)
        ? primaryWeb
        : "https://" + primaryWeb
      : null;
    const primaryHost = getPrimaryWebsiteHost(websites);
    const faviconUrl = getAgencyFaviconUrl(websites);
    const cleanCity = (agency.sehir || "").trim();
    const cleanAddress = (agency.adres || "").trim();
    const cleanLongName = (agency.resmi_tam_unvan || "").trim();
    const isPartner = agency.is_partner === true;
    const usesStanomer = agency.uses_stanomer === true;
    const hasAnyContact = phones.length > 0 || emails.length > 0 || websites.length > 0;
    const brandIconUrl = agency.logo_url || faviconUrl;
    const agencyCountry = normalizeCountryCode(agency.country);
    const agencyCountryLabel = getCountryLabel(agencyCountry);
    const mapsCountryName =
      agencyCountry === "ME"
        ? "Montenegro"
        : agencyCountry === "BA"
          ? "Bosnia and Herzegovina"
          : agencyCountry === "HR"
            ? "Croatia"
            : "Serbia";
    const mapsQuery = [agency.acente_adi, cleanAddress, cleanCity, mapsCountryName].filter(Boolean).join(", ");
    const mapsHref = cleanAddress || cleanCity
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`
      : null;
    const initials = getAgencyInitials(agency.acente_adi);
    const richNotesHtml = sanitizeRichNotes(agency.notes);

    return (
      <div
        className={`bg-white rounded-3xl border overflow-hidden ${usesStanomer
            ? "border-amber-300 ring-1 ring-amber-200/70"
            : isPartner
              ? "border-[#1B5888]/30"
              : "border-[#E5E3DF]"
          } ${isModal ? "shadow-2xl" : "shadow-md"}`}
      >
        {/* Prestige Editorial Cover Band */}
        <div
          className="relative px-6 py-7 sm:px-9 sm:py-9 text-white overflow-hidden"
          style={{
            background: usesStanomer
              ? "linear-gradient(135deg, #0E2F50 0%, #12406A 50%, #1B5888 100%)"
              : "linear-gradient(135deg, #12406A 0%, #1B5888 65%, #23689E 100%)",
          }}
        >
          {/* Subtle architectural dot grid + ambient light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative z-10 flex flex-col gap-6">
            {/* Top utility bar */}
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-100/90">
                <ShieldCheck className="w-4 h-4 text-emerald-300 flex-shrink-0" />
                <span>{t.previewDirectoryLabel}</span>
                <span className="text-blue-200/50">·</span>
                <span className="font-mono text-blue-100/80">#{agency.id}</span>
              </div>

              <div className="flex items-center gap-2">
                {!isModal && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/15 transition cursor-pointer"
                  >
                    <span>{t.previewAllAgencies}</span>
                  </button>
                )}
                {isModal && (
                  <button
                    type="button"
                    onClick={() => setPreviewAgency(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition cursor-pointer"
                    aria-label={t.close}
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Agency Identity + Primary Hero Actions */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
                {brandIconUrl ? (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2.5 border border-white/30 shadow-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                    <img
                      src={brandIconUrl}
                      alt={agency.acente_adi}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (faviconUrl && img.dataset.fallbackTried !== "1" && img.src !== faviconUrl) {
                          img.dataset.fallbackTried = "1";
                          img.src = faviconUrl;
                          return;
                        }
                        (img.parentElement as HTMLElement).style.display = "none";
                        const nextEl = (img.parentElement as HTMLElement).nextElementSibling;
                        if (nextEl) (nextEl as HTMLElement).classList.remove("hidden");
                      }}
                    />
                  </div>
                ) : null}
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 shadow-lg flex items-center justify-center flex-shrink-0 text-white font-semibold text-xl sm:text-2xl tracking-tight ${brandIconUrl ? "hidden" : ""
                    }`}
                >
                  {initials || <Building2 className="w-8 h-8" />}
                </div>

                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-400/15 text-emerald-200 border border-emerald-300/30">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      <span>{t.verifiedBadge}</span>
                    </span>
                    {usesStanomer && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-slate-950 shadow-xs">
                        <Zap className="w-3.5 h-3.5 fill-slate-950" />
                        <span>{t.stanomerBadge}</span>
                      </span>
                    )}
                    {isPartner && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-950/90 text-amber-300 border border-amber-400/30">
                        <Award className="w-3.5 h-3.5" />
                        <span>{t.partnerBadge}</span>
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white leading-tight break-words">
                    {agency.acente_adi}
                  </h2>

                  {(cleanCity || agencyCountryLabel) && (
                    <p className="inline-flex items-center gap-1.5 text-sm text-blue-100 font-medium">
                      <MapPin className="w-4 h-4 text-blue-200 flex-shrink-0" />
                      <span>
                        {cleanCity ? `${cleanCity}, ${agencyCountryLabel}` : agencyCountryLabel}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Hero Quick Actions */}
              <div className="flex flex-col items-stretch gap-2 flex-shrink-0 sm:min-w-[210px]">
                {primaryWebHref && (
                  <a
                    href={primaryWebHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-[#12406A] text-xs sm:text-sm font-semibold shadow-sm transition"
                  >
                    <Globe className="w-4 h-4 text-[#1B5888]" />
                    <span>{t.previewVisitWebsite}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#1B5888]" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => handleCopyProfileLink(agency.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/25 text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  {copiedLinkId === agency.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span className="text-emerald-200">{t.previewLinkCopied}</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-blue-200" />
                      <span>{t.previewShareLink}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Channels Summary Strip */}
        {hasAnyContact && (
          <div className="px-6 sm:px-9 py-3 bg-[#F8F7F5] border-b border-[#E5E3DF] flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-500 uppercase tracking-wider">
              {t.previewChannelsLabel}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {phones.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E5E3DF] text-slate-700 font-medium">
                  <Phone className="w-3.5 h-3.5 text-[#1B5888]" />
                  <span>{phones.length}</span>
                </span>
              )}
              {emails.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E5E3DF] text-slate-700 font-medium">
                  <Mail className="w-3.5 h-3.5 text-[#1B5888]" />
                  <span>{emails.length}</span>
                </span>
              )}
              {websites.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E5E3DF] text-slate-700 font-medium">
                  <Globe className="w-3.5 h-3.5 text-[#1B5888]" />
                  <span>{primaryHost || websites[0]}</span>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Two-column Showcase Body */}
        <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 bg-white">
          {/* Left column: Identity, Legal Name, Address + Maps, Websites */}
          <div className="lg:col-span-5 space-y-4">
            {cleanLongName && cleanLongName !== agency.acente_adi && (
              <div className="p-4 rounded-2xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t.previewOfficialNameLabel}
                </span>
                <p className="text-sm font-medium text-slate-800 leading-relaxed">{cleanLongName}</p>
              </div>
            )}

            {(cleanAddress || cleanCity) && (
              <div className="p-4 rounded-2xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                  {t.previewAddressLabel}
                </span>
                <p className="text-sm text-slate-800 flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#1B5888] flex-shrink-0 mt-0.5" />
                  <span>{cleanAddress || cleanCity}</span>
                </p>
                {mapsHref && (
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5888] hover:text-[#12406A] transition"
                  >
                    <span>{t.previewOpenMap}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            {websites.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                  {t.previewWebsiteLabel}
                </span>
                <div className="flex flex-wrap gap-2">
                  {websites.map((web, idx) => (
                    <a
                      key={idx}
                      href={/^https?:\/\//i.test(web) ? web : "https://" + web}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-[#1B5888] text-slate-800 hover:text-white border border-[#E5E3DF] hover:border-[#1B5888] text-xs sm:text-sm font-medium transition max-w-full group/sweb"
                    >
                      <Globe className="w-4 h-4 text-[#1B5888] group-hover/sweb:text-white flex-shrink-0 transition-colors" />
                      <span className="truncate">{web.replace(/^https?:\/\//i, "").replace(/\/$/, "")}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right column: Direct Interactive Contact Panel */}
          <div className="lg:col-span-7 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
              {t.previewContactLabel}
            </span>

            {!hasAnyContact && (
              <div className="p-5 rounded-2xl bg-[#F8F7F5] border border-[#E5E3DF] text-xs sm:text-sm text-slate-500">
                {t.previewNoContact}
              </div>
            )}

            {phoneItems.length > 0 && (
              <div className="space-y-2.5">
                {phoneItems.map((phoneItem, idx) => {
                  const phone = phoneItem.phone;
                  const { number: displayNumber, note: phoneNote } = parsePhoneDisplay(phone);
                  const dialable = extractDialablePhone(phone) || displayNumber.replace(/\s+/g, "");
                  const waHref = phoneItem.is_whatsapp ? getWhatsAppHref(phone) : null;
                  const viberHref = phoneItem.is_viber ? getViberHref(phone) : null;

                  return (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8F7F5] border border-[#E5E3DF] hover:border-slate-300 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${phoneItem.is_whatsapp && !phoneItem.is_viber
                              ? "bg-emerald-50 border-emerald-200/80 text-emerald-600"
                              : phoneItem.is_viber && !phoneItem.is_whatsapp
                                ? "bg-violet-50 border-violet-200/80 text-violet-600"
                                : "bg-white border-[#E5E3DF] text-[#1B5888]"
                            }`}
                        >
                          {phoneItem.is_whatsapp && !phoneItem.is_viber ? (
                            <WhatsAppIcon className="w-4 h-4" />
                          ) : phoneItem.is_viber && !phoneItem.is_whatsapp ? (
                            <ViberIcon className="w-4 h-4" />
                          ) : (
                            <Phone className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-sm font-medium text-slate-900 tabular-nums block">
                            {displayNumber}
                          </span>
                          {phoneNote && (
                            <span className="text-xs text-slate-500 font-normal block truncate">
                              {phoneNote}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleCopy(displayNumber)}
                          title={copiedItem === displayNumber ? t.copiedAction : t.copyAction}
                          aria-label={copiedItem === displayNumber ? t.copiedAction : t.copyAction}
                          className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 border border-[#E5E3DF] text-slate-500 hover:text-slate-800 inline-flex items-center justify-center transition cursor-pointer"
                        >
                          {copiedItem === displayNumber ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={t.profileReqChannelWhatsapp}
                            className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>{t.profileReqChannelWhatsapp}</span>
                          </a>
                        )}

                        {viberHref && (
                          <a
                            href={viberHref}
                            title={t.profileReqChannelViber}
                            className="h-8 px-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                          >
                            <ViberIcon className="w-3.5 h-3.5" />
                            <span>{t.profileReqChannelViber}</span>
                          </a>
                        )}

                        <a
                          href={`tel:${dialable}`}
                          className="h-8 px-3 rounded-lg bg-[#1B5888] hover:bg-[#12406A] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{t.callAction}</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {emails.length > 0 && (
              <div className="space-y-2">
                {emails.map((email, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8F7F5] border border-[#E5E3DF] hover:border-slate-300 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white border border-[#E5E3DF] flex items-center justify-center flex-shrink-0">
                        <Mail className="w-4 h-4 text-[#1B5888]" />
                      </div>
                      <span className="text-sm font-medium text-slate-900 truncate">{email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(email)}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-[#E5E3DF] text-slate-600 text-xs font-medium inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        {copiedItem === email ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700 font-semibold">{t.copiedAction}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                            <span>{t.copyAction}</span>
                          </>
                        )}
                      </button>
                      <a
                        href={"mailto:" + email}
                        className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{t.emailAction}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Rich Text Notes / About Section (shown in detail showcase only when populated) */}
        {richNotesHtml && (
          <div className="px-6 sm:px-9 pb-7 bg-white">
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                {t.previewAboutLabel}
              </span>
              <div
                className="text-sm text-slate-700 leading-relaxed space-y-2.5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h4]:text-sm [&_h4]:font-semibold [&_h4]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_blockquote]:border-l-2 [&_blockquote]:border-[#1B5888] [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-600"
                dangerouslySetInnerHTML={{ __html: richNotesHtml }}
              />
            </div>
          </div>
        )}

        {/* Warm Owner Footer Strip */}
        <div className="px-6 sm:px-9 py-4 bg-[#F8F7F5] border-t border-[#E5E3DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-semibold text-slate-800">{t.previewOwnerPrompt}</p>
            <p className="text-xs text-slate-500">{t.previewOwnerSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isModal) setPreviewAgency(null);
                openProfileRequestModal(agency);
              }}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-[#E5E3DF] text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              {t.profileReqTrigger}
            </button>
            {!isPartner && !usesStanomer && (
              <Link
                href="/agencies"
                className="st-demo-glow-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1B5888]/45 text-[#12406A] text-xs font-bold cursor-pointer"
              >
                <span>{t.ctaButton}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#1B5888]" />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      <Navbar />

      <section className="pt-28 pb-16 md:pt-36 md:pb-20 bg-slate-900 text-white relative overflow-hidden border-b border-slate-800">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>{t.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            {t.title}
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
            {t.subtitle}
          </p>

          <div className="max-w-3xl mx-auto pt-4">
            <div className="relative flex items-center bg-white/95 backdrop-blur-md rounded-2xl shadow-md p-2 border border-white/20 focus-within:ring-4 focus-within:ring-blue-500/30 transition-all">
              <Search className="w-6 h-6 text-slate-400 ml-4 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  if (selectedAgencyId !== null) setSelectedAgencyId(null);
                  setSearchQuery(e.target.value);
                }}
                placeholder={t.searchPlaceholder}
                className="w-full bg-transparent px-4 py-3 text-slate-900 placeholder-slate-400 font-medium text-base focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition mr-2"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-5">
          {/* Country Filter Pills (All / RS / ME / BA / HR) */}
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-100">
            <button
              type="button"
              onClick={() => handleSelectCountry("")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${selectedCountry === ""
                  ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.allCountries}</span>
              {!loading && (
                <span className={`text-[11px] px-1.5 py-0.5 rounded-md font-semibold ${selectedCountry === "" ? "bg-white/15 text-white" : "bg-slate-200/80 text-slate-600"
                  }`}>
                  {countryCounts.all}
                </span>
              )}
            </button>

            {(
              [
                { code: "RS" as const, flag: "🇷🇸", label: t.countryRS },
                { code: "ME" as const, flag: "🇲🇪", label: t.countryME },
                { code: "BA" as const, flag: "🇧🇦", label: t.countryBA },
                { code: "HR" as const, flag: "🇭🇷", label: t.countryHR },
              ]
            ).map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => handleSelectCountry(c.code)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${selectedCountry === c.code
                    ? "bg-[#1B5888] border-[#1B5888] text-white shadow-xs"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
              >
                <span aria-hidden="true">{c.flag}</span>
                <span>{c.label}</span>
                {!loading && (
                  <span className={`text-[11px] px-1.5 py-0.5 rounded-md font-semibold ${selectedCountry === c.code ? "bg-white/15 text-white" : "bg-slate-200/80 text-slate-600"
                    }`}>
                    {countryCounts[c.code]}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full appearance-none bg-slate-50 border border-slate-300 text-slate-800 rounded-xl py-3 pl-10 pr-10 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition cursor-pointer"
                >
                  <option value="">📍 {t.allCities}</option>
                  {citiesList.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* PRIMARY #1 FILTER: Stanomer User Agency Toggle */}
              <label className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border cursor-pointer transition select-none ${stanomerOnly
                  ? "bg-amber-50 border-amber-300 text-amber-900 shadow-xs"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}>
                <input
                  type="checkbox"
                  checked={stanomerOnly}
                  onChange={(e) => setStanomerOnly(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <Zap className={`w-3.5 h-3.5 ${stanomerOnly ? "text-amber-600 fill-amber-500" : "text-slate-400"}`} />
                <span>{t.filterStanomer}</span>
              </label>

              {/* SECONDARY #2 FILTER: Partner Only Toggle */}
              <label className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border cursor-pointer transition select-none ${partnerOnly
                  ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}>
                <input
                  type="checkbox"
                  checked={partnerOnly}
                  onChange={(e) => setPartnerOnly(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <Award className={`w-3.5 h-3.5 ${partnerOnly ? "text-amber-400" : "text-slate-400"}`} />
                <span>{t.filterPartner}</span>
              </label>

              {(selectedAgencyId !== null || searchQuery || selectedCountry || selectedCity || partnerOnly || stanomerOnly) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.clearFilters}</span>
                </button>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex-shrink-0 mr-1">{t.popularLabel}</span>
            {popularCities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(selectedCity === city ? "" : city)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all flex-shrink-0 cursor-pointer ${selectedCity === city
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-600 px-1 font-medium">
          <div>
            <span className="font-semibold text-slate-900 text-lg mr-2">{filteredAgencies.length}</span>
            <span>{t.foundCount}</span>
          </div>

          {filteredAgencies.length > 0 && (
            <div className="text-xs text-slate-500">
              {t.showingCount}: <span className="font-bold text-slate-700">{visibleAgencies.length}</span> / {filteredAgencies.length}
            </div>
          )}
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-200 rounded-xl" />
                  <div className="space-y-2 flex-grow">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
                <div className="pt-4 border-t border-slate-100 flex gap-2">
                  <div className="h-9 bg-slate-100 rounded-xl flex-grow" />
                  <div className="h-9 bg-slate-100 rounded-xl flex-grow" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-8 rounded-2xl text-center space-y-3">
            <p className="font-semibold">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-rose-600 text-white font-bold rounded-xl text-sm hover:bg-rose-700 transition"
            >
              {t.retry}
            </button>
          </div>
        )}

        {!loading && !error && filteredAgencies.length === 0 && (
          <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-4 max-w-lg mx-auto my-12 shadow-sm">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">{t.noResultsTitle}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">{t.noResultsDesc}</p>
            <button
              onClick={resetFilters}
              className="px-6 py-3 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/20"
            >
              {t.clearFilters}
            </button>
          </div>
        )}

        {!loading && !error && filteredAgencies.length === 1 && (
          <div className="w-full">
            {renderAgencyShowcase(filteredAgencies[0], false)}
          </div>
        )}

        {!loading && !error && filteredAgencies.length > 1 && visibleAgencies.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleAgencies.map((agency) => {
              const phoneItems = getAgencyPhoneItems(agency);
              const emails = parseCsvList(agency.eposta_adresleri);
              const websites = parseWebsites(agency.web_sitesi);
              const phoneCount = phoneItems.length;
              const hasWhatsApp = phoneItems.some((p) => p.is_whatsapp);
              const hasViber = phoneItems.some((p) => p.is_viber);
              const emailCount = emails.length;
              const cleanCity = (agency.sehir || "").trim();
              const cardCountryCode = normalizeCountryCode(agency.country);
              const cardCountryLabel = getCountryLabel(cardCountryCode);
              const cleanAddress = (agency.adres || "").trim();
              const cleanLongName = (agency.resmi_tam_unvan || "").trim();
              const hasContactActions = phoneCount > 0 || emailCount > 0 || websites.length > 0;
              const isPartner = agency.is_partner === true;
              const usesStanomer = agency.uses_stanomer === true;
              const cardFaviconUrl = getAgencyFaviconUrl(websites);
              const cardBrandIconUrl = agency.logo_url || cardFaviconUrl;
              const cardInitials = getAgencyInitials(agency.acente_adi);

              return (
                <div
                  key={agency.id}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("a, button, input, select, textarea")) return;
                    setPreviewAgency(agency);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPreviewAgency(agency);
                    }
                  }}
                  className={`bg-white rounded-xl p-5 sm:p-6 border transition-all duration-200 flex flex-col justify-between space-y-4 group relative cursor-pointer ${usesStanomer
                      ? "border-amber-300 shadow-sm hover:border-amber-400 hover:shadow-md ring-1 ring-amber-200/60"
                      : isPartner
                        ? "border-slate-300 shadow-sm hover:border-slate-400 hover:shadow-md"
                        : "border-slate-200 hover:border-[#1B5888]/50 hover:shadow-md shadow-xs"
                    }`}
                >
                  {/* BADGES CONTAINER */}
                  {(usesStanomer || isPartner) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {usesStanomer && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200/80">
                          <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                          <span>{t.stanomerBadge}</span>
                        </div>
                      )}

                      {isPartner && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-900 text-white">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          <span>{t.partnerBadge}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {cardBrandIconUrl ? (
                          <div className="w-10 h-10 rounded-lg bg-white p-1.5 border border-[#E5E3DF] shadow-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
                            <img
                              src={cardBrandIconUrl}
                              alt={agency.acente_adi}
                              loading="lazy"
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (cardFaviconUrl && img.dataset.fallbackTried !== "1" && img.src !== cardFaviconUrl) {
                                  img.dataset.fallbackTried = "1";
                                  img.src = cardFaviconUrl;
                                  return;
                                }
                                (img.parentElement as HTMLElement).style.display = "none";
                                const nextEl = (img.parentElement as HTMLElement).nextElementSibling;
                                if (nextEl) (nextEl as HTMLElement).classList.remove("hidden");
                              }}
                            />
                          </div>
                        ) : null}
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#12406A]/5 border border-[#1B5888]/20 text-[#12406A] font-semibold text-xs tracking-tight ${cardBrandIconUrl ? "hidden" : ""
                          }`}>
                          {cardInitials || <Building2 className="w-5 h-5 text-[#1B5888]" />}
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors truncate" title={agency.acente_adi}>
                            {agency.acente_adi}
                          </h3>
                          {(cleanCity || cardCountryLabel) && (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                              <span className="truncate">
                                {cleanCity ? `${cleanCity}, ${cardCountryLabel}` : cardCountryLabel}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex-shrink-0 pt-0.5" title={t.verifiedBadge}>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                    </div>

                    {cleanLongName && cleanLongName !== agency.acente_adi && (
                      <p className="text-xs text-slate-500 font-normal line-clamp-1">
                        {cleanLongName}
                      </p>
                    )}

                    {cleanAddress && (
                      <p className="text-xs text-slate-500 flex items-start gap-1.5 leading-relaxed">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{cleanAddress}</span>
                      </p>
                    )}
                  </div>

                  {/* ACTION BUTTONS (PHONE, EMAIL, WEBSITES) - rendered only when at least one contact field is populated */}
                  {hasContactActions && (
                    <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                      {/* Single Phone Button */}
                      {phoneCount > 0 && (
                        <button
                          type="button"
                          onClick={() => openPhoneModal(agency.acente_adi, phoneItems)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 font-medium transition cursor-pointer group/btn"
                        >
                          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                            <Phone className="w-3.5 h-3.5 text-slate-500 group-hover/btn:text-blue-600 transition-colors flex-shrink-0" />
                            <span>{t.showPhones}</span>
                            {phoneCount > 1 && (
                              <span className="text-[10px] bg-slate-100 group-hover/btn:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                                {phoneCount}
                              </span>
                            )}
                            {hasWhatsApp && (
                              <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                                {t.profileReqChannelWhatsapp}
                              </span>
                            )}
                            {hasViber && (
                              <span className="text-[10px] bg-violet-50 text-violet-700 border border-violet-200 px-1.5 py-0.5 rounded font-semibold">
                                {t.profileReqChannelViber}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 group-hover/btn:text-slate-600 font-normal flex-shrink-0 ml-2">
                            {t.callAction} →
                          </span>
                        </button>
                      )}

                      {/* Single Email Button */}
                      {emailCount > 0 && (
                        <button
                          type="button"
                          onClick={() => openEmailModal(agency.acente_adi, agency.eposta_adresleri!)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 font-medium transition cursor-pointer group/btn"
                        >
                          <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-slate-500 group-hover/btn:text-violet-600 transition-colors" />
                            <span>{t.showEmails}</span>
                            {emailCount > 1 && (
                              <span className="text-[10px] bg-slate-100 group-hover/btn:bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                                {emailCount}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 group-hover/btn:text-slate-600 font-normal">
                            {t.emailAction} →
                          </span>
                        </button>
                      )}

                      {/* Websites */}
                      {websites.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {websites.map((web, idx) => (
                            <a
                              key={idx}
                              href={/^https?:\/\//i.test(web) ? web : "https://" + web}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 text-xs font-medium transition truncate max-w-full group/web"
                            >
                              <Globe className="w-3.5 h-3.5 text-slate-400 group-hover/web:text-blue-600 flex-shrink-0 transition-colors" />
                              <span className="truncate">{web.replace(/^https?:\/\//i, "").replace(/\/$/, "")}</span>
                              <ArrowUpRight className="w-3 h-3 text-slate-400 group-hover/web:text-slate-600 flex-shrink-0 opacity-70 group-hover/web:opacity-100 transition" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* CTA + PROFILE UPDATE / REMOVE FOOTER */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    {!isPartner && !usesStanomer && (
                      <Link
                        href="/agencies"
                        className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 hover:text-slate-900 font-medium text-xs transition-colors group/cta"
                      >
                        <span className="flex items-center gap-1.5 text-slate-600">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 group-hover/cta:text-slate-600" />
                          <span>{t.ctaTitle}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-blue-600 group-hover/cta:text-blue-700 font-semibold text-[11px]">
                          {t.ctaButton}
                          <ArrowUpRight className="w-3 h-3 transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                        </span>
                      </Link>
                    )}
                    <div className="text-center pt-0.5">
                      <button
                        type="button"
                        onClick={() => openProfileRequestModal(agency)}
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 underline underline-offset-2 transition cursor-pointer"
                      >
                        {t.profileReqTrigger}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && visibleAgencies.length < filteredAgencies.length && (
          <div className="text-center pt-8">
            <button
              onClick={() => setDisplayCount(prev => prev + 24)}
              className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 hover:bg-blue-600 text-white font-bold text-sm rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <span>{t.loadMore}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      {/* AGENCY RICH PREVIEW MODAL */}
      {previewAgency && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[1950] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150 overflow-y-auto"
          onClick={() => setPreviewAgency(null)}
        >
          <div
            className="w-full max-w-4xl my-auto animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {renderAgencyShowcase(previewAgency, true)}
          </div>
        </div>
      )}

      {/* CONTACT DETAILS POPOVER / DIALOG MODAL */}
      {modal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-md border border-slate-200 space-y-5 relative animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-slate-100 text-slate-700 border border-slate-200/80">
                  {modal.type === "phone" ? <Phone className="w-5 h-5 text-slate-600" /> : <Mail className="w-5 h-5 text-slate-600" />}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-base">
                    {modal.type === "phone" ? t.phoneModalTitle : t.emailModalTitle}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">{modal.agencyName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModal({ ...modal, isOpen: false })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {modal.items.map((item, idx) => {
                const phoneMeta = modal.type === "phone" ? modal.phoneItems?.[idx] : undefined;
                const parsedPhone = modal.type === "phone" ? parsePhoneDisplay(item) : null;
                const displayValue = parsedPhone ? parsedPhone.number : item;
                const dialable = modal.type === "phone" ? (extractDialablePhone(item) || displayValue.replace(/\s+/g, "")) : "";
                const waHref = phoneMeta?.is_whatsapp ? getWhatsAppHref(item) : null;
                const viberHref = phoneMeta?.is_viber ? getViberHref(item) : null;

                return (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/80 hover:bg-white hover:border-slate-300 transition-colors gap-2.5"
                  >
                    <div className="min-w-0">
                      <span className={`font-medium text-slate-800 text-sm block ${modal.type === "phone" ? "tabular-nums" : "truncate"}`}>
                        {displayValue}
                      </span>
                      {parsedPhone?.note && (
                        <span className="text-xs text-slate-500 font-normal block truncate">
                          {parsedPhone.note}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleCopy(displayValue)}
                        className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-900 inline-flex items-center justify-center transition cursor-pointer"
                        title={copiedItem === displayValue ? t.copiedAction : t.copyAction}
                        aria-label={copiedItem === displayValue ? t.copiedAction : t.copyAction}
                      >
                        {copiedItem === displayValue ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={t.profileReqChannelWhatsapp}
                          className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5" />
                          <span>{t.profileReqChannelWhatsapp}</span>
                        </a>
                      )}
                      {viberHref && (
                        <a
                          href={viberHref}
                          title={t.profileReqChannelViber}
                          className="h-8 px-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition"
                        >
                          <ViberIcon className="w-3.5 h-3.5" />
                          <span>{t.profileReqChannelViber}</span>
                        </a>
                      )}

                      {modal.type === "phone" ? (
                        <a
                          href={`tel:${dialable}`}
                          className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition"
                        >
                          <Phone className="w-3.5 h-3.5 text-slate-300" />
                          <span>{t.callAction}</span>
                        </a>
                      ) : (
                        <a
                          href={"mailto:" + item}
                          className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition"
                        >
                          <Mail className="w-3.5 h-3.5 text-slate-300" />
                          <span>{t.emailAction}</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setModal({ ...modal, isOpen: false })}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-lg transition cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE UPDATE / REMOVAL REQUEST MODAL */}
      {requestAgency && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => !reqSubmitting && setRequestAgency(null)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-md border border-slate-200 space-y-4 relative animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-semibold text-slate-900 text-base">{t.profileReqTitle}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.profileReqAgencyLabel}: <span className="font-semibold text-slate-700">{requestAgency.acente_adi}</span>{" "}
                  <span className="font-mono text-slate-400">#{requestAgency.id}</span>
                </p>
              </div>
              <button
                type="button"
                disabled={reqSubmitting}
                onClick={() => setRequestAgency(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                aria-label={t.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitProfileRequest} className="space-y-4">
              {/* Hidden honeypot for bots */}
              <input
                type="text"
                name="company_fax"
                value={reqHoneypot}
                onChange={(e) => setReqHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              {/* Request Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.profileReqTypeLabel}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <label
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs font-medium cursor-pointer transition ${reqType === "UPDATE"
                        ? "border-[#1B5888] bg-[#1B5888]/5 text-[#12406A]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                  >
                    <input
                      type="radio"
                      name="request_type"
                      value="UPDATE"
                      checked={reqType === "UPDATE"}
                      onChange={() => setReqType("UPDATE")}
                      className="accent-[#1B5888]"
                    />
                    <span>{t.profileReqTypeUpdate}</span>
                  </label>
                  <label
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs font-medium cursor-pointer transition ${reqType === "REMOVE"
                        ? "border-rose-400 bg-rose-50/60 text-rose-800"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                  >
                    <input
                      type="radio"
                      name="request_type"
                      value="REMOVE"
                      checked={reqType === "REMOVE"}
                      onChange={() => setReqType("REMOVE")}
                      className="accent-rose-600"
                    />
                    <span>{t.profileReqTypeRemove}</span>
                  </label>
                </div>
              </div>

              {/* Contact Channel */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.profileReqChannelLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["EMAIL", "VIBER", "WHATSAPP"] as const).map((ch) => {
                    const label =
                      ch === "EMAIL"
                        ? t.profileReqChannelEmail
                        : ch === "VIBER"
                          ? t.profileReqChannelViber
                          : t.profileReqChannelWhatsapp;
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => {
                          setReqChannel(ch);
                          setReqError(null);
                        }}
                        className={`py-2 px-2 rounded-lg border text-xs font-semibold transition cursor-pointer ${reqChannel === ch
                            ? "border-[#1B5888] bg-[#1B5888] text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contact Info (Required) */}
              <div className="space-y-1">
                <label htmlFor="profile-req-contact" className="block text-xs font-semibold text-slate-700">
                  {t.profileReqContactLabel} <span className="text-rose-500">*</span>
                </label>
                <input
                  id="profile-req-contact"
                  type={reqChannel === "EMAIL" ? "email" : "text"}
                  required
                  value={reqContact}
                  onChange={(e) => {
                    setReqContact(e.target.value);
                    if (reqError) setReqError(null);
                  }}
                  placeholder={
                    reqChannel === "EMAIL"
                      ? t.profileReqContactPlaceholderEmail
                      : t.profileReqContactPlaceholderPhone
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B5888]/30 focus:border-[#1B5888]"
                />
              </div>

              {/* Website URL (Optional, only for UPDATE) */}
              {reqType === "UPDATE" && (
                <div className="space-y-1">
                  <label htmlFor="profile-req-website" className="block text-xs font-semibold text-slate-700">
                    {t.profileReqWebsiteLabel}
                  </label>
                  <input
                    id="profile-req-website"
                    type="text"
                    value={reqWebsite}
                    onChange={(e) => setReqWebsite(e.target.value)}
                    placeholder={t.profileReqWebsitePlaceholder}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B5888]/30 focus:border-[#1B5888]"
                  />
                </div>
              )}

              {/* Message (Optional) */}
              <div className="space-y-1">
                <label htmlFor="profile-req-message" className="block text-xs font-semibold text-slate-700">
                  {t.profileReqMessageLabel}
                </label>
                <textarea
                  id="profile-req-message"
                  rows={3}
                  value={reqMessage}
                  onChange={(e) => setReqMessage(e.target.value)}
                  placeholder={t.profileReqMessagePlaceholder}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B5888]/30 focus:border-[#1B5888] resize-none"
                />
              </div>

              {reqError && (
                <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {reqError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={reqSubmitting}
                  onClick={() => setRequestAgency(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  {t.close}
                </button>
                <button
                  type="submit"
                  disabled={reqSubmitting}
                  className="px-4 py-2 rounded-lg bg-[#1B5888] hover:bg-[#12406A] disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
                >
                  {reqSubmitting ? t.profileReqSubmitting : t.profileReqSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUCCESS TOAST */}
      {reqToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[2100] max-w-md w-[calc(100%-2rem)] bg-[#12406A] text-white px-4 py-3 rounded-xl shadow-lg border border-white/15 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{reqToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setReqToast(null)}
            className="p-1 rounded hover:bg-white/10 transition cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <footer className="py-12 border-t border-slate-200/80 bg-white w-full mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 opacity-60">
            <img src="/assets/logo.png" alt="Stanomer Logo" className="w-6 h-6 object-contain" />
            <span className="font-bold text-sm tracking-tight text-slate-900">Stanomer</span>
          </div>
          <p className="text-slate-400 text-xs">
            © 2026 Stanomer. {t.footerRights}
          </p>
        </div>
      </footer>
    </div>
  );
}
