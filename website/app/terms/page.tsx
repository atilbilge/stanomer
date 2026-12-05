import type { Metadata } from "next";
import { TermsClient } from "./TermsClient";

export const metadata: Metadata = {
  title: "Uslovi korišćenja (EULA) | Stanomer",
  description:
    "Stanomer licencni ugovor sa krajnjim korisnikom (EULA), uslovi pretplate, zaštite podataka i odgovornosti.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return <TermsClient />;
}
