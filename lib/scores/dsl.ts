/* Raccourcis d'écriture des définitions (lib/scores/defs/*). Purement syntaxiques : ils
   produisent des objets Item sérialisables. Format compact des options : "10=Indépendant|5=Aide|0=Dépendant"
   (valeur, signe égal, libellé ; options séparées par « | »). */

import type { Item, Option } from "@/lib/scores/types";

export function opts(spec: string): Option[] {
  return spec.split("|").map((p) => {
    const i = p.indexOf("=");
    return { v: Number(p.slice(0, i).trim()), l: p.slice(i + 1).trim() };
  });
}

/** Options numériques simples a..b (libellé = valeur), avec ancres facultatives aux extrémités. */
export function plage(a: number, b: number, ancres?: { [v: number]: string }): Option[] {
  const out: Option[] = [];
  const pas = a <= b ? 1 : -1;
  for (let v = a; pas > 0 ? v <= b : v >= b; v += pas) out.push({ v, l: ancres?.[v] ? `${v} — ${ancres[v]}` : String(v) });
  return out;
}

type Extra = Partial<Omit<Item, "id" | "label" | "type">>;

/** Item à choix unique. */
export function ch(id: string, label: string, options: string | Option[], extra: Extra = {}): Item {
  return { id, label, type: "choix", options: typeof options === "string" ? opts(options) : options, ...extra };
}

/** Item oui / non (valeurs configurables). */
export function oui(id: string, label: string, vOui = 1, vNon = 0, extra: Extra = {}): Item {
  return { id, label, type: "choix", options: [{ v: vNon, l: "Non" }, { v: vOui, l: "Oui" }], compact: true, ...extra };
}

/** Item numérique libre (temps, distance, angle…). */
export function nb(id: string, label: string, min: number, max: number, extra: Extra = {}): Item {
  return { id, label, type: "nombre", min, max, step: 1, ...extra };
}

/** Champ texte court (intitulé d'activité, muscle…), jamais nominatif. */
export function tx(id: string, label: string, extra: Extra = {}): Item {
  return { id, label, type: "texte", facultatif: true, ...extra };
}

/**
 * Batterie d'items partageant la même échelle : ids `${prefixe}${n}` numérotés à partir de `debut`.
 * `inverses` : numéros d'items dont la cotation est inversée (valeurs miroir).
 */
export function batterie(
  prefixe: string,
  libelles: string[],
  options: string | Option[],
  extra: Extra & { debut?: number; inverses?: number[]; numeroter?: boolean } = {},
): Item[] {
  const { debut = 1, inverses = [], numeroter = true, ...reste } = extra;
  const base = typeof options === "string" ? opts(options) : options;
  const vals = base.map((o) => o.v);
  return libelles.map((l, i) => {
    const n = debut + i;
    const inv = inverses.includes(n);
    const o = inv ? base.map((op, k) => ({ v: vals[vals.length - 1 - k], l: op.l })) : base;
    return {
      id: `${prefixe}${n}`,
      label: numeroter ? `${n}. ${l}` : l,
      type: "choix" as const,
      options: o,
      compact: true,
      ...(inv ? { aide: [reste.aide, "cotation inversée"].filter(Boolean).join(" · ") } : {}),
      ...reste,
    };
  });
}

/** Items numérotés sans libellé (instruments protégés : on reporte la cotation de l'item n). */
export function numerotes(prefixe: string, n: number, options: string | Option[], extra: Extra & { debut?: number } = {}): Item[] {
  const { debut = 1, ...reste } = extra;
  return batterie(
    prefixe,
    Array.from({ length: n }, (_, i) => `Item ${debut + i}`),
    options,
    { ...reste, debut, numeroter: false },
  );
}

export const ids = (prefixe: string, n: number, debut = 1) => Array.from({ length: n }, (_, i) => `${prefixe}${debut + i}`);
