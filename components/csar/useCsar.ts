"use client";

/* Chargement unique de la base CSAR côté client (public/csar.json, ~30 Ko gzip, hors bundle) :
   une seule requête partagée par le moteur, le transcodeur et le compositeur. */

import { useEffect, useState } from "react";
import { buildCsarBase, type CsarBase, type CsarFile } from "@/lib/csar";
import { buildCsarIndex, type CsarIndex } from "@/lib/csarSearch";

export interface CsarData {
  base: CsarBase;
  index: CsarIndex;
}

let promesse: Promise<CsarData> | null = null;

function charger(): Promise<CsarData> {
  if (!promesse)
    promesse = fetch("/csar.json")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<CsarFile>;
      })
      .then((f) => {
        const base = buildCsarBase(f);
        return { base, index: buildCsarIndex(base) };
      })
      .catch((e) => {
        promesse = null; // nouvel essai au prochain montage
        throw e;
      });
  return promesse;
}

export function useCsar(): { data: CsarData | null; error: boolean } {
  const [data, setData] = useState<CsarData | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let vivant = true;
    charger()
      .then((d) => vivant && setData(d))
      .catch(() => vivant && setError(true));
    return () => {
      vivant = false;
    };
  }, []);
  return { data, error };
}

export async function copier(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    return false;
  }
}
