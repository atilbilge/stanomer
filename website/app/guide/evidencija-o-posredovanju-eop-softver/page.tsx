import type { Metadata } from "next";
import { GuideLayout } from "../../../components/GuideLayout";
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  Hash,
  ShieldCheck,
  Link2,
  Printer,
} from "lucide-react";

const PAGE_URL = "https://www.stanomer.online/guide/evidencija-o-posredovanju-eop-softver";

export const metadata: Metadata = {
  title: "Evidencija o posredovanju (EOP) — Softver, obrazac i vođenje knjige | Stanomer",
  description:
    "Praktični vodič za agencije za nekretnine u Srbiji: šta mora sadržati Evidencija o posredovanju (EOP), najčešće greške u Excelu na inspekciji i kako digitalni EOP sistem automatski vodi godišnji redni broj.",
  keywords: [
    "evidencija o posredovanju",
    "evidencija o posredovanju obrazac",
    "evidencija o posredovanju softver",
    "evidencija o posredovanju u prometu i zakupu nepokretnosti",
    "EOP knjiga agencije za nekretnine",
    "zakon o posredovanju u prometu i zakupu nepokretnosti",
    "program za agencije za nekretnine srbija",
    "stanomer eop",
  ],
  alternates: {
    canonical: "/guide/evidencija-o-posredovanju-eop-softver",
  },
  openGraph: {
    title: "Evidencija o posredovanju (EOP) — Digitalno vođenje za agencije | Stanomer",
    description:
      "Kako pravilno voditi Evidenciju o posredovanju u Srbiji bez rupa u rednim brojevima i povezati je sa ZSPNFT AML dokumentacijom.",
    url: PAGE_URL,
    siteName: "Stanomer",
    locale: "sr_RS",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Evidencija o posredovanju (EOP) za agencije u Srbiji | Stanomer",
    description:
      "Godišnji redni broj, JMBG/PIB imenik stranaka, povezivanje druge ugovorne strane i ZSPNFT veza na jednom mestu.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: "Evidencija o posredovanju (EOP): Kako da agencija u Srbiji vodi zakonsku knjigu bez greške",
      description:
        "Vodič za agencije za nekretnine u Srbiji o obaveznom vođenju Evidencije o posredovanju (EOP), najčešćim propustima i digitalizaciji procesa.",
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
          name: "Šta je Evidencija o posredovanju (EOP) i ko mora da je vodi?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Evidencija o posredovanju (EOP) je zakonska knjiga koju su dužni da vode svi registrovani posrednici u prometu i zakupu nepokretnosti u Republici Srbiji za svaki zaključen ugovor o posredovanju i posredovani posao.",
          },
        },
        {
          "@type": "Question",
          name: "Da li se Evidencija o posredovanju može voditi elektronski u softveru?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Da. Elektronski EOP registar sa neizmenjivim godišnjim rednim brojem, podacima o nalogodavcu (JMBG/PIB), predmetu posredovanja, statusu realizacije i mogućnošću štampe i izvoza omogućava brzu proveru tokom inspekcijskog nadzora.",
          },
        },
        {
          "@type": "Question",
          name: "Kada je uz EOP zapis obavezna i ZSPNFT (AML) procena rizika?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Kod svakog posredovanja u kupoprodaji nepokretnosti, kao i kod zakupa čija je ugovorena ili tražena vrednost 10.000 EUR ili više, agencija je dužna da sprovede radnje i mere poznavanja i praćenja stranke u skladu sa ZSPNFT.",
          },
        },
      ],
    },
  ],
};

export default function EopGuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GuideLayout
        currentLang="SR_LAT"
        audience="agency"
        categoryTitle="Pravni i operativni vodič (EOP)"
        locationName="Srbija"
        readTime="7 min"
        title="Evidencija o posredovanju (EOP): Kako da agencija u Srbiji vodi zakonsku knjigu bez stresa na inspekciji"
        subtitle="Zašto papirne sveske i Excel tabele pucaju kada raste broj ugovora, šta svaki EOP upis mora da sadrži i kako digitalni sistem automatski povezuje EOP knjigu sa oglasima i ZSPNFT AML dokumentacijom."
        ctaText="Vodite EOP knjigu i AML dokumentaciju bez ručnog prekucavanja"
        ctaSubtext="U Stanomer panelu za agencije svaki EOP upis dobija automatski godišnji redni broj i direktno se povezuje sa oglasom, ugovorom i ZSPNFT procenom rizika."
        canonicalUrl={PAGE_URL}
      >
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Svaka agencija upisana u Registar posrednika u Republici Srbiji zna da vođenje <strong>Evidencije o posredovanju (EOP)</strong> nije administrativna formalnost, već direktna zakonska obaveza po Zakonu o posredovanju u prometu i zakupu nepokretnosti. U praksi, međutim, mnoge agencije i dalje koriste odštampane obrasce, fascikle ili Excel fajlove koje agenti popunjavaju tek naknadno — često nedeljama nakon potpisa ugovora.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Problem nastaje kada se broj aktivnih oglasa i zakupa poveća: preskočeni brojevi u godišnjem nizu, nepotpuni podaci o nalogodavcu ili drugoj ugovornoj strani i nepovezana ZSPNFT dokumentacija postaju ozbiljan rizik pri prvoj kontroli tržišne inspekcije.
          </p>
        </div>

        {/* Summary Highlight Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6" lang="sr">
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
            <Hash className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">GODIŠNJI REDNI BROJ</h4>
              <p className="text-xs text-gray-600">Kontinuirani niz po kalendarskoj godini bez duplikata i praznina.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-start gap-3">
            <Link2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">OBE STRANE POSLA</h4>
              <p className="text-xs text-gray-600">Nalogodavac i druga ugovorna strana (kupac / zakupac) povezani pod istim poslom.</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-100 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs text-gray-900 tracking-wider mb-1">VEZA SA ZSPNFT (AML)</h4>
              <p className="text-xs text-gray-600">Automatsko prepoznavanje kada je obavezan AML upitnik i 10-godišnja arhiva.</p>
            </div>
          </div>
        </div>

        {/* Section 1 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-brand-blue">
            <BookOpen className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              1. Šta svaki unos u Evidenciju o posredovanju mora da pokrije
            </h2>
          </div>

          <p className="text-gray-700 leading-relaxed">
            Bez obzira na to da li agencija posreduje u prodaji ili zakupu stana, poslovnog prostora ili kuće, uredan EOP zapis mora jasno i hronološki dokumentovati sledeće celine:
          </p>

          <ul className="space-y-2.5 text-sm text-gray-700 list-none pl-0">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Jedinstveni redni broj i datum upisa:</strong> hronološko numerisanje u okviru tekuće godine sa datumom zaključenja ugovora o posredovanju.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Podaci o nalogodavcu (fizičko ili pravno lice):</strong> puno ime ili naziv firme, JMBG / broj pasoša odnosno PIB, adresa, telefon i e-pošta.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Predmet posredovanja i cena:</strong> vrsta posla (prodaja ili izdavanje), adresa i opis nepokretnosti, tražena cena i ugovorena posrednička naknada.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span><strong>Realizacija i druga ugovorna strana:</strong> status posla (aktivan, realizovan, otkazan), ugovorena konačna cena, datum realizacije i podaci druge strane u poslu.</span>
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-amber-600">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              2. Najčešće greške kada se EOP vodi u Excelu ili na papiru
            </h2>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-3 text-sm text-gray-800">
            <p className="leading-relaxed">
              <strong>1. Dupli ili preskočeni redni brojevi:</strong> Kada dva agenta istovremeno otvaraju ugovor u različitim kopijama tabele ili brišu otkazan red umesto da mu promene status u otkazan.
            </p>
            <p className="leading-relaxed">
              <strong>2. Nepovezani ponovljeni klijenti:</strong> Isti investitor ili vlasnik prodaje ili izdaje tri stana u istoj godini, a agenti svaki put ručno prekucavaju njegov JMBG, PIB i adresu sa greškama u jednoj cifri.
            </p>
            <p className="leading-relaxed">
              <strong>3. Zaboravljena AML procena rizika:</strong> Kod prodaje ili zakupa većeg od 10.000 EUR, EOP upis postoji u jednoj fascikli, ali ZSPNFT upitnik za stranku nije otvoren ili nije arhiviran uz konkretan posao.
            </p>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 text-brand-blue">
            <FileCheck2 className="w-5 h-5" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight">
              3. Kako funkcioniše Stanomer digitalna EOP knjiga
            </h2>
          </div>

          <p className="text-gray-700 leading-relaxed">
            U Stanomer panelu modul <strong>EOP i ZSPNFT AML</strong> dolazi uključen u svaki paket za agencije — bez obzira na to da li koristite samo distribuciju oglasa ili upravljanje zakupom.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Hash className="w-4 h-4 text-brand-blue" />
                <span>Automatski redni broj po godini</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Sistem automatski dodeljuje sledeći slobodan broj u tekućoj godini i sprečava brisanje zaključenih zapisa — otkazani ugovori ostaju vidljivi sa statusom otkazanog posla.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Link2 className="w-4 h-4 text-brand-blue" />
                <span>Imenik klijenata i druga strana</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Izabrani nalogodavac i druga ugovorna strana se čuvaju u zajedničkom imeniku klijenata sa JMBG/PIB podacima, tako da nema ponovnog prekucavanja pri novim poslovima.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                <span>Jedan klik do ZSPNFT / AML dosijea</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Ako je reč o prodaji ili zakupu vrednosti &ge; 10.000 EUR, EOP tabela prikazuje AML status i omogućava otvaranje ZSPNFT upitnika direktno sa već popunjenim podacima stranke.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Printer className="w-4 h-4 text-brand-blue" />
                <span>Štampa i izvoz za nadzor</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Kompletna EOP knjiga za izabranu godinu ili period može se jednim klikom pripremiti za štampu ili preuzeti kao dokument za internu reviziju i inspekciju.
              </p>
            </div>
          </div>

          <p className="text-xs text-gray-500 pt-1">
            Detaljan tehnički pregled koraka u aplikaciji možete pogledati i u našoj dokumentaciji:{" "}
            <a href="/support/eop-registry-compliance" className="text-brand-blue font-semibold hover:underline">
              Uputstvo za EOP registar u Stanomer centru za pomoć →
            </a>
          </p>
        </section>
      </GuideLayout>
    </>
  );
}
