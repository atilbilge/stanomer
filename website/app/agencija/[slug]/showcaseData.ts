import type { Language } from "../../../components/LanguageProvider";

export type ShowcaseTemplate =
  | "stanomer_modern"
  | "quiet_luxury"
  | "minimal_light"
  | "kolm_dark"
  | "lumira"
  | "aldervik"
  | "sage"
  | "onyx_dark";

export type ShowcasePalette =
  | "royal_blue"
  | "champagne_gold"
  | "emerald_prestige"
  | "burgundy_classic"
  | "kolm_mint"
  | "lumira_coral"
  | "aldervik_amber"
  | "sage_terracotta"
  | "onyx_brass";
export type ShowcaseRadius = "sharp" | "subtle" | "rounded" | "pill";
export type ContactChannels = "both" | "whatsapp" | "viber" | "none";

export interface ShowcaseImage {
  id: string;
  url: string;
  order_index: number;
  is_cover: boolean;
}

export interface ShowcaseListing {
  id: string;
  external_ref: string | null;
  title: string;
  description: string | null;
  transaction_type: string;
  property_type: string;
  price: number;
  currency: string;
  area_sqm: number | null;
  room_count: string | null;
  floor: string | null;
  total_floors: number | null;
  heating_type: string | null;
  condition: string | null;
  furnishing: string | null;
  city: string;
  municipality: string | null;
  neighborhood: string | null;
  address: string | null;
  amenities: string[] | null;
  created_at?: string;
  listing_images?: ShowcaseImage[];
}

export interface AgencyInfo {
  id: string;
  name: string;
  phone: string;
  email: string;
  logoUrl: string;
  city: string;
  address: string;
  heroTitle?: string;
  description?: string;
}

export interface TemplateHeroCopy {
  title: string;
  description: string;
}

export const TEMPLATE_HERO_DEFAULTS: Record<
  ShowcaseTemplate,
  Record<Language, TemplateHeroCopy>
> = {
  stanomer_modern: {
    SR_LAT: {
      title: "Odabrana ponuda nekretnina",
      description:
        "Provereni stanovi, kuće i investicione nekretnine spremne za useljenje i dugoročno ulaganje.",
    },
    SR_CYR: {
      title: "Одабрана понуда некретнина",
      description:
        "Проверени станови, куће и инвестиционе некретнине спремне за усељење и дугорочно улагање.",
    },
    EN: {
      title: "Curated Real Estate Portfolio",
      description:
        "Verified apartments, residences, and investment properties ready for living or portfolio growth.",
    },
    TR: {
      title: "Seçkin Emlak Portföyü",
      description:
        "Yaşam ve uzun vadeli yatırım için hazır, doğrulanmış daireler, villalar ve ticari mülkler.",
    },
    RU: {
      title: "Избранный каталог недвижимости",
      description:
        "Проверенные квартиры, дома и инвестиционные объекты, готовые к сделке и проживанию.",
    },
  },
  quiet_luxury: {
    SR_LAT: {
      title: "Kolekcija retkih i odabranih adresa",
      description:
        "Pažljivo birane rezidencije, penthausi i investicioni prostori na najprestižnijim lokacijama.",
    },
    SR_CYR: {
      title: "Колекција ретких и одабраних адреса",
      description:
        "Пажљиво биране резиденције, пентхауси и инвестициони простори на најпрестижнијим локацијама.",
    },
    EN: {
      title: "Collection of Rare & Distinguished Addresses",
      description:
        "Distinguished residences, penthouses, and investment properties in prime enclaves.",
    },
    TR: {
      title: "Seçkin ve Nadir Adresler Koleksiyonu",
      description:
        "En prestijli bölgelerde özenle seçilmiş rezidanslar, çatı katları ve yatırım mülkleri.",
    },
    RU: {
      title: "Коллекция редких и знаковых адресов",
      description:
        "Тщательно отобранные резиденции, пентхаусы и инвестиционные объекты в престижных районах.",
    },
  },
  minimal_light: {
    SR_LAT: {
      title: "Sveden dizajn, jasna ponuda nekretnina",
      description:
        "Pregledan izbor savremenih stanova i poslovnih prostora sa transparentnim uslovima.",
    },
    SR_CYR: {
      title: "Сведен дизајн, јасна понуда некретнина",
      description:
        "Прегледан избор савремених станова и пословних простора са транспарентним условима.",
    },
    EN: {
      title: "Clear Architecture, Focused Portfolio",
      description:
        "A refined selection of contemporary apartments and commercial spaces with transparent terms.",
    },
    TR: {
      title: "Sade Tasarım, Net Portföy Sunumu",
      description:
        "Şeffaf koşullara sahip modern daire ve ticari alanlardan oluşan seçkin portföy.",
    },
    RU: {
      title: "Лаконичный дизайн, чёткий выбор объектов",
      description:
        "Продуманная подборка современных квартир и коммерческих помещений с прозрачными условиями.",
    },
  },
  kolm_dark: {
    SR_LAT: {
      title: "Pronađite svoj sledeći dom",
      description:
        "Savremene urbane nekretnine i pametni prostori prilagođeni modernom načinu života.",
    },
    SR_CYR: {
      title: "Пронађите свој следећи дом",
      description:
        "Савремене урбане некретнине и паметни простори прилагођени модерном начину живота.",
    },
    EN: {
      title: "Find Your Next Urban Address",
      description:
        "Contemporary residences and smart investment properties tailored for modern city living.",
    },
    TR: {
      title: "Yeni Şehir Adresinizi Keşfedin",
      description:
        "Modern şehir yaşamına uygun çağdaş rezidanslar ve akıllı yatırım mülkleri.",
    },
    RU: {
      title: "Найдите свой следующий городской адрес",
      description:
        "Современная городская недвижимость и продуманные объекты для комфортной жизни и инвестиций.",
    },
  },
  lumira: {
    SR_LAT: {
      title: "Dom koji vam odgovara, bez muke",
      description:
        "Jednostavan put do idealnog stana ili kuće uz direktnu i brzu podršku našeg tima.",
    },
    SR_CYR: {
      title: "Дом који вам одговара, без муке",
      description:
        "Једноставан пут до идеалног стана или куће уз директну и брзу подршку нашег тима.",
    },
    EN: {
      title: "A Home That Fits You, Effortlessly",
      description:
        "An effortless path to your ideal apartment or house with dedicated guidance from our team.",
    },
    TR: {
      title: "Size Tam Uyan Evi Zahmetsizce Bulun",
      description:
        "Ekibimizin doğrudan desteğiyle hayalinizdeki daire veya eve ulaşmanın en kolay yolu.",
    },
    RU: {
      title: "Дом, который подходит именно вам, без лишних хлопот",
      description:
        "Простой путь к идеальной квартире или дому при прямой поддержке нашей команды.",
    },
  },
  aldervik: {
    SR_LAT: {
      title: "Nekretnine sa pažnjom prema detaljima",
      description:
        "Ekskluzivna ponuda nekretnina gde su kvalitet gradnje i dugoročna vrednost na prvom mestu.",
    },
    SR_CYR: {
      title: "Некретнине са пажњом према детаљима",
      description:
        "Ексклузивна понуда некретнина где су квалитет градње и дугорочна вредност на првом месту.",
    },
    EN: {
      title: "Properties Crafted with Attention to Detail",
      description:
        "Exclusive real estate where architectural quality and lasting value always come first.",
    },
    TR: {
      title: "Detaylara Özenle Seçilmiş Gayrimenkuller",
      description:
        "Yapı kalitesi ve uzun vadeli değerin ön planda tutulduğu seçkin mülk koleksiyonu.",
    },
    RU: {
      title: "Недвижимость с вниманием к каждой детали",
      description:
        "Эксклюзивная подборка объектов, где качество архитектуры и ценность всегда на первом месте.",
    },
  },
  sage: {
    SR_LAT: {
      title: "Kuća u kojoj se osećate kao kod kuće",
      description:
        "Svetli, topli prostori i pouzdano vođenje kroz svaki korak kupovine ili zakupa.",
    },
    SR_CYR: {
      title: "Кућа у којој се осећате као код куће",
      description:
        "Светли, топли простори и поуздано вођење кроз сваки корак куповине или закупа.",
    },
    EN: {
      title: "A Place Where You Truly Feel at Home",
      description:
        "Warm, sunlit spaces paired with trustworthy guidance through every step of your move.",
    },
    TR: {
      title: "Kendinizi Gerçekten Evinizde Hissedeceğiniz Mekanlar",
      description:
        "Sıcak, ferah yaşam alanları ve her adımda güvenilir danışmanlık desteği.",
    },
    RU: {
      title: "Пространство, где вы чувствуете себя как дома",
      description:
        "Светлые уютные интерьеры и надёжное сопровождение на каждом этапе сделки.",
    },
  },
  onyx_dark: {
    SR_LAT: {
      title: "Retke adrese za retke ukuse",
      description:
        "Istaknute rezidencije, penthausi i investicione nekretnine na najtraženijim gradskim lokacijama.",
    },
    SR_CYR: {
      title: "Ретке адресе за ретке укусе",
      description:
        "Истакнуте резиденције, пентхауси и инвестиционе некретнине на најтраженијим градским локацијама.",
    },
    EN: {
      title: "Rare Addresses for Discerning Tastes",
      description:
        "Distinguished residences, penthouses, and investment properties in prime enclaves.",
    },
    TR: {
      title: "Seçkin Zevkler İçin Nadir Adresler",
      description:
        "En prestijli bölgelerde seçkin rezidanslar, çatı katları ve yatırım mülkleri.",
    },
    RU: {
      title: "Редкие адреса для ценителей исключительного",
      description:
        "Выдающиеся резиденции, пентхаусы и инвестиционная недвижимость в лучших локациях.",
    },
  },
};

export function getTemplateHeroDefaults(
  template: ShowcaseTemplate | string | undefined,
  lang: Language = "SR_LAT"
): TemplateHeroCopy {
  const tplKey = (
    template && template in TEMPLATE_HERO_DEFAULTS ? template : "stanomer_modern"
  ) as ShowcaseTemplate;
  const byLang = TEMPLATE_HERO_DEFAULTS[tplKey];
  return byLang[lang] || byLang.SR_LAT || byLang.EN;
}

export function isMatchingAnyTemplateHeroDefault(
  value: string,
  field: "title" | "description"
): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  for (const tplMap of Object.values(TEMPLATE_HERO_DEFAULTS)) {
    for (const copy of Object.values(tplMap)) {
      if (copy[field].trim() === trimmed) return true;
    }
  }
  return false;
}

export const SHOWCASE_LANG_META: Record<Language, { code: Language; short: string; label: string }> = {
  SR_LAT: { code: "SR_LAT", short: "SR", label: "SR (Latinica)" },
  SR_CYR: { code: "SR_CYR", short: "СР", label: "СР (Ћирилица)" },
  EN: { code: "EN", short: "EN", label: "EN (English)" },
  RU: { code: "RU", short: "RU", label: "RU (Русский)" },
  TR: { code: "TR", short: "TR", label: "TR (Türkçe)" },
};


export const PALETTE_TOKENS: Record<
  ShowcasePalette,
  {
    primary: string;
    headerGradient: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  royal_blue: {
    primary: "#2563eb",
    headerGradient: "from-slate-900 via-slate-900 to-blue-950",
    badgeBg: "bg-blue-50 text-blue-700 border-blue-200",
    badgeText: "text-blue-700",
  },
  champagne_gold: {
    primary: "#003c52",
    headerGradient: "from-[#090B0E] via-[#0d151c] to-[#003c52]",
    badgeBg: "bg-amber-50 text-[#003c52] border-[#c8a97e]",
    badgeText: "text-[#003c52]",
  },
  emerald_prestige: {
    primary: "#059669",
    headerGradient: "from-slate-900 via-emerald-950 to-teal-950",
    badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
    badgeText: "text-emerald-700",
  },
  burgundy_classic: {
    primary: "#be123c",
    headerGradient: "from-slate-950 via-rose-950 to-slate-900",
    badgeBg: "bg-rose-50 text-rose-800 border-rose-200",
    badgeText: "text-rose-700",
  },
  kolm_mint: {
    primary: "#5EF0B8",
    headerGradient: "from-[#111315] via-[#212427] to-[#2A2E32]",
    badgeBg: "bg-emerald-950/60 text-[#5EF0B8] border-[#5EF0B8]/30",
    badgeText: "text-[#5EF0B8]",
  },
  lumira_coral: {
    primary: "#FF6B5A",
    headerGradient: "from-[#164A6E] via-[#1E5D88] to-[#123B58]",
    badgeBg: "bg-rose-50 text-[#FF6B5A] border-[#FF6B5A]/30",
    badgeText: "text-[#FF6B5A]",
  },
  aldervik_amber: {
    primary: "#FFB020",
    headerGradient: "from-[#111A27] via-[#1C293D] to-[#2B3B52]",
    badgeBg: "bg-amber-50 text-[#9E6500] border-[#FFB020]/40",
    badgeText: "text-[#9E6500]",
  },
  sage_terracotta: {
    primary: "#D9663B",
    headerGradient: "from-[#162E25] via-[#24473A] to-[#1C372D]",
    badgeBg: "bg-orange-50 text-[#D9663B] border-[#D9663B]/30",
    badgeText: "text-[#D9663B]",
  },
  onyx_brass: {
    primary: "#D4B26A",
    headerGradient: "from-[#080809] via-[#0F0F10] to-[#1E1E22]",
    badgeBg: "bg-amber-950/40 text-[#D4B26A] border-[#D4B26A]/30",
    badgeText: "text-[#D4B26A]",
  },
};

export const UI_TEXT: Record<
  Language,
  {
    verifiedBadge: string;
    luxuryEyebrow: string;
    luxurySubtitle: string;
    allTransactions: string;
    saleFilter: string;
    rentFilter: string;
    allTypes: string;
    searchPlaceholder: string;
    activeListings: string;
    noListingsTitle: string;
    noListingsDesc: string;
    callAgency: string;
    emailAgency: string;
    listPropertyBtn: string;
    viewDetails: string;
    perMonth: string;
    rooms: string;
    floor: string;
    heating: string;
    refCode: string;
    descriptionTitle: string;
    poweredBy: string;
    agencyHubLink: string;
    // Owner Consignment Form
    ownerFormBadge: string;
    ownerFormTitle: string;
    ownerFormDesc: string;
    ownerTxLegend: string;
    ownerPropTypeLabel: string;
    ownerLocationLabel: string;
    ownerLocationPlaceholder: string;
    ownerAreaLabel: string;
    ownerPriceLabel: string;
    ownerNameLabel: string;
    ownerPhoneLabel: string;
    ownerEmailLabel: string;
    ownerNotesLabel: string;
    ownerNotesPlaceholder: string;
    ownerSubmitBtn: string;
    ownerSubmitting: string;
    ownerSuccessMsg: string;
    ownerErrorMsg: string;
    // Standard Footer
    footerAboutDesc: string;
    footerContactHeading: string;
    footerAddressLabel: string;
    footerQuickLinksHeading: string;
    footerMapLink: string;
    // Floating Contact
    floatingTitle: string;
    floatingBothDesc: string;
    floatingWhatsappDesc: string;
    floatingViberDesc: string;
    // Viewing Request
    viewingBtn: string;
    viewingModalTitle: string;
    viewingModalDesc: string;
    viewingPreferredTimeLabel: string;
    viewingPreferredTimePlaceholder: string;
    viewingSubmitBtn: string;
    viewingSuccessMsg: string;
    viewingInitialComment: string;
    systemAuthor: string;
    // Advanced Filters
    advancedFiltersBtn: string;
    hideFiltersBtn: string;
    resetFilters: string;
    priceRange: string;
    minPrice: string;
    maxPrice: string;
    areaRange: string;
    minArea: string;
    maxArea: string;
    roomStructure: string;
    allRooms: string;
    allLocations: string;
    sortBy: string;
    sortNewest: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortAreaDesc: string;
    featuresLabel: string;
    featElevator: string;
    featBalcony: string;
    featParking: string;
    featAc: string;
    featFurnished: string;
    featNewBuild: string;
    closeBtn: string;
  }
> = {
  TR: {
    closeBtn: "Kapat",
    verifiedBadge: "Doğrulanmış Partner Portföyü",
    luxuryEyebrow: "SEÇKİN GAYRİMENKUL KOLEKSİYONU",
    luxurySubtitle:
      "Mimari karakteri olan seçkin konutlar, ticari mülkler ve yatırım fırsatları.",
    allTransactions: "Tümü (Satılık & Kiralık)",
    saleFilter: "Satılık",
    rentFilter: "Kiralık",
    allTypes: "Tüm Emlak Tipleri",
    searchPlaceholder: "İlan başlığı, semt (Opština / Naselje) veya kod ara...",
    activeListings: "Aktif İlan",
    noListingsTitle: "Henüz Aktif İlan Bulunmuyor",
    noListingsDesc:
      "Filtrelerinizi değiştirebilir veya doğrudan acente ile iletişime geçebilirsiniz.",
    callAgency: "Hemen Ara",
    emailAgency: "E-posta",
    listPropertyBtn: "Mülkünüzü Satın / Kiralayın",
    viewDetails: "İncele",
    perMonth: "/ay",
    rooms: "Oda Yapısı",
    floor: "Kat",
    heating: "Isıtma",
    refCode: "İlan Kodu",
    descriptionTitle: "İlan Açıklaması",
    poweredBy: "Stanomer Agency Panel altyapısıyla çalışmaktadır.",
    agencyHubLink: "Acente Yönetim Paneli",
    ownerFormBadge: "Mülk Sahipleri İçin",
    ownerFormTitle: "Mülkünüzü Bizimle Kiralayın veya Satın",
    ownerFormDesc:
      "Gayrimenkulünüzün bilgilerini bırakın; uzman danışmanlarımız değerleme ve pazarlama süreci için sizinle iletişime geçsin.",
    ownerTxLegend: "İşlem Türü",
    ownerPropTypeLabel: "Gayrimenkul Tipi",
    ownerLocationLabel: "Şehir / Semt / Sokak",
    ownerLocationPlaceholder: "Örn: Beograd, Vračar, Krušedolska",
    ownerAreaLabel: "Metrekare (m²)",
    ownerPriceLabel: "Beklenen Fiyat (EUR)",
    ownerNameLabel: "Adınız Soyadınız",
    ownerPhoneLabel: "Telefon Numaranız",
    ownerEmailLabel: "E-posta Adresiniz (Opsiyonel)",
    ownerNotesLabel: "Mülk Hakkında Ek Bilgiler",
    ownerNotesPlaceholder: "Kat, oda sayısı, eşya durumu veya özel notlarınız...",
    ownerSubmitBtn: "Mülk Bilgilerini Acenteye Gönder",
    ownerSubmitting: "Gönderiliyor...",
    ownerSuccessMsg:
      "Talebiniz acentenin e-posta adresine başarıyla iletildi! En kısa sürede sizinle iletişime geçilecektir.",
    ownerErrorMsg: "Gönderim sırasında bir hata oluştu. Lütfen tekrar deneyin.",
    footerAboutDesc:
      "Lisanslı gayrimenkul danışmanlığı, profesyonel portföy yönetimi ve güvenli alım-satım & kiralama hizmetleri.",
    footerContactHeading: "İletişim & Ofis Bilgileri",
    footerAddressLabel: "Ofis Adresi",
    footerQuickLinksHeading: "Hızlı Menü",
    footerMapLink: "Haritada Gör",
    floatingTitle: "Hızlı İletişim",
    floatingBothDesc: "WhatsApp ve Viber üzerinden doğrudan acentemize ulaşabilirsiniz.",
    floatingWhatsappDesc: "WhatsApp üzerinden doğrudan acentemize ulaşabilirsiniz.",
    floatingViberDesc: "Viber üzerinden doğrudan acentemize ulaşabilirsiniz.",
    viewingBtn: "Randevu Al / Yer Görme Talebi",
    viewingModalTitle: "İlan İçin Yer Görme Randevusu",
    viewingModalDesc: "İlanı yerinde incelemek veya danışmanımızla görüşmek için bilgilerinizi iletin.",
    viewingPreferredTimeLabel: "Tercih Ettiğiniz Gün / Saat veya Notunuz",
    viewingPreferredTimePlaceholder: "Örn: Hafta içi saat 17:00'den sonra uygunum...",
    viewingSubmitBtn: "Randevu Talebini Gönder",
    viewingSuccessMsg: "Randevu talebiniz acenteye iletildi! Danışmanımız en kısa sürede sizinle iletişime geçecektir.",
    viewingInitialComment: "Vitrin sitesinden yer görme randevu talebi gönderildi",
    systemAuthor: "Sistem",
    advancedFiltersBtn: "Gelişmiş Filtreler",
    hideFiltersBtn: "Filtreleri Gizle",
    resetFilters: "Filtreleri Temizle",
    priceRange: "Fiyat Aralığı",
    minPrice: "Min Fiyat (€)",
    maxPrice: "Max Fiyat (€)",
    areaRange: "Metrekare",
    minArea: "Min m²",
    maxArea: "Max m²",
    roomStructure: "Oda Sayısı",
    allRooms: "Tüm Odalar",
    allLocations: "Tüm Bölgeler",
    sortBy: "Sıralama",
    sortNewest: "En Yeni İlanlar",
    sortPriceAsc: "Fiyat: Düşükten Yükseğe",
    sortPriceDesc: "Fiyat: Yüksekten Düşüğe",
    sortAreaDesc: "Metrekare: En Büyük",
    featuresLabel: "Öne Çıkan Özellikler",
    featElevator: "Asansör",
    featBalcony: "Teras / Balkon",
    featParking: "Otopark / Garaj",
    featAc: "Klima",
    featFurnished: "Eşyalı",
    featNewBuild: "Yeni Bina",
  },
  EN: {
    closeBtn: "Close",
    verifiedBadge: "Verified Partner Portfolio",
    luxuryEyebrow: "CURATED ARCHITECTURAL PORTFOLIO",
    luxurySubtitle:
      "Distinguished residences, penthouses, and investment properties in prime enclaves.",
    allTransactions: "All (Sale & Rent)",
    saleFilter: "For Sale",
    rentFilter: "For Rent",
    allTypes: "All Property Types",
    searchPlaceholder: "Search title, municipality, neighborhood or ref...",
    activeListings: "Active Listings",
    noListingsTitle: "No Active Listings Found",
    noListingsDesc:
      "Try adjusting your filters or contact the agency directly.",
    callAgency: "Call Agency",
    emailAgency: "Email",
    listPropertyBtn: "List Your Property",
    viewDetails: "View",
    perMonth: "/month",
    rooms: "Rooms",
    floor: "Floor",
    heating: "Heating",
    refCode: "Ref Code",
    descriptionTitle: "Property Description",
    poweredBy: "Powered by Stanomer Agency Panel & Multi-Portal XML Engine.",
    agencyHubLink: "Agency Hub Panel",
    ownerFormBadge: "For Property Owners",
    ownerFormTitle: "Sell or Rent Your Property With Us",
    ownerFormDesc:
      "Submit your property details below and our advisors will contact you for valuation and marketing.",
    ownerTxLegend: "Transaction Type",
    ownerPropTypeLabel: "Property Type",
    ownerLocationLabel: "City / Municipality / Street",
    ownerLocationPlaceholder: "e.g. Belgrade, Vračar",
    ownerAreaLabel: "Area (m²)",
    ownerPriceLabel: "Expected Price (EUR)",
    ownerNameLabel: "Your Full Name",
    ownerPhoneLabel: "Phone Number",
    ownerEmailLabel: "Email Address (Optional)",
    ownerNotesLabel: "Additional Property Details",
    ownerNotesPlaceholder: "Floor, rooms, furnishing, or special notes...",
    ownerSubmitBtn: "Send Property Details to Agency",
    ownerSubmitting: "Sending...",
    ownerSuccessMsg:
      "Your property inquiry has been sent directly to the agency! We will contact you shortly.",
    ownerErrorMsg: "Could not send your request. Please try again.",
    footerAboutDesc:
      "Licensed real estate brokerage, curated property portfolio, and transparent sales & rental advisory.",
    footerContactHeading: "Contact & Office Location",
    footerAddressLabel: "Office Address",
    footerQuickLinksHeading: "Quick Links",
    footerMapLink: "View on Map",
    floatingTitle: "Quick Contact",
    floatingBothDesc: "Reach our agency directly on WhatsApp & Viber.",
    floatingWhatsappDesc: "Reach our agency directly on WhatsApp.",
    floatingViberDesc: "Reach our agency directly on Viber.",
    viewingBtn: "Schedule a Viewing",
    viewingModalTitle: "Schedule an On-Site Viewing",
    viewingModalDesc: "Submit your contact details to book an on-site property tour with our advisor.",
    viewingPreferredTimeLabel: "Preferred Date / Time or Notes",
    viewingPreferredTimePlaceholder: "e.g. Available on weekdays after 5 PM...",
    viewingSubmitBtn: "Send Viewing Request",
    viewingSuccessMsg: "Your viewing request has been sent! Our advisor will contact you shortly.",
    viewingInitialComment: "Viewing request submitted via website",
    systemAuthor: "System",
    advancedFiltersBtn: "Advanced Filters",
    hideFiltersBtn: "Hide Filters",
    resetFilters: "Reset Filters",
    priceRange: "Price Range",
    minPrice: "Min Price (€)",
    maxPrice: "Max Price (€)",
    areaRange: "Area",
    minArea: "Min m²",
    maxArea: "Max m²",
    roomStructure: "Rooms",
    allRooms: "All Rooms",
    allLocations: "All Locations",
    sortBy: "Sort By",
    sortNewest: "Newest First",
    sortPriceAsc: "Price: Low to High",
    sortPriceDesc: "Price: High to Low",
    sortAreaDesc: "Area: Largest First",
    featuresLabel: "Key Features & Amenities",
    featElevator: "Elevator",
    featBalcony: "Terrace / Balcony",
    featParking: "Parking / Garage",
    featAc: "Air Conditioning",
    featFurnished: "Furnished",
    featNewBuild: "New Construction",
  },
  SR_LAT: {
    closeBtn: "Zatvori",
    verifiedBadge: "Verifikovani Portfolio Agencije",
    luxuryEyebrow: "EKSKLUZIVNA KOLEKCIJA NEKRETNINA",
    luxurySubtitle:
      "Pažljivo odabrani stanovi, luksuzne rezidencije i poslovni prostori na najtraženijim lokacijama.",
    allTransactions: "Sve (Prodaja i Izdavanje)",
    saleFilter: "Prodaja",
    rentFilter: "Izdavanje",
    allTypes: "Svi Tipovi Nekretnina",
    searchPlaceholder: "Pretražite naslov, opštinu, naselje ili šifru oglasa...",
    activeListings: "Aktivnih Oglasa",
    noListingsTitle: "Trenutno Nema Aktivnih Oglasa",
    noListingsDesc:
      "Promenite filtere pretrage ili direktno kontaktirajte agenciju.",
    callAgency: "Pozovi",
    emailAgency: "Imejl",
    listPropertyBtn: "Oglasite Vašu Nekretninu",
    viewDetails: "Pogledaj",
    perMonth: "/mesečno",
    rooms: "Struktura",
    floor: "Sprat",
    heating: "Grejanje",
    refCode: "Šifra",
    descriptionTitle: "Opis Nekretnine",
    poweredBy: "Pokreće Stanomer Agency Panel.",
    agencyHubLink: "Panel za Agencije",
    ownerFormBadge: "Za Vlasnike Nekretnina",
    ownerFormTitle: "Prodajte ili Izdajte Vašu Nekretninu Sa Nama",
    ownerFormDesc:
      "Pošaljite osnovne podatke o vašoj nekretnini i naši agenti će vas ubrzo kontaktirati radi procene i oglašavanja.",
    ownerTxLegend: "Tip Transakcije",
    ownerPropTypeLabel: "Tip Nekretnine",
    ownerLocationLabel: "Grad / Opština / Ulica",
    ownerLocationPlaceholder: "Npr. Beograd, Vračar, Krušedolska",
    ownerAreaLabel: "Kvadratura (m²)",
    ownerPriceLabel: "Okvirna Cena (EUR)",
    ownerNameLabel: "Vaše Ime i Prezime",
    ownerPhoneLabel: "Broj Telefona",
    ownerEmailLabel: "Imejl Adresa (Opciono)",
    ownerNotesLabel: "Dodatni Opis Nekretnine",
    ownerNotesPlaceholder: "Sprat, struktura, opremljenost ili napomena...",
    ownerSubmitBtn: "Pošalji Ponudu Agenciji",
    ownerSubmitting: "Slanje...",
    ownerSuccessMsg:
      "Vaša ponuda je uspešno poslata na imejl agencije! Naš tim će vas uskoro kontaktirati.",
    ownerErrorMsg: "Došlo je do greške pri slanju. Pokušajte ponovo.",
    footerAboutDesc:
      "Licencirana agencija za nekretnine, posredovanje u prodaji i izdavanju stambenih i poslovnih objekata.",
    footerContactHeading: "Kontakt Podaci i Adresa",
    footerAddressLabel: "Adresa Kancelarije",
    footerQuickLinksHeading: "Brzi Linkovi",
    footerMapLink: "Prikaži na mapi",
    floatingTitle: "Brzi Kontakt",
    floatingBothDesc: "Dostupni smo direktno putem WhatsApp-a i Viber-a.",
    floatingWhatsappDesc: "Dostupni smo direktno putem WhatsApp-a.",
    floatingViberDesc: "Dostupni smo direktno putem Viber-a.",
    viewingBtn: "Zakažite Razgledanje",
    viewingModalTitle: "Zahtev za Razgledanje Nekretnine",
    viewingModalDesc: "Ostavite Vaše podatke i naš agent će Vas kontaktirati radi dogovora termina obilaska.",
    viewingPreferredTimeLabel: "Željeni Datum / Vreme ili Napomena",
    viewingPreferredTimePlaceholder: "Npr: Odgovara mi radnim danima posle 17h...",
    viewingSubmitBtn: "Pošalji Zahtev za Razgledanje",
    viewingSuccessMsg: "Vaš zahtev za razgledanje je uspešno poslat! Naš agent će Vas uskoro kontaktirati.",
    viewingInitialComment: "Zahtev za razgledanje poslat sa sajta",
    systemAuthor: "Sistem",
    advancedFiltersBtn: "Detaljni Filteri",
    hideFiltersBtn: "Sakrij Filtere",
    resetFilters: "Poništi Filtere",
    priceRange: "Cenovni Raspon",
    minPrice: "Cena od (€)",
    maxPrice: "Cena do (€)",
    areaRange: "Kvadratura",
    minArea: "Od m²",
    maxArea: "Do m²",
    roomStructure: "Struktura",
    allRooms: "Sve Strukture",
    allLocations: "Sve Lokacije",
    sortBy: "Sortiranje",
    sortNewest: "Najnovije",
    sortPriceAsc: "Cena: Rastuće",
    sortPriceDesc: "Cena: Opadajuće",
    sortAreaDesc: "Kvadratura: Najveća",
    featuresLabel: "Karakteristike & Opremljenost",
    featElevator: "Lift",
    featBalcony: "Terasa / Balkon",
    featParking: "Parking / Garaža",
    featAc: "Klima",
    featFurnished: "Namešteno",
    featNewBuild: "Novogradnja",
  },
  SR_CYR: {
    closeBtn: "Затвори",
    verifiedBadge: "Верификовани Портфолио Агенције",
    luxuryEyebrow: "ЕКСКЛУЗИВНА КОЛЕКЦИЈА НЕКРЕТНИНА",
    luxurySubtitle:
      "Пажљиво одабрани станови, луксузне резиденције и пословни простори на најтраженијим локацијама.",
    allTransactions: "Све (Продаја и Издавање)",
    saleFilter: "Продаја",
    rentFilter: "Издавање",
    allTypes: "Сви Типови Некретнина",
    searchPlaceholder: "Претражите наслов, општину, насеље или шифру огласа...",
    activeListings: "Активних Огласа",
    noListingsTitle: "Тренутно Нема Активних Огласа",
    noListingsDesc:
      "Промените филтере претраге или директно контактирајте агенцију.",
    callAgency: "Позови",
    emailAgency: "Имејл",
    listPropertyBtn: "Огласите Вашу Некретнину",
    viewDetails: "Погледај",
    perMonth: "/месечно",
    rooms: "Структура",
    floor: "Спрат",
    heating: "Грејање",
    refCode: "Шифра",
    descriptionTitle: "Опис Некретнине",
    poweredBy: "Покреће Stanomer Agency Panel.",
    agencyHubLink: "Панел за Агенције",
    ownerFormBadge: "За Власнике Некретнина",
    ownerFormTitle: "Продајте или Издајте Вашу Некретнину Са Нама",
    ownerFormDesc:
      "Пошаљите основне податке о вашој некретнини и наши агенти ће вас убрзо контактирати ради процене и оглашавања.",
    ownerTxLegend: "Тип Трансакције",
    ownerPropTypeLabel: "Тип Некретнине",
    ownerLocationLabel: "Град / Општина / Улица",
    ownerLocationPlaceholder: "Нпр. Београд, Врачар, Крушедолска",
    ownerAreaLabel: "Квадратура (m²)",
    ownerPriceLabel: "Оквирна Цена (EUR)",
    ownerNameLabel: "Ваше Име и Презиме",
    ownerPhoneLabel: "Број Телефона",
    ownerEmailLabel: "Имејл Адреса (Опционо)",
    ownerNotesLabel: "Додатни Опис Некретнине",
    ownerNotesPlaceholder: "Спрат, структура, опремљеност или напомена...",
    ownerSubmitBtn: "Пошаљи Понуду Агенцији",
    ownerSubmitting: "Слање...",
    ownerSuccessMsg:
      "Ваша понуда је успешно послата на имејл агенције! Наш тим ће вас ускоро контактирати.",
    ownerErrorMsg: "Дошло је до грешке при слању. Покушајте поново.",
    footerAboutDesc:
      "Лиценцирана агенција за некретнине, посредовање у продаји и издавању стамбених и пословних објеката.",
    footerContactHeading: "Контакт Подаци и Адреса",
    footerAddressLabel: "Адреса Канцеларије",
    footerQuickLinksHeading: "Брзи Линкови",
    footerMapLink: "Прикажи на мапи",
    floatingTitle: "Брзи Контакт",
    floatingBothDesc: "Доступни смо директно путем WhatsApp-а и Viber-а.",
    floatingWhatsappDesc: "Доступни смо директно путем WhatsApp-а.",
    floatingViberDesc: "Доступни смо директно путем Viber-а.",
    viewingBtn: "Закажите Разгледање",
    viewingModalTitle: "Захтев за Разгледање Некретнине",
    viewingModalDesc: "Оставите Ваше податке и наш агент ће Вас контактирати ради договора термина обиласка.",
    viewingPreferredTimeLabel: "Жељени Датум / Време или Напомена",
    viewingPreferredTimePlaceholder: "Нпр: Одговара ми радним данима после 17ч...",
    viewingSubmitBtn: "Пошаљи Захтев за Разгледање",
    viewingSuccessMsg: "Ваш захтев за разгледање је успешно послат! Наш агент ће Вас ускоро контактирати.",
    viewingInitialComment: "Захтев за разгледање послат са сајта",
    systemAuthor: "Систем",
    advancedFiltersBtn: "Детаљни Филтери",
    hideFiltersBtn: "Сакриј Филтере",
    resetFilters: "Поништи Филтере",
    priceRange: "Ценовни Распон",
    minPrice: "Цена од (€)",
    maxPrice: "Цена до (€)",
    areaRange: "Квадратура",
    minArea: "Од м²",
    maxArea: "До м²",
    roomStructure: "Структура",
    allRooms: "Све Структуре",
    allLocations: "Све Локације",
    sortBy: "Сортирање",
    sortNewest: "Најновије",
    sortPriceAsc: "Цена: Растуће",
    sortPriceDesc: "Цена: Опадајуће",
    sortAreaDesc: "Квадратура: Највећа",
    featuresLabel: "Карактеристике & Опремљеност",
    featElevator: "Лифт",
    featBalcony: "Тераса / Балкон",
    featParking: "Паркинг / Гаража",
    featAc: "Клима",
    featFurnished: "Намештено",
    featNewBuild: "Новоградња",
  },
  RU: {
    closeBtn: "Закрыть",
    verifiedBadge: "Проверенное Портфолио Агентства",
    luxuryEyebrow: "ЭКСКЛЮЗИВНАЯ КОЛЛЕКЦИЯ НЕДВИЖИМОСТИ",
    luxurySubtitle:
      "Избранные резиденции, апартаменты и коммерческие объекты в лучших локациях.",
    allTransactions: "Все (Продажа и Аренда)",
    saleFilter: "Продажа",
    rentFilter: "Аренда",
    allTypes: "Все Типы Недвижимости",
    searchPlaceholder: "Поиск по заголовку, району или коду объекта...",
    activeListings: "Активных Объявлений",
    noListingsTitle: "Активных Объявлений Не Найдено",
    noListingsDesc:
      "Измените параметры фильтра или свяжитесь с агентством напрямую.",
    callAgency: "Позвонить",
    emailAgency: "Email",
    listPropertyBtn: "Сдать / Продать Объект",
    viewDetails: "Смотреть",
    perMonth: "/мес",
    rooms: "Структура",
    floor: "Этаж",
    heating: "Отопление",
    refCode: "Код",
    descriptionTitle: "Описание Объекта",
    poweredBy: "Витрина работает на базе Stanomer Agency Panel.",
    agencyHubLink: "Панель Агентства",
    ownerFormBadge: "Для Собственников",
    ownerFormTitle: "Сдайте или Продайте Вашу Недвижимость С Нами",
    ownerFormDesc:
      "Оставьте параметры вашего объекта, и наши специалисты свяжутся с вами для оценки и размещения.",
    ownerTxLegend: "Тип Сделки",
    ownerPropTypeLabel: "Тип Недвижимости",
    ownerLocationLabel: "Город / Район / Улица",
    ownerLocationPlaceholder: "Напр. Белград, Врачар",
    ownerAreaLabel: "Площадь (м²)",
    ownerPriceLabel: "Ожидаемая Цена (EUR)",
    ownerNameLabel: "Ваше Имя и Фамилия",
    ownerPhoneLabel: "Номер Телефона",
    ownerEmailLabel: "Email (Необязательно)",
    ownerNotesLabel: "Дополнительная Информация",
    ownerNotesPlaceholder: "Этаж, количество комнат, мебелировка...",
    ownerSubmitBtn: "Отправить Заявку Агентству",
    ownerSubmitting: "Отправка...",
    ownerSuccessMsg:
      "Ваша заявка успешно отправлена на email агентства! Мы свяжемся с вами в ближайшее время.",
    ownerErrorMsg: "Ошибка при отправке. Пожалуйста, попробуйте снова.",
    footerAboutDesc:
      "Лицензированное агентство недвижимости, профессиональное сопровождение сделок купли-продажи и аренды.",
    footerContactHeading: "Контакты и Адрес Офиса",
    footerAddressLabel: "Адрес Офиса",
    footerQuickLinksHeading: "Быстрые Ссылки",
    footerMapLink: "Показать на карте",
    floatingTitle: "Быстрая Связь",
    floatingBothDesc: "Свяжитесь с нашим агентством напрямую в WhatsApp и Viber.",
    floatingWhatsappDesc: "Свяжитесь с нашим агентством напрямую в WhatsApp.",
    floatingViberDesc: "Свяжитесь с нашим агентством напрямую в Viber.",
    viewingBtn: "Запросить Просмотр",
    viewingModalTitle: "Запрос на Просмотр Объекта",
    viewingModalDesc: "Оставьте контактные данные для согласования даты и времени просмотра с агентом.",
    viewingPreferredTimeLabel: "Желаемая Дата / Время или Заметка",
    viewingPreferredTimePlaceholder: "Например: Удобно в будни после 17:00...",
    viewingSubmitBtn: "Отправить Запрос на Просмотр",
    viewingSuccessMsg: "Ваш запрос на просмотр успешно отправлен! Наш агент свяжется с вами в ближайшее время.",
    viewingInitialComment: "Запрос на просмотр отправлен с сайта",
    systemAuthor: "Система",
    advancedFiltersBtn: "Расширенный Поиск",
    hideFiltersBtn: "Скрыть Фильтры",
    resetFilters: "Сбросить Фильтры",
    priceRange: "Диапазон Цен",
    minPrice: "От (€)",
    maxPrice: "До (€)",
    areaRange: "Площадь",
    minArea: "От м²",
    maxArea: "До м²",
    roomStructure: "Комнаты",
    allRooms: "Все Варианты",
    allLocations: "Все Районы",
    sortBy: "Сортировка",
    sortNewest: "Сначала Новые",
    sortPriceAsc: "Цена: По возрастанию",
    sortPriceDesc: "Цена: По убыванию",
    sortAreaDesc: "Площадь: По убыванию",
    featuresLabel: "Характеристики и Удобства",
    featElevator: "Лифт",
    featBalcony: "Терраса / Балкон",
    featParking: "Парковка / Гараж",
    featAc: "Кондиционер",
    featFurnished: "С мебелью",
    featNewBuild: "Новостройка",
  },
};

