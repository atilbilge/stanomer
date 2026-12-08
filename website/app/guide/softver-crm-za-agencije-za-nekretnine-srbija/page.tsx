import type { Metadata } from "next";
import { GuideLayout } from "../../../components/GuideLayout";
import {
  Building2,
  CheckCircle2,
  XCircle,
  Wallet,
  Smartphone,
  ShieldCheck,
  Rss,
  Users,
} from "lucide-react";

const PAGE_URL = "https://www.stanomer.online/guide/softver-crm-za-agencije-za-nekretnine-srbija";

export const metadata: Metadata = {
  title: "Softver i CRM za agencije za nekretnine u Srbiji: Kako izabrati pravi sistem | Stanomer",
  description:
    "Uporedna analiza za agencije u Beogradu, Novom Sadu i Srbiji: zašto Excel + WhatsApp i strani CRM alati ne pokrivaju 4zida/Halo XML, EUR/RSD obračune, Infostan i EOP/ZSPNFT zakone.",
  keywords: [
    "softver za agencije za nekretnine srbija",
    "crm za agencije za nekretnine",
    "program za agencije za nekretnine",
    "upravljanje zakupom softver srbija",
    "nekretnine crm srbija",
    "4zida xml crm",
    "evidencija o posredovanju program",
    "stanomer za agencije",
  ],
  alternates: {
    canonical: "/guide/softver-crm-za-agencije-za-nekretnine-srbija",
  },
  openGraph: {
    title: "Softver i CRM za agencije za nekretnine u Srbiji | Stanomer",
    description:
      "Modularni operativni sistem pravljen za srpsko tržište: 4zida i Halo Oglasi XML, EUR/RSD kirije i računi, mobilna aplikacija za vlasnike i zakupce, EOP i ZSPNFT AML.",
    url: PAGE_URL,
    siteName: "Stanomer",
    locale: "sr_RS",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Softver i CRM za agencije za nekretnine u Srbiji | Stanomer",
    description:
      "Uporedite Excel, strane PropTech alate i domaći modularni sistem sa EOP, AML, XML feedovima i EUR/RSD obračunima.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: "Softver i CRM za agencije za nekretnine u Srbiji: Šta je zaista potrebno lokalnoj agenciji",
      description:
        "Vodič za izbor softvera za agencije za nekretnine u Srbiji: lokalni XML portali, dvojno EUR/RSD računovodstvo zakupa, mobilni portal za klijente i EOP/ZSPNFT usklađenost.",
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
          name: "Zašto strani PropTech i CRM alati ne odgovaraju u potpunosti agencijama u Srbiji?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Međunarodni alati nemaju gotove XML feedove za 4zida.rs i Halo Oglasi, ne razdvajaju istovremeno kiriju u EUR i komunalije (Infostan, struja) u RSD i ne podržavaju srpsku Evidenciju o posredovanju (EOP) niti ZSPNFT AML zahteve.",
          },
        },
        {
          "@type": "Question",
          name: "Da li agencija mora da kupi i deo za oglase i deo za upravljanje zakupom?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ne. Stanomer je modularan: agencija može aktivirati samo Portfolio i distribuciju (oglasi, XML portali, izlog i CRM), samo Upravljanje zakupom (ugovori, EUR/RSD kirije i računi, popravke i mobilna aplikacija za klijente), ili oba modula zajedno uz 20% paketne uštede. Tim/Zadaci i EOP/AML su uključeni u svaki paket.",
          },
        },
      ],
    },
  ],
};

export default function AgencySoftwareGuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GuideLayout
        currentLang="SR_LAT"
        audience="agency"
        categoryTitle="Softver i CRM za agencije"
        locationName="Srbija"
        readTime="7 min"
        title="Softver i CRM za agencije za nekretnine u Srbiji: Kako izabrati sistem bez kompromisa"
        subtitle="Kada kancelarija preraste 15–20 stanova ili vodi desetine aktivnih oglasa, pitanje više nije da li treba softver, već da li taj softver razume realnost rada u Srbiji."
        ctaText="Testirajte ceo sistem u živom demou za 10 sekundi"
        ctaSubtext="Izaberite samo distribuciju oglasa, samo upravljanje zakupima ili oba modula zajedno (sa 20% popusta). EOP, ZSPNFT AML i Kanban zadaci za tim dolaze uključeni."
        canonicalUrl={PAGE_URL}
      >
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Većina agencija za nekretnine u Beogradu, Novom Sadu i širom Srbije svakodnevno kombinuje četiri nepovezana alata: ručni unos na <strong>4zida.rs</strong> i <strong>Halo Oglasi</strong>, Excel tabele za praćenje kirija u evrima i računa u dinarima, Viber/WhatsApp grupe za komunikaciju sa vlasnicima i zakupcima i posebne registratore za <strong>EOP i ZSPNFT</strong>.
          </p>
        </div>

        {/* Comparison Table */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
            1. Poređenje pristupa na tržištu Srbije
          </h2>

          <div className="overflow-x-auto border border-gray-200 rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 font-bold">
                  <th className="py-3 px-4">Zahtev agencije</th>
                  <th className="py-3 px-4">Excel + WhatsApp</th>
                  <th className="py-3 px-4">Strani CRM / PMS</th>
                  <th className="py-3 px-4 text-brand-blue">Stanomer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">4zida.rs &amp; Halo Oglasi XML</td>
                  <td className="py-3 px-4 text-gray-500">Ručno prekucavanje</td>
                  <td className="py-3 px-4 text-rose-600"><span className="inline-flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Nema</span></td>
                  <td className="py-3 px-4 text-emerald-700 font-semibold"><span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Živi XML feed</span></td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Kirija u EUR + Infostan u RSD</td>
                  <td className="py-3 px-4 text-gray-500">Mešanje u kolonama</td>
                  <td className="py-3 px-4 text-rose-600"><span className="inline-flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Jedna valuta</span></td>
                  <td className="py-3 px-4 text-emerald-700 font-semibold"><span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Odvojene EUR/RSD kolone</span></td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">EOP knjiga &amp; ZSPNFT AML</td>
                  <td className="py-3 px-4 text-gray-500">Papir / odvojeni fajlovi</td>
                  <td className="py-3 px-4 text-rose-600"><span className="inline-flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Nije podržano</span></td>
                  <td className="py-3 px-4 text-emerald-700 font-semibold"><span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Uključeno u svaki paket</span></td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-900">Aplikacija za vlasnike i zakupce</td>
                  <td className="py-3 px-4 text-gray-500">Poruke i skrinšotovi</td>
                  <td className="py-3 px-4 text-gray-500">Samo na engleskom</td>
                  <td className="py-3 px-4 text-emerald-700 font-semibold"><span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> iOS/Android (5 jezika)</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 2: 4 Core Pillars */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
            2. Četiri stuba jednog operativnog sistema za agenciju
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Rss className="w-4 h-4 text-brand-blue" />
                <span>Portfolio i distribucija oglasa</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Unos oglasa, XML feedovi za 4zida.rs i Halo Oglasi, sopstveni web izlog agencije i Kanban CRM za prijem upita kupaca i zakupaca.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-brand-blue" />
                <span>Upravljanje zakupom i finansijama</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Mesečni obračuni kirija u EUR i komunalija (Infostan, Struja, internet) u RSD, prebijanje troškova popravki i kontrola isteka ugovora.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-brand-blue" />
                <span>Portal za vlasnike i zakupce</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Vlasnici i strani ili domaći zakupci prate statuse uplata, račune i zahteve za popravke u mobilnoj aplikaciji na 5 jezika (SR Lat/Ćir, EN, RU, TR).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                <span>EOP, ZSPNFT AML i zadaci za tim</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Uključeno bez doplate u svaki paket: zakonska EOP knjiga, ZSPNFT procena rizika, prava pristupa za agente i povezani timski zadaci.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Next step */}
        <section className="space-y-3 bg-blue-50/60 border border-blue-100 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-brand-blue font-semibold text-sm">
            <Building2 className="w-4 h-4" />
            <span>Sledeći korak za vašu kancelariju</span>
          </div>
          <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
            Ako vodite agenciju u Beogradu, Novom Sadu ili bilo kom gradu u Srbiji, možete odmah otvoriti{" "}
            <a href="/agency-panel?launch_demo=1" className="text-brand-blue font-semibold hover:underline">
              interaktivni demo bez registracije
            </a>{" "}
            ili proveriti da li se vaša agencija već nalazi u{" "}
            <a href="/real-estate-agencies" className="text-brand-blue font-semibold hover:underline">
              Stanomer registru agencija za nekretnine
            </a>.
          </p>
        </section>
      </GuideLayout>
    </>
  );
}
