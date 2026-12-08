import type { Metadata } from "next";
import { GuideLayout } from "../../../components/GuideLayout";
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileSearch,
  Archive,
  Users,
  Scale,
} from "lucide-react";

const PAGE_URL = "https://www.stanomer.online/guide/zspnft-aml-procena-rizika-agencije-za-nekretnine";

export const metadata: Metadata = {
  title: "ZSPNFT i AML procena rizika za agencije za nekretnine u Srbiji | Stanomer",
  description:
    "Praktični vodič za obveznike po ZSPNFT u Srbiji: kada agencija za nekretnine mora da uradi Upitnik za stranku, kako se proveravaju PEP i stvarni vlasnici (UBO) i kako funkcioniše 10-godišnja KYC arhiva.",
  keywords: [
    "ZSPNFT agencije za nekretnine",
    "AML procena rizika nekretnine",
    "upitnik za stranku agencija za nekretnine",
    "uprava za sprečavanje pranja novca nekretnine",
    "stvarni vlasnik UBO provera nekretnine",
    "PEP provera stranke srbija",
    "KYC arhiva 10 godina agencije",
    "stanomer aml",
  ],
  alternates: {
    canonical: "/guide/zspnft-aml-procena-rizika-agencije-za-nekretnine",
  },
  openGraph: {
    title: "ZSPNFT / AML usklađenost za agencije za nekretnine u Srbiji | Stanomer",
    description:
      "Upitnik za stranku, PEP/UBO provera, deterministička ocena rizika i šifrovana 10-godišnja arhiva ugrađena direktno u agencijski panel.",
    url: PAGE_URL,
    siteName: "Stanomer",
    locale: "sr_RS",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZSPNFT i AML procena rizika za agencije | Stanomer",
    description:
      "Kako da agencija za nekretnine u Srbiji automatizuje KYC upitnik, analizu rizika i 10-godišnju arhivu po ZSPNFT.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: "ZSPNFT i AML procena rizika za agencije za nekretnine u Srbiji: Praktični vodič",
      description:
        "Vodič kroz ZSPNFT obaveze za posrednike u prometu i zakupu nepokretnosti u Srbiji: pragovi, faktori rizika, dokumentacija i 10-godišnje čuvanje.",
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
          name: "Kada agencija za nekretnine mora da sprovede ZSPNFT / AML analizu stranke?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Posrednici u prometu i zakupu nepokretnosti su obveznici po Zakonu o sprečavanju pranja novca i finansiranja terorizma (ZSPNFT) kod svake kupoprodaje nepokretnosti i kod zakupa čija je mesečna ili ukupna ugovorena vrednost obuhvaćena zakonskim pragom (npr. u Stanomeru je automatska provera uključena za svaku prodaju i za zakupe od 10.000 EUR naviše).",
          },
        },
        {
          "@type": "Question",
          name: "Koliko dugo agencija mora da čuva KYC i AML dokumentaciju?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Dokumentacija o identitetu stranke, stvarnim vlasnicima, proceni rizika i izvoru sredstava čuva se najmanje 10 godina od dana zaključenja posla ili prestanka poslovnog odnosa.",
          },
        },
        {
          "@type": "Question",
          name: "Šta utiče na automatsku ocenu visokog rizika u Stanomer AML modulu?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "PEP status stranke ili stvarnog vlasnika, visokorizične države, nejasan ili neevidentiran stvarni vlasnik pravnog lica (UBO) i gotovinska ili mešovita plaćanja od 10.000 EUR naviše automatski podižu nivo rizika i zahtevaju pojačanu analizu (EDD).",
          },
        },
      ],
    },
  ],
};

export default function AmlGuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GuideLayout
        currentLang="SR_LAT"
        audience="agency"
        categoryTitle="ZSPNFT i AML usklađenost"
        locationName="Srbija"
        readTime="7 min"
        title="ZSPNFT / AML za agencije za nekretnine u Srbiji: Od upitnika za stranku do 10-godišnje arhive"
        subtitle="Kako da procenu rizika, proveru funkcionera (PEP) i stvarnih vlasnika (UBO) i čuvanje KYC dokumenata prebacite iz papira u jasan, ponovljiv sistem povezan sa vašim EOP registrom."
        ctaText="Automatizujte ZSPNFT procenu rizika i KYC arhivu vaše agencije"
        ctaSubtext="Ugrađeni Stanomer AML motor ocenjuje faktore rizika, računa rok čuvanja od 10 godina i povezuje jedan odobren dosije klijenta sa više EOP poslova."
        canonicalUrl={PAGE_URL}
      >
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Agencije za nekretnine u Srbiji spadaju u obveznike po <strong>Zakonu o sprečavanju pranja novca i finansiranja terorizma (ZSPNFT)</strong>. Iako većina agencija poznaje obavezu identifikacije klijenta, u svakodnevnom radu najveći problem nije teorija, već operativna doslednost: ko je uradio procenu rizika, da li su popisani stvarni vlasnici pravnog lica, gde se čuva kopija pasoša ili APR izvoda i kako da se dokumentacija pronađe kroz pet ili osam godina.
          </p>
        </div>

        {/* Key Pillar Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6" lang="sr">
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
            <FileSearch className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">UPITNIK ZA STRANKU</h4>
              <p className="text-xs text-gray-600">Fizička i pravna lica, JMBG/PIB, dokument identifikacije i poreklo novca.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-100 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">PEP, UBO I GOTOVINA</h4>
              <p className="text-xs text-gray-600">Automatsko prepoznavanje visokog rizika i pojačanih mera (EDD).</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-start gap-3">
            <Archive className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">ARHIVA 10 GODINA</h4>
              <p className="text-xs text-gray-600">Zaključani KYC dosije sa priloženim skenovima i datumom sledeće revizije.</p>
            </div>
          </div>
        </div>

        {/* Section 1 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-brand-blue">
            <Scale className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              1. Kada se pokreće AML analiza i šta zakon očekuje od posrednika
            </h2>
          </div>

          <p className="text-gray-700 leading-relaxed">
            Pre realizacije posla (kupoprodaje ili visokovrednog zakupa), agencija mora prikupiti podatke o stranci, proveriti da li stranka nastupa u svoje ime ili za treće lice, utvrditi stvarnog vlasnika kada je stranka pravno lice i proceniti nivo rizika transakcije.
          </p>

          <ul className="space-y-2.5 text-sm text-gray-700 list-none pl-0">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Kupoprodaja i zakupljene vrednosti &ge; 10.000 EUR:</strong> U Stanomeru je veza između EOP i AML modula direktna — za svaku prodaju i za svaki zakup od 10.000 EUR naviše sistem jasno označava obaveznost AML dosijea.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Stvarni vlasnik (UBO) za firme:</strong> Ako je kupac ili zakupac domaće ili strano pravno lice, neophodno je evidentirati stvarne vlasnike ili eksplicitno označiti ako vlasnička struktura nije jasna.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Izvor sredstava i način plaćanja:</strong> Bankarski transfer, gotovina, mešovito plaćanje ili kripto imaju različitu težinu rizika i moraju biti obrazloženi pre zaključenja dosijea.</span>
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-rose-600">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              2. Kako Stanomer AML motor deterministički računa rizik
            </h2>
          </div>

          <p className="text-gray-700 leading-relaxed">
            Umesto subjektivnog pogađanja agenata, Stanomer koristi transparentnu determinističku logiku bodovanja rizika. Faktori koji direktno podižu procenu na visok rizik i zahtevaju pojačane radnje i mere (EDD) su:
          </p>

          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-2.5 text-sm text-gray-800">
            <p><strong>• Status funkcionera (PEP):</strong> Ako je stranka ili njen stvarni vlasnik javni funkcioner (+45 bodova i automatski visok rizik).</p>
            <p><strong>• Gotovina ili mešovito plaćanje &ge; 10.000 EUR:</strong> Visok prag gotovinskog plaćanja odmah aktivira visok rizik (+40 bodova).</p>
            <p><strong>• Visokorizične jurisdikcije:</strong> Povezanost stranke ili sredstava sa državama sa visokim AML rizikom (+35 bodova i automatski visok rizik).</p>
            <p><strong>• Nejasan ili nepopunjen UBO kod pravnog lica:</strong> Ako firma nema jasnu vlasničku strukturu do fizičkog lica (+30 bodova i automatski visok rizik).</p>
            <p><strong>• Nastupanje za treće lice ili kripto/kompleksno plaćanje:</strong> Dodatni ponderi (+25 bodova) sa preporukom pojačane provere.</p>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-brand-blue">
            <Users className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              3. Manje duplog posla za stalne klijente i upozorenje na odbijene stranke
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                <span>Jedan odobren dosije &rarr; više poslova</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Kada je klijent već evidentiran i ima važeći odobreni AML dosije u imeniku agencije, naredni EOP zapisi istog klijenta ga automatski prepoznaju i povezuju dok ne dođe datum periodične revizije.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Upozorenja kroz ceo panel</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Ako je neki dosije označen kao odbijen u AML reviziji, agencija dobija jasno upozorenje na povezanim oglasima, nekretninama i EOP unosima istog klijenta ili JMBG/PIB broja.
              </p>
            </div>
          </div>

          <p className="text-xs text-gray-500 pt-1">
            Pogledajte kompletan pregled koraka unutar panela:{" "}
            <a href="/support/aml-kyc-risk-screening" className="text-brand-blue font-semibold hover:underline">
              Uputstvo za AML / KYC i ZSPNFT skrining u Stanomer pomoći →
            </a>
          </p>
        </section>
      </GuideLayout>
    </>
  );
}
