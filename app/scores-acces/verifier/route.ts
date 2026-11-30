import { NextResponse } from "next/server";
import { COOKIE_ACCES, DUREE_ACCES, jetonPour, suiteSure } from "@/lib/scores/acces";

/* Vérifie le mot de passe du module Scores en construction : cookie d'accès (httpOnly, 30 jours)
   et retour à la page demandée, ou retour à l'écran d'accès avec un message d'erreur. */

export async function POST(request: Request) {
  const form = await request.formData();
  const suite = suiteSure(String(form.get("suite") ?? ""));
  const jeton = await jetonPour(String(form.get("mdp") ?? ""));
  if (!jeton) {
    const retour = new URL(suite, request.url);
    retour.searchParams.set("erreur", "1");
    return NextResponse.redirect(retour, 303);
  }
  const rep = NextResponse.redirect(new URL(suite, request.url), 303);
  rep.cookies.set(COOKIE_ACCES, jeton, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DUREE_ACCES,
  });
  return rep;
}
