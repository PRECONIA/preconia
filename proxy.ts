import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_ACCES, jetonValide } from "@/lib/scores/acces";

/* Proxy (ex-middleware) : le module PRECONIA Scores est en construction et réservé au titulaire
   du mot de passe. Sans cookie d'accès valide, les pages affichent l'écran « en construction »
   (même adresse, non indexable) et les données JSON répondent 401. */

export async function proxy(request: NextRequest) {
  if (await jetonValide(request.cookies.get(COOKIE_ACCES)?.value)) {
    const ok = NextResponse.next();
    ok.headers.set("X-Robots-Tag", "noindex, nofollow");
    return ok;
  }
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/scores/donnees/") || pathname.startsWith("/scores/opengraph-image")) {
    return new NextResponse("Accès réservé", { status: 401, headers: { "X-Robots-Tag": "noindex" } });
  }
  const cible = new URL("/scores-acces", request.url);
  const params = new URLSearchParams(search);
  if (params.has("erreur")) cible.searchParams.set("erreur", "1");
  params.delete("erreur");
  const reste = params.toString();
  cible.searchParams.set("suite", pathname + (reste ? `?${reste}` : ""));
  const rep = NextResponse.rewrite(cible);
  rep.headers.set("X-Robots-Tag", "noindex, nofollow");
  rep.headers.set("Cache-Control", "private, no-store");
  return rep;
}

export const config = {
  matcher: ["/scores", "/scores/:path*"],
};
