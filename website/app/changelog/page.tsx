import type { Metadata } from "next";
import { ChangelogClient } from "./ChangelogClient";

export const metadata: Metadata = {
  title: "Istorija izdanja i ažuriranja | Stanomer",
  description:
    "Pregled novih funkcija, EOP/AML nadogradnji, agencijskog portala i sigurnosnih poboljšanja u Stanomer platformi.",
  alternates: {
    canonical: "/changelog",
  },
};

export default function ChangelogPage() {
  return <ChangelogClient />;
}
