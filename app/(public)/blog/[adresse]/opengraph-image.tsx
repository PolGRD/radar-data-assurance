import { notFound } from "next/navigation";
import { imageApercu } from "@/components/blog/imageApercu";
import { TAILLE_APERCU } from "@/lib/apercu";
import { trouverArticlePublie } from "@/lib/articles";
import { getArticlesVitrine } from "@/lib/vitrine";

export const revalidate = 3600;
export const size = TAILLE_APERCU;
export const contentType = "image/png";
export const alt = "Titre de l'article, par Paul Girardeau";

export default async function Image({ params }: { params: Promise<{ adresse: string }> }) {
  const trouve = trouverArticlePublie(await getArticlesVitrine(), (await params).adresse, new Date().toISOString().slice(0, 10));
  if (!trouve) notFound();
  return imageApercu(trouve.article.titre);
}
