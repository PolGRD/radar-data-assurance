import type { Metadata } from "next";
import { Accueil } from "@/components/vitrine/Accueil";
import { actionsDiagnostic } from "@/lib/diagnostic";
import { DESCRIPTION_SITE } from "@/lib/positionnement";
import { getArticlesVitrine, getCarteParcoursVitrine, getFriseVitrine } from "@/lib/vitrine";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Paul Girardeau" },
  description: DESCRIPTION_SITE,
  alternates: { canonical: "/" },
  openGraph: { type: "website", title: "Paul Girardeau", description: DESCRIPTION_SITE, url: "/" },
};

export default async function AccueilPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [articles, carte, jalons] = await Promise.all([getArticlesVitrine(), getCarteParcoursVitrine(), getFriseVitrine()]);
  return <Accueil today={today} articles={articles} carte={carte} jalons={jalons} diagnostic={actionsDiagnostic(jalons).length > 0} />;
}
