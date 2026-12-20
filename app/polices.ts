import localFont from "next/font/local";

// Grotesque condensée des chiffres et des dates de l'espace privé (DESIGN.md), auto-hébergée (paquet @fontsource).
// Chargée seulement par l'espace privé et la connexion : la vitrine n'emploie que IBM Plex Sans (CHARTE.md).
export const barlow = localFont({
  src: [
    { path: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2", weight: "600" },
    { path: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-barlow",
  display: "swap",
});
