import type { Language } from "../../components/LanguageProvider";

export interface GuideItem {
  lang: Language;
  city: "Belgrade" | "Novi Sad" | "Serbia" | "Srbija" | "Србија" | "Сербия" | string;
  badge: string;
  title: string;
  description: string;
  path: string;
}

export const allGuides: GuideItem[] = [
  // B2B Real Estate Agency Guides (Serbia)
  {
    lang: "SR_LAT",
    city: "Srbija",
    badge: "Vodič za agencije",
    title: "Evidencija o posredovanju (EOP): Kako da agencija u Srbiji vodi zakonsku knjigu bez greške",
    description: "Šta svaki EOP unos mora da sadrži, najčešće greške u Excelu na inspekciji i kako digitalna EOP knjiga automatski vodi godišnji redni broj i vezu sa AML-om.",
    path: "/guide/evidencija-o-posredovanju-eop-softver"
  },
  {
    lang: "SR_LAT",
    city: "Srbija",
    badge: "Vodič za agencije",
    title: "ZSPNFT / AML za agencije za nekretnine u Srbiji: Od upitnika za stranku do 10-godišnje arhive",
    description: "Praktični vodič za procenu rizika, PEP i UBO proveru stvarnih vlasnika, gotovinske pragove i 10-godišnju KYC arhivu po ZSPNFT.",
    path: "/guide/zspnft-aml-procena-rizika-agencije-za-nekretnine"
  },
  {
    lang: "SR_LAT",
    city: "Srbija",
    badge: "Vodič za agencije",
    title: "4zida.rs i Halo Oglasi XML integracija: Unesite oglas jednom umesto na četiri mesta",
    description: "Kako funkcionišu živi XML feedovi (4zida.xml i halooglasi.xml), pre-flight provera obaveznih polja, brendirani izlog i CRM evidencija upita.",
    path: "/guide/4zida-halo-oglasi-xml-integracija-agencije"
  },
  {
    lang: "SR_LAT",
    city: "Srbija",
    badge: "Vodič za agencije",
    title: "Softver i CRM za agencije za nekretnine u Srbiji: Kako izabrati sistem bez kompromisa",
    description: "Poređenje Excel + WhatsApp rada, stranih alata i domaćeg modularnog sistema sa 4zida/Halo XML-om, EUR/RSD obračunima, EOP-om i ZSPNFT AML-om.",
    path: "/guide/softver-crm-za-agencije-za-nekretnine-srbija"
  },

  // Beli Karton & Digital Nomads Guides
  {
    lang: "TR",
    city: "Belgrade & Novi Sad",
    badge: "Türkçe Rehber",
    title: "Dijital Göçmenler ve Yabancılara Ev Kiralamak: Beli Karton Süreci ve Güvenli Mülk Yönetimi",
    description: "Belgrad ve Novi Sad'da yabancılara ve dijital göçmenlere ev kiralarken bilmeniz gerekenler: Beli Karton (Beyaz Kart) bildirimi ve dijital süreç yönetimi.",
    path: "/guide/dijital-gocmenlere-ev-kiralama-beli-karton"
  },
  {
    lang: "EN",
    city: "Belgrade & Novi Sad",
    badge: "English Guide",
    title: "Renting to Foreigners and Digital Nomads in Belgrade and Novi Sad: A Guide",
    description: "Everything you need to know about the Beli Karton (White Card) process, communication, and tracking rent when leasing to expats in Serbia.",
    path: "/guide/renting-to-foreigners-digital-nomads-beli-karton"
  },
  {
    lang: "SR_LAT",
    city: "Beograd & Novi Sad",
    badge: "Srpski (Latinica)",
    title: "Kako bezbedno izdati stan strancima i digitalnim nomadima u Beogradu i Novom Sadu",
    description: "Sve što treba da znate o procesu prijave (Beli karton), komunikaciji i praćenju kirija kada izdajete stan strancima u Srbiji.",
    path: "/guide/izdavanje-stana-strancima-beli-karton"
  },
  {
    lang: "SR_CYR",
    city: "Београд & Нови Сад",
    badge: "Српски (Ћирилица)",
    title: "Како безбедно издати стан странцима и дигиталним номадима у Београду и Новом Саду",
    description: "Све што треба да знате о процесу пријаве (Бели картон), комуникацији и праћењу кирија када издајете стан странцима у Србији.",
    path: "/guide/izdavanje-stana-strancima-beli-karton-cirilica"
  },
  {
    lang: "RU",
    city: "Белград & Нови-Сад",
    badge: "Русский Гайд",
    title: "Как безопасно сдать квартиру иностранцам и цифровым кочевникам в Белграде и Нови-Саде",
    description: "Все, что нужно знать о процессе оформления «Белого картона», коммуникации и отслеживании арендной платы при сдаче жилья экспатам в Сербии.",
    path: "/guide/renting-to-foreigners-digital-nomads-beli-karton-ru"
  },

  // Serbia Lease Agreement Guides
  {
    lang: "TR",
    city: "Serbia",
    badge: "Türkçe Rehber",
    title: "Sırbistan'da Kira Sözleşmesi (Ugovor o Zakupu): Ev Sahiplerinin Bilmesi Gereken 4 Kritik Madde",
    description: "Sırbistan'da ev kiralarken hukuki olarak kendinizi nasıl korursunuz? Ugovor o zakupu maddeleri, depozito hakları ve dijital süreç yönetimi.",
    path: "/guide/sirbistan-kira-sozlesmesi-rehberi"
  },
  {
    lang: "EN",
    city: "Serbia",
    badge: "English Guide",
    title: "Lease Agreements in Serbia: Critical Points Every Landlord Must Know",
    description: "How to legally protect yourself when renting out an apartment in Serbia? A comprehensive guide on lease clauses, deposit rights, and property management.",
    path: "/guide/serbia-lease-agreement-guide"
  },
  {
    lang: "SR_LAT",
    city: "Srbija",
    badge: "Srpski (Latinica)",
    title: "Ugovor o zakupu stana u Srbiji: Šta svaki stanodavac mora da zna",
    description: "Kako pravno da se zaštitite prilikom izdavanja stana u Srbiji? Sveobuhvatni vodič o stavkama ugovora o zakupu, depozitu i upravljanju procesima.",
    path: "/guide/ugovor-o-zakupu-stana-srbija"
  },
  {
    lang: "SR_CYR",
    city: "Србија",
    badge: "Српски (Ћирилица)",
    title: "Уговор о закупу стана у Србији: Шта сваки станодавац мора да зна",
    description: "Како правно да се заштите приликом издавања стана у Србији? Свеобухватни водич о ставкама уговора о закупу, депозиту и управљању процесима.",
    path: "/guide/ugovor-o-zakupu-stana-srbija-cirilica"
  },
  {
    lang: "RU",
    city: "Сербия",
    badge: "Русский Гайд",
    title: "Договор аренды в Сербии: что должен знать каждый арендодатель",
    description: "Как юридически защитить себя при сдаче квартиры в Сербии? Подробное руководство по условиям договора аренды, депозиту и управлению недвижимостью.",
    path: "/guide/serbia-lease-agreement-guide-ru"
  },

  // Novi Sad Guides
  {
    lang: "TR",
    city: "Novi Sad",
    badge: "Türkçe Rehber",
    title: "Novi Sad'da Mülk Yönetimini Profesyonelleştirin: Ev Sahipleri İçin Dijital Sistem",
    description: "Novi Sad'daki ev sahipleri ve yatırımcılar için kiralık mülk yönetimi, kira takibi, fatura arşivleme otomasyonu ve Stanomer lokal depolama çözümü.",
    path: "/guide/novi-sad-mulk-yonetimi-rehberi"
  },
  {
    lang: "EN",
    city: "Novi Sad",
    badge: "English Guide",
    title: "Professionalize Property Management in Novi Sad: A Digital System for Landlords",
    description: "Operational guide for landlords and foreign investors in Novi Sad on finding tenants, houses for rent, cash flow transparency, and automated invoice archiving with Stanomer.",
    path: "/guide/novi-sad-property-management-guide"
  },
  {
    lang: "SR_LAT",
    city: "Novi Sad",
    badge: "Srpski (Latinica)",
    title: "Profesionalizujte upravljanje nekretninama u Novom Sadu: Digitalni sistem za stanodavce",
    description: "Vodič za stanodavce u Novom Sadu: pronalazak pravog stanara, transparentna komunikacija, oslobađanje od Excel tabela i lokalno skladištenje podataka uz Stanomer.",
    path: "/guide/upravljanje-nekretninama-novi-sad"
  },
  {
    lang: "SR_CYR",
    city: "Novi Sad",
    badge: "Српски (Ћирилица)",
    title: "Професионализујте управљање некретнинама у Новом Саду: Дигитални систем за станодавце",
    description: "Водич за станодавце у Новом Саду: проналазак станара, евиденција плаћања кирија, дигитализација рачуна и локално складиштење података.",
    path: "/guide/upravljanje-nekretninama-novi-sad-cirilica"
  },
  {
    lang: "RU",
    city: "Novi Sad",
    badge: "Русский Гайд",
    title: "Профессиональное управление недвижимостью в Нови-Саде: Цифровая система для арендодателей",
    description: "Гайд для арендодателей в Нови-Саде: поиск арендатора, дома в аренду (houses for rent in Novi Sad), управление счетами и local storage конфиденциальность.",
    path: "/guide/novi-sad-property-management-guide-ru"
  },

  // Belgrade Guides
  {
    lang: "TR",
    city: "Belgrade",
    badge: "Türkçe Rehber",
    title: "Belgrad Kiralık Daire Rehberi: Ev Bulmaktan Fatura Takibine Kadar Bilmeniz Gereken Her Şey",
    description: "Belgrad'da kiralık ev arayan expat'lar ve öğrenciler için mahalleler (Vračar, Novi Beograd), ugovor o zakupu kira sözleşmesi ve EPS/Infostan fatura takip rehberi.",
    path: "/guide/belgrad-kiralik-daire-rehberi"
  },
  {
    lang: "EN",
    city: "Belgrade",
    badge: "English Guide",
    title: "The Ultimate Guide to Renting an Apartment in Belgrade: From Searching to Managing Utilities",
    description: "Everything expats, digital nomads, and international students need to know about Belgrade rental market, lease contracts, and utility management in Serbia.",
    path: "/guide/belgrade-apartment-rental-guide"
  },
  {
    lang: "SR_LAT",
    city: "Belgrade",
    badge: "Srpski (Latinica)",
    title: "Vodič za izdavanje stanova u Beogradu: Od pronalaska do praćenja računa",
    description: "Praktični vodič za potragu stana u Beogradu, ključne stavke Ugovora o zakupu i jednostavna organizacija računa za struju i Infostan.",
    path: "/guide/vodic-za-izdavanje-stanova-beograd"
  },
  {
    lang: "SR_CYR",
    city: "Belgrade",
    badge: "Српски (Ћирилица)",
    title: "Водич за издавање станова у Београду: Од проналаска до праћења рачуна",
    description: "Практични водич за потрагу стана у Београду, кључне ставке Уговора о закупу и једноставна организација рачуна за струју и Инфостан.",
    path: "/guide/vodic-za-izdavanje-stanova-beograd-cirilica"
  },
  {
    lang: "RU",
    city: "Belgrade",
    badge: "Русский Гайд",
    title: "Руководство по аренде квартир в Белграде: От поиска до управления счетами",
    description: "Полный гайд по аренде жилья в Белграде: поиск района (Врачар, Нови Белград), договор Ugovor o zakupu и оплата коммунальных счетов.",
    path: "/guide/belgrade-apartment-rental-guide-ru"
  }
];
