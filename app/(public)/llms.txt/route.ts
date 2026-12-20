import { articlesPublies } from "@/lib/articles";
import { llmsTxt } from "@/lib/referencement";
import { getArticlesVitrine } from "@/lib/vitrine";

export const revalidate = 3600;

// Présentation du site pour les agents IA (convention llms.txt), tenue à jour avec les articles publiés.
export async function GET() {
  const articles = articlesPublies(await getArticlesVitrine(), new Date().toISOString().slice(0, 10));
  return new Response(llmsTxt(articles), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
