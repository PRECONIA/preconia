"use client";

/* Chargement différé des bases de l'aide au codage (CIM-10 : 1,4 Mo, CCAM : 1,1 Mo…).
   Télécharger, analyser puis indexer une base occupe le fil principal plusieurs centaines de
   millisecondes : lancé à l'arrivée sur la page, ce travail figeait l'animation d'entrée (le
   titre et le moteur apparaissaient d'un bloc). La base est donc chargée une fois l'entrée
   jouée (≈ 1 s, puis au premier moment de répit du navigateur), ou tout de suite si
   l'utilisateur sollicite le moteur avant (focus du champ). Sans différé (onglet ouvert
   par l'utilisateur), le chargement part immédiatement. */

import { useCallback, useEffect, useState } from "react";

/** Durée de l'animation d'entrée la plus tardive (.cc-rise : 4 × 90 ms de décalage + 600 ms). */
const FIN_ENTREE = 1000;

export function useChargementDiffere(differe: boolean) {
  const [pret, setPret] = useState(!differe);

  useEffect(() => {
    if (pret) return;
    let repit: number | undefined;
    const minuterie = window.setTimeout(() => {
      if ("requestIdleCallback" in window) repit = window.requestIdleCallback(() => setPret(true), { timeout: 600 });
      else setPret(true);
    }, FIN_ENTREE);
    return () => {
      window.clearTimeout(minuterie);
      if (repit !== undefined) window.cancelIdleCallback(repit);
    };
  }, [pret]);

  const demarrer = useCallback(() => setPret(true), []);
  return { pret, demarrer };
}

/** Transforme un grand tableau par tranches, en rendant la main au navigateur entre chaque
 *  tranche (la page reste fluide pendant l'indexation). `vivant()` interrompt le travail si
 *  le composant est démonté. */
export async function parTranches<A, B>(source: A[], f: (a: A) => B, vivant: () => boolean, taille = 1500): Promise<B[] | null> {
  const out: B[] = [];
  for (let i = 0; i < source.length; i += taille) {
    if (!vivant()) return null;
    const fin = Math.min(source.length, i + taille);
    for (let k = i; k < fin; k++) out.push(f(source[k]));
    await new Promise((r) => window.setTimeout(r, 0));
  }
  return vivant() ? out : null;
}
