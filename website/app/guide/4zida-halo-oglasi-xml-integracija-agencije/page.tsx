import type { Metadata } from "next";
import { GuideLayout } from "../../../components/GuideLayout";
import {
  Rss,
  CheckCircle2,
  AlertTriangle,
  Globe,
  RefreshCw,
  ShieldCheck,
  Inbox,
  Layers,
} from "lucide-react";

const PAGE_URL = "https://www.stanomer.online/guide/4zida-halo-oglasi-xml-integracija-agencije";

export const metadata: Metadata = {
  title: "4zida.rs i Halo Oglasi XML integracija za agencije za nekretnine | Stanomer",
  description:
    "Kako da agencija za nekretnine u Srbiji jednom unese oglas i automatski ga sinhronizuje na 4zida.rs, Halo Oglasi i sopstveni web sajt bez ručnog prepisivanja i zastarelih cena.",
  keywords: [
    "4zida xml integracija",
    "halo oglasi xml feed",
    "xml izvoz oglasa za nekretnine",
    "automatsko objavljivanje oglasa nekretnine srbija",
    "sinhronizacija oglasa 4zida halo oglasi",
    "softver za objavu oglasa nekretnine",
    "sajt za agenciju za nekretnine",
    "stanomer xml",
  ],
  alternates: {
    canonical: "/guide/4zida-halo-oglasi-xml-integracija-agencije",
  },
  openGraph: {
    title: "4zida.rs i Halo Oglasi XML integracija za agencije | Stanomer",
    description:
      "Unesite nekretninu jednom: ugrađena XML provera pred slanje, živi 4zida.xml i halooglasi.xml feedovi, brendirani izlog agencije i CRM upiti na jednom mestu.",
    url: PAGE_URL,
    siteName: "Stanomer",
    locale: "sr_RS",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "4zida.rs & Halo Oglasi XML feed za agencije | Stanomer",
    description:
      "Prestanite da unosite isti stan ručno na svaki portal. Živa XML distribucija i CRM prijem upita za srpske agencije.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: "4zida.rs i Halo Oglasi XML integracija: Kako da oglas unesete jednom umesto na četiri mesta",
      description:
        "Vodič za agencije za nekretnine u Srbiji o radu sa XML feedovima za 4zida.rs i Halo Oglasi, validaciji podataka i sinhronizaciji sa sopstvenim sajtom.",
      author: {
        "@type": "Organization",
        name: "Stanomer",
        url: "https://www.stanomer.online",
      },
      publisher: {
        "@type": "Organization",
        name: "Stanomer",
        logo: {
          "@type": "ImageObject",
          url: "https://www.stanomer.online/favicon.png",
        },
      },
      mainEntityOfPage: PAGE_URL,
      inLanguage: "sr",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Kako funkcioniše XML feed za 4zida.rs i Halo Oglasi?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Agencija dobija jedinstveni XML URL za svaki portal (npr. 4zida.xml i halooglasi.xml). Kada objavite, izmenite cenu ili povučete oglas u Stanomer panelu, portali preuzimaju ažurirane podatke automatski iz vašeg XML feeda.",
          },
        },
        {
          "@type": "Question",
          name: "Da li su za XML sinhronizaciju potrebni aktivni nalozi na portalima?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Da. XML feed je tehnički most za distribuciju — agencija i dalje koristi svoj komercijalni paket na portalima 4zida.rs ili Halo Oglasi i dostavlja im svoj XML link za preuzimanje.",
          },
        },
        {
          "@type": "Question",
          name: "Šta se dešava kada se oglaseni stan izda?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Uklanjanjem statusa objave u panelu oglas nestaje iz XML feeda i sa brendiranog web izloga agencije, a u Stanomeru ga jednim klikom možete pretvoriti u aktivnu upravljanu nekretninu i ugovor o zakupu.",
          },
        },
      ],
    },
  ],
};

export default function XmlGuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GuideLayout
        currentLang="SR_LAT"
        audience="agency"
        categoryTitle="Portal XML distribucija"
        locationName="Srbija"
        readTime="6 min"
        title="4zida.rs i Halo Oglasi XML integracija: Kako da oglas unesete jednom i ažurirate sve kanale odjednom"
        subtitle="Zašto ručno kačenje istog oglasa na portale i sopstveni sajt košta agente satima svake nedelje i kako živ XML feed rešava dupli unos, zastarele cene i prodate stanove koji još stoje online."
        ctaText="Povežite 4zida.rs, Halo Oglasi i sopstveni izlog iz jednog panela"
        ctaSubtext="Stanomer modul Portfolio i distribucija daje žive XML feedove (4zida.xml, halooglasi.xml), sopstveni agencijski sajt (/agencija/...) i CRM evidenciju upita."
        canonicalUrl={PAGE_URL}
      >
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            U većini agencija u Beogradu i Novom Sadu objava jedne nove nekretnine izgleda isto: agent fotografiše stan, napiše opis, zatim otvara admin panel portala <strong>4zida.rs</strong>, pa <strong>Halo Oglasi</strong>, pa eventualno sajt same agencije i na kraju ručno postavlja slike i cenu na svako mesto pojedinačno. Kada vlasnik promeni cenu sa 185.000 EUR na 179.000 EUR ili kada se stan izda, ista procedura kreće ispočetka.
          </p>
        </div>

        {/* Visual Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6" lang="sr">
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
            <Rss className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">ŽIVI XML FEEDOVI</h4>
              <p className="text-xs text-gray-600">Direktni <code>4zida.xml</code> i <code>halooglasi.xml</code> feedovi (Nekretnine.rs po zahtevu).</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-start gap-3">
            <Globe className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">BRENDIRANI IZLOG</h4>
              <p className="text-xs text-gray-600">Sopstveni javni sajt agencije sa logoom i bojama brenda na jednim klikom.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-100 flex items-start gap-3">
            <Inbox className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">CRM UPITI I ZADACI</h4>
              <p className="text-xs text-gray-600">Svaki upit kupca ili zakupca ulazi u Kanban CRM bez gubljenja po Viberu.</p>
            </div>
          </div>
        </div>

        {/* Section 1 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-amber-600">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              1. Zašto agencije gube upite i vreme bez XML integracije
            </h2>
          </div>

          <ul className="space-y-2.5 text-sm text-gray-700 list-none pl-0">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Neusklađene cene između portala:</strong> Na jednom portalu stoji stara cena, na drugom nova, što ruši poverenje kupca pre prvog poziva.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Odbijeni XML importi zbog nedostajućih polja:</strong> Portali zahtevaju tačnu strukturu za grejanje, uknjiženost, spratnost, opštinu i valutu — ako jedno obavezno polje fali, ceo oglas ne prolazi.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Dupli rad pri zatvaranju zakupa:</strong> Kada se oglas za izdavanje zatvori, podaci o vlasniku i stanu moraju ponovo da se prepisuju u tabele za praćenje kirija.</span>
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-brand-blue">
            <RefreshCw className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              2. Kako XML distribucija radi u Stanomeru
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                <span>Pre-flight provera pre objave</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Pre nego što oglas ode u feed, Stanomer proverava obavezne atribute i upozorava ako nedostaju fotografije, lokacija, kvadratura ili podaci koje portali traže.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Rss className="w-4 h-4 text-brand-blue" />
                <span>Dnevnik sinhronizacije portala</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                U tabu XML feedova agencija kopira sopstvene URL adrese (<code>4zida.xml</code> i <code>halooglasi.xml</code>) i vidi evidenciju kada su portali poslednji put povukli feed.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-blue" />
                <span>Sa oglasa na ugovor jednim klikom</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Ako pored prodaje radite i upravljanje izdavanjem, zatvoren oglas u sekundi postaje aktivna nekretnina sa mesečnim EUR/RSD obračunom bez ponovnog unosa.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Globe className="w-4 h-4 text-brand-blue" />
                <span>Javni izlog i CRM u istom toku</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Svaki aktivan oglas istovremeno puni vaš javni izlog (<code>/agencija/...</code>), dok upiti klijenata ulaze direktno u CRM sa statusima i zadacima za agente.
              </p>
            </div>
          </div>

          <p className="text-xs text-gray-500 pt-1">
            Pogledajte detaljno uputstvo za povezivanje feedova:{" "}
            <a href="/support/agency-listings-xml-leads" className="text-brand-blue font-semibold hover:underline">
              Uputstvo za oglase, XML integraciju i CRM upite →
            </a>
          </p>
        </section>
      </GuideLayout>
    </>
  );
}
