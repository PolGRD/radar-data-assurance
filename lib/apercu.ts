// Image d'aperçu d'un article sur LinkedIn, WhatsApp, etc. : 1200 × 630, le format attendu par ces services.
export const TAILLE_APERCU = { width: 1200, height: 630 };

// Plus le titre est long, plus il est petit, pour tenir en cinq lignes au plus.
export function tailleTitreApercu(titre: string): number {
  if (titre.length <= 45) return 112;
  if (titre.length <= 80) return 88;
  if (titre.length <= 120) return 72;
  return 56;
}
