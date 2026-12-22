import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { NavPublique } from "@/components/blog/NavPublique";
import { ACCUEIL_PRIVE } from "@/lib/acces";
import { PAGE_A_PROPOS, PROFIL_LINKEDIN, SITE_URL } from "@/lib/config";
import { DESCRIPTION_SITE } from "@/lib/positionnement";
import { getContenuPageVitrine } from "@/lib/vitrine";

// Typographie de la marque (CHARTE.md), auto-hébergée (paquet @fontsource, aucun service tiers).
const plex = localFont({
  src: [
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-plex",
  display: "swap",
});

// Vitrine publique à la marque Paul Girardeau : indexable, contrairement à l'espace privé (ADR 0002).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Paul Girardeau", template: "%s · Paul Girardeau" },
  description: DESCRIPTION_SITE,
  robots: { index: true, follow: true },
  icons: { icon: "/monogramme-pg.svg" },
  alternates: { types: { "application/rss+xml": `${SITE_URL}/blog/rss.xml` } },
  openGraph: { siteName: "Paul Girardeau", locale: "fr_FR" },
};

// Toujours en clair : la barre du navigateur prend le bleu du bandeau, quel que soit le réglage de l'appareil.
export const viewport: Viewport = { themeColor: "#163a7a" };

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const aPropos = (await getContenuPageVitrine(PAGE_A_PROPOS)).length > 0;
  // « Diagnostic » : sur téléphone, l'accueil et le calendrier y mènent (cinq entrées déborderaient).
  const liens = [{ href: "/diagnostic", label: "Diagnostic", large: true }, { href: "/blog", label: "Articles" }, { href: "/parcours", label: "Parcours" }, { href: "/calendrier-reglementaire", label: "Réglementation" }, ...(aPropos ? [{ href: "/a-propos", label: "À propos" }] : [])];
  // theme-clair : la vitrine reste en clair, même si l'appareil du visiteur est en mode sombre (app/globals.css).
  // Une seule famille sur la vitrine (CHARTE.md) : les dates et chiffres partagés avec l'espace privé passent en Plex.
  return (
    <div className={`theme-clair ${plex.variable} flex flex-1 flex-col bg-sheet font-marque [--font-barlow:var(--font-plex)]`}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-sheet focus:px-3 focus:py-2 focus:text-ink focus:shadow-lg">Aller au contenu</a>
      <header className="print:hidden bandeau bg-prusse text-prusse-ink">
        <nav className="mx-auto flex max-w-3xl flex-wrap items-end justify-between gap-x-6 px-4 pt-2" aria-label="Navigation de la vitrine">
          <Link href="/" className="flex items-center gap-2.5 self-center py-2 text-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG de la charte, sans traitement d'image */}
            <img src="/monogramme-pg.svg" alt="" width={28} height={28} className="rounded-[3px] ring-1 ring-white/25" />
            <span className="text-lg font-semibold tracking-[-0.01em]">Paul Girardeau</span>
          </Link>
          <NavPublique liens={liens} />
        </nav>
      </header>
      <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 pt-10 pb-16 focus:outline-none">{children}</main>
      <footer className="border-t border-rule print:hidden">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-5 text-sm text-ink-3">
          <Link href="/mentions-legales" className="inline-block py-1.5 hover:text-ink hover:underline">Mentions légales</Link>
          <Link href="/mentions-legales#donnees-personnelles" className="inline-block py-1.5 hover:text-ink hover:underline">Confidentialité et cookies</Link>
          <a href="/blog/rss.xml" className="inline-block py-1.5 hover:text-ink hover:underline">Flux RSS</a>
          {PROFIL_LINKEDIN && <a href={PROFIL_LINKEDIN} rel="me" className="inline-block py-1.5 hover:text-ink hover:underline">LinkedIn</a>}
          <span>Site personnel, sans publicité ni traceur.</span>
          <Link href={ACCUEIL_PRIVE} className="ml-auto inline-block py-1.5 hover:text-ink hover:underline">Connexion</Link>
        </div>
      </footer>
    </div>
  );
}
