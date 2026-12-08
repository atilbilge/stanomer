import type { Metadata } from "next";
import localFont from "next/font/local";
import { DM_Mono, Nunito } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { LanguageProvider } from "../components/LanguageProvider";
import { FloatingContactWidget } from "../components/FloatingContactWidget";
import "./globals.css";

const outfit = localFont({
  src: "./fonts/Outfit-VariableFont_wght.ttf",
  variable: "--font-outfit",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  style: ["normal", "italic"],
  variable: "--font-nunito",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.stanomer.online"),
  title: "Stanomer | Posle potpisa ugovora, sve na jednom mestu",
  description:
    "Zakupnina i računi, jasni za obe strane. Upravljajte ugovorima, plaćanjima i održavanjem na jednom mestu.",
  openGraph: {
    type: "website",
    siteName: "Stanomer",
    url: "https://www.stanomer.online",
    locale: "sr_RS",
    alternateLocale: ["en_US", "ru_RU", "tr_TR"],
    title: "Stanomer | Posle potpisa ugovora, sve na jednom mestu",
    description:
      "Zakupnina i računi, jasni za obe strane. Upravljajte ugovorima, plaćanjima i održavanjem na jednom mestu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stanomer | Posle potpisa ugovora, sve na jednom mestu",
    description:
      "Zakupnina i računi, jasni za obe strane. Upravljajte ugovorima, plaćanjima i održavanjem na jednom mestu.",
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.ico",
    apple: "/favicon.png",
  },
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
    other: {
      "yandex-verification": "d17cff3e7f334900",
      google: "notranslate",
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sr" className="notranslate" translate="no" suppressHydrationWarning>
      <body className={`${outfit.variable} ${nunito.variable} ${dmMono.variable} font-sans antialiased notranslate`} translate="no" suppressHydrationWarning>
        <LanguageProvider>
          {children}
          <FloatingContactWidget />
        </LanguageProvider>
        <Analytics />

        {/* Microsoft Clarity */}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "zbe1puj2g6");
          `}
        </Script>

        {/* Yandex.Metrika Counter */}
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`
            (function(m,e,t,r,i,k,a){
                m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                m[i].l=1*new Date();
                for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
                k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
            })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=110922999', 'ym');

            ym(110922999, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
          `}
        </Script>
        <noscript>
          <div>
            <img src="https://mc.yandex.ru/watch/110922999" style={{ position: "absolute", left: "-9999px" }} alt="" />
          </div>
        </noscript>
      </body>
    </html>
  );
}
