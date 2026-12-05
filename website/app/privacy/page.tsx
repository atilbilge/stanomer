import type { Metadata } from "next";
import { PrivacyClient } from "./PrivacyClient";

export const metadata: Metadata = {
  title: "Politika privatnosti (ZZPL i GDPR) | Stanomer",
  description:
    "Kako Stanomer prikuplja, čuva i štiti podatke o nekretninama, ugovorima i korisničkim nalozima u skladu sa ZZPL i GDPR standardima.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return <PrivacyClient />;
}
