"use client";

/* N'affiche son contenu (le pied de page commun, rendu serveur) que hors du module Toxine,
   qui garde sa propre mise en page : aucune modification de app/toxine. */

import { usePathname } from "next/navigation";

export function HorsToxine({ children }: { children: React.ReactNode }) {
  const chemin = usePathname();
  return chemin?.startsWith("/toxine") ? null : children;
}
