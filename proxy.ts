import { NextResponse, type NextRequest } from "next/server";
import { estIndexable, estPublic } from "@/lib/acces";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const reponse = await garde(request);
  // Les moteurs de recherche indexent la vitrine, jamais l'espace privé ni la connexion.
  if (!estIndexable(request.nextUrl.pathname)) reponse.headers.set("X-Robots-Tag", "noindex, nofollow");
  return reponse;
}

async function garde(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  if (estPublic(pathname)) return NextResponse.next();

  if (await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ erreur: "Non connecté" }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/connexion";
  url.search = "";
  url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  // Tout passe par ici, sauf les fichiers techniques de Next.js et robots.txt ; estPublic décide du reste.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
