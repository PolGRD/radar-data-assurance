import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { jetonsCharte } from "@/charte/contraste";
import { tailleTitreApercu, TAILLE_APERCU } from "@/lib/apercu";
import { SITE_URL } from "@/lib/config";

const PLEX = "node_modules/@fontsource/ibm-plex-sans/files";

// Titre en blanc sur le bleu de la marque, signature en bas. Couleurs lues dans charte/jetons.css.
export async function imageApercu(titre: string) {
  const [css, monogramme, normal, gras] = await Promise.all([
    readFile(join(process.cwd(), "charte/jetons.css"), "utf8"),
    readFile(join(process.cwd(), "public/monogramme-pg.svg"), "base64"),
    readFile(join(process.cwd(), PLEX, "ibm-plex-sans-latin-400-normal.woff")),
    readFile(join(process.cwd(), PLEX, "ibm-plex-sans-latin-600-normal.woff")),
  ]);
  const couleurs = jetonsCharte(css);
  // Au-delà de 120 caractères : lignes pleines et cinq au plus (équilibrage et limite de lignes se combinent mal).
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: couleurs["prusse-700"], color: couleurs.blanc, fontFamily: "Plex" }}>
        <div style={{ display: "block", fontSize: tailleTitreApercu(titre), fontWeight: 600, lineHeight: 1.12, letterSpacing: "-0.02em", ...(titre.length > 120 ? { lineClamp: 5 } : { textWrap: "balance" }) }}>{titre}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendu en image, hors navigateur */}
          <img src={`data:image/svg+xml;base64,${monogramme}`} alt="" width={76} height={76} style={{ borderRadius: 8, border: `2px solid ${couleurs["prusse-400"]}` }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, fontWeight: 600 }}>Paul Girardeau</span>
            <span style={{ fontSize: 26, color: couleurs["prusse-50"] }}>{new URL(SITE_URL).host}</span>
          </div>
        </div>
      </div>
    ),
    { ...TAILLE_APERCU, fonts: [{ name: "Plex", data: normal, weight: 400 }, { name: "Plex", data: gras, weight: 600 }] },
  );
}
