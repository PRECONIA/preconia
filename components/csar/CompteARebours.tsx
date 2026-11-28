"use client";

/* Jours restants avant une échéance (ex. passage obligatoire au CSAR le 01/01/2027).
   Calculé dans le navigateur (la page est statique) ; rien au rendu serveur, rien après
   l'échéance. */

import { useSyncExternalStore } from "react";

const abonnement = () => () => {};

export function CompteARebours({ cible, className = "" }: { cible: string; className?: string }) {
  const jours = useSyncExternalStore(
    abonnement,
    () => Math.ceil((Date.parse(cible) - Date.now()) / 86_400_000),
    () => null,
  );
  if (jours === null || jours <= 0) return null;
  return <span className={className}>J-{jours}</span>;
}
