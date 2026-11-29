/* Fonctions élémentaires de PRECONIA Scores (lecture des réponses, formatage), partagées
   par le moteur et les calculs spéciaux. */

import type { Item, Reponses, Score } from "@/lib/scores/types";

export const fmt = (v: number, dec = 0) =>
  v.toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec });

/** Arrondi à `dec` décimales, puis suppression des décimales nulles. */
export const arrondi = (v: number, dec = 1) => {
  const p = 10 ** dec;
  return Math.round(v * p) / p;
};

export function visible(item: Item, r: Reponses, def: Score): boolean {
  if (!item.si) return true;
  const parent = def.items.find((i) => i.id === item.si!.item);
  if (!parent) return true;
  if (!visible(parent, r, def)) return false;
  const v = valeur(parent, r);
  return v !== undefined && item.si.valeurs.includes(v);
}

/** Valeur numérique d'un item (valeur de l'option choisie, ou nombre saisi). */
export function valeur(item: Item, r: Reponses): number | undefined {
  const brut = r[item.id];
  if (brut === undefined || brut === "") return undefined;
  if (item.type === "choix") {
    const o = item.options?.[Number(brut)];
    return o?.v;
  }
  if (item.type === "nombre") {
    const n = typeof brut === "number" ? brut : Number(String(brut).replace(",", ".").trim());
    if (!Number.isFinite(n) || String(brut).trim() === "") return undefined;
    // hors des bornes de l'instrument : valeur ignorée (le formulaire le signale)
    if ((item.min !== undefined && n < item.min) || (item.max !== undefined && n > item.max)) return undefined;
    return n;
  }
  return undefined;
}

/** Source courte « Mahoney, 1965 » à partir de la première référence (en-tête du PDF). */
export function sourceCourte(def: Score): string {
  const t = def.references[0]?.texte ?? "";
  const auteur = t.split(/[ ,.]/)[0] || "Publication d'origine";
  const annee = t.match(/\b(18|19|20)\d{2}\b/)?.[0];
  return annee ? `${auteur}, ${annee}` : auteur;
}
