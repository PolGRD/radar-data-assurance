import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoteBlocks } from "@/components/NoteBlocks";
import { PAGE_A_PROPOS } from "@/lib/config";
import { sommaire } from "@/lib/lecture";
import { getContenuPageVitrine } from "@/lib/vitrine";
import { TitrePage } from "@/components/vitrine/TitrePage";

export const revalidate = 3600;
export const metadata: Metadata = { title: "À propos", alternates: { canonical: "/a-propos" } };

// Le texte s'écrit dans la page Notion « À propos (blog public) » ; tant qu'elle est vide, la page n'existe pas.
export default async function AProposPage() {
  const contenu = await getContenuPageVitrine(PAGE_A_PROPOS);
  if (!contenu.length) notFound();
  return (
    <article className="space-y-8">
      <TitrePage>À propos</TitrePage>
      <NoteBlocks blocks={contenu} variante="lecture" sommaire={sommaire(contenu)} />
    </article>
  );
}
