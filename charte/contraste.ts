// Rapport de contraste WCAG 2.1 entre deux couleurs hexadécimales (#rrggbb), de 1 à 21.
export function contraste(couleurA: string, couleurB: string): number {
  const [clair, sombre] = [luminance(couleurA), luminance(couleurB)].sort((a, b) => b - a);
  return (clair + 0.05) / (sombre + 0.05);
}

function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Couleur invalide : ${hex}`);
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Couleurs déclarées dans un texte CSS ou Markdown sous la forme « --charte-nom … #rrggbb ».
export function jetonsCharte(texte: string): Record<string, string> {
  const jetons: Record<string, string> = {};
  for (const [, nom, hex] of texte.matchAll(/--charte-([a-z0-9-]+)\W+(#[0-9a-f]{6})\b/gi)) {
    jetons[nom] = hex.toLowerCase();
  }
  return jetons;
}
