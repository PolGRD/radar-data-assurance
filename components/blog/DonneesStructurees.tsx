import { serialiserJsonLd } from "@/lib/referencement";

// Données structurées schema.org, lues par les moteurs de recherche et les agents IA.
export function DonneesStructurees({ donnees }: { donnees: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiserJsonLd(donnees) }} />;
}
