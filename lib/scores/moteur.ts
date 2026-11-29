/* Moteur de calcul de PRECONIA Scores : complétude, agrégats (somme, moyenne, pourcentage,
   KOOS, DASH), bandes d'interprétation, et texte à copier dans le logiciel métier.
   Code pur, partagé par le formulaire client, l'export PDF et les tests. Les réponses
   stockent l'index de l'option choisie (items à choix) ou la valeur saisie (nombre, texte). */

import { arrondi, fmt, valeur, visible } from "@/lib/scores/base";
import { SPECIAUX } from "@/lib/scores/speciaux";
import type { Agregat, Bande, Item, LigneResultat, Reponses, Resultat, Score, ValeurAgregat } from "@/lib/scores/types";

export { arrondi, fmt, valeur, visible };

/** Texte de la réponse (pour la copie et le PDF). */
export function texteReponse(item: Item, r: Reponses): string | undefined {
  const brut = r[item.id];
  if (brut === undefined || brut === "") return undefined;
  if (item.type === "texte") return String(brut).trim() || undefined;
  if (item.type === "choix") {
    const o = item.options?.[Number(brut)];
    if (!o) return undefined;
    // libellé seul s'il commence déjà par la valeur (« 3 — … »), sinon « libellé (valeur) »
    const l = o.l.trim();
    // libellé déjà préfixé par sa cotation (« 1+ — … », « 3 — … ») : rien à ajouter
    if (/^\S+ — /.test(l) || l.length <= 3) return l;
    return l === String(o.v) || l.startsWith(`${o.v} `) || l.startsWith(`${fmt(o.v, o.v % 1 ? 1 : 0)} `)
      ? l
      : `${l} (${fmt(o.v, o.v % 1 ? 1 : 0)})`;
  }
  const v = valeur(item, r);
  return v === undefined ? undefined : `${fmt(v, v % 1 ? 1 : 0)}${item.unite ? ` ${item.unite}` : ""}`;
}

const maxItem = (item: Item) =>
  item.type === "choix" ? Math.max(...(item.options ?? []).map((o) => o.v)) : (item.max ?? 0);
const minItem = (item: Item) =>
  item.type === "choix" ? Math.min(...(item.options ?? []).map((o) => o.v)) : (item.min ?? 0);

function itemsDe(def: Score, liste?: string[]): Item[] {
  const base = def.items.filter((i) => i.type !== "texte");
  return liste ? liste.map((id) => base.find((i) => i.id === id)).filter((i): i is Item => !!i) : base;
}


export function agreger(a: Agregat, def: Score, r: Reponses): ValeurAgregat {
  if (a.mode === "aucun") return { repondus: 0, attendus: 0 };
  if (a.mode === "special") {
    const f = SPECIAUX[a.fn];
    return f ? f(def, r) : { repondus: 0, attendus: 0 };
  }
  if (a.mode === "valeur") {
    const it = def.items.find((i) => i.id === a.item);
    const v = it ? valeur(it, r) : undefined;
    return { valeur: v, repondus: v === undefined ? 0 : 1, attendus: 1 };
  }
  const items = itemsDe(def, a.items).filter((i) => visible(i, r, def));
  const vals: { v: number; it: Item }[] = [];
  for (const it of items) {
    const v = valeur(it, r);
    if (v !== undefined) vals.push({ v, it });
  }
  const attendus = items.filter((i) => !i.facultatif).length;
  const n = vals.length;
  if (!n) return { repondus: 0, attendus };
  const somme = vals.reduce((s, x) => s + x.v, 0);
  switch (a.mode) {
    case "somme":
      return { valeur: somme, repondus: n, attendus };
    case "moyenne":
      return { valeur: somme / n, repondus: n, attendus };
    case "pourcent": {
      const min = vals.reduce((s, x) => s + minItem(x.it), 0);
      const max = vals.reduce((s, x) => s + maxItem(x.it), 0);
      return { valeur: max > min ? ((somme - min) / (max - min)) * 100 : 0, repondus: n, attendus };
    }
    case "pourcent-inverse": {
      const min = vals.reduce((s, x) => s + minItem(x.it), 0);
      const max = vals.reduce((s, x) => s + maxItem(x.it), 0);
      return { valeur: max > min ? 100 - ((somme - min) / (max - min)) * 100 : 0, repondus: n, attendus };
    }
    case "koos":
      return { valeur: 100 - (somme / n) * 25, repondus: n, attendus };
    case "dash":
      return { valeur: (somme / n - 1) * 25, repondus: n, attendus };
  }
}

export function bandeDe(v: number, bandes?: Bande[]) {
  if (!bandes?.length) return undefined;
  return bandes.find((b) => v <= b.max + 1e-9) ?? bandes[bandes.length - 1];
}

function texteValeur(v: number, o: { sur?: number; unite?: string; decimales?: number }) {
  const dec = o.decimales ?? (Number.isInteger(v) ? 0 : 1);
  const t = fmt(arrondi(v, dec), dec);
  if (o.sur !== undefined) return `${t} / ${fmt(o.sur)}${o.unite ? ` ${o.unite}` : ""}`;
  return o.unite ? `${t}${o.unite === "%" ? " %" : ` ${o.unite}`}` : t;
}

/** Évalue une définition : complétude, résultat principal, sous-scores, alertes. */
export function evaluer(def: Score, r: Reponses): Resultat {
  const items = def.items.filter((i) => i.type !== "texte" && visible(i, r, def));
  const obligatoires = items.filter((i) => !i.facultatif);
  const repondus = obligatoires.filter((i) => valeur(i, r) !== undefined).length;
  const attendus = obligatoires.length;
  const details: LigneResultat[] = [];
  const alertes: string[] = [];

  for (const ss of def.sousScores ?? []) {
    const a = agreger(ss.agregat, def, r);
    const assez = a.repondus >= (ss.minReponses ?? a.attendus);
    if (a.valeur === undefined || !assez) continue;
    const b = bandeDe(a.valeur, ss.bandes);
    details.push({
      label: ss.label,
      texte: texteValeur(a.valeur, ss) + (b ? ` — ${b.label}` : ""),
      niveau: b?.niveau,
    });
  }

  const mode = def.resultat.agregat.mode;
  const p = agreger(def.resultat.agregat, def, r);
  const seuil = def.resultat.minReponses ?? attendus;
  const complet =
    mode === "aucun"
      ? false
      : mode === "special"
        ? (p.complet ?? (p.valeur !== undefined && p.repondus >= p.attendus))
        : p.valeur !== undefined && attendus > 0 && repondus >= seuil;

  let principal: Resultat["principal"];
  let bande: Resultat["bande"];
  if (complet && p.valeur !== undefined) {
    principal = {
      valeur: p.valeur,
      texte: p.texte ?? texteValeur(p.valeur, { ...def.resultat, ...(p.sur !== undefined ? { sur: p.sur } : {}) }),
    };
    const b = p.bande ?? bandeDe(p.valeur, def.resultat.bandes);
    if (b) bande = { label: b.label, niveau: b.niveau };
  }
  if (p.details) details.push(...p.details);
  if (p.alertes) alertes.push(...p.alertes);
  if (mode === "aucun" && !def.sousScores?.length) {
    // profil sans total : chaque item renseigné devient une ligne de résultat
    for (const it of items) {
      const t = texteReponse(it, r);
      if (t) details.push({ label: it.label, texte: t });
    }
  }

  return {
    complet: mode === "aucun" ? details.length > 0 : complet,
    repondus,
    attendus,
    principal,
    bande,
    details,
    alertes,
  };
}

/** Libellé de résultat sur une ligne : « 85 / 100 — Dépendance légère ». */
export function ligneResultat(def: Score, res: Resultat): string | undefined {
  if (!res.principal) return undefined;
  return res.principal.texte + (res.bande ? ` — ${res.bande.label}` : "");
}

/** Nom affiché du test : « Index de Barthel » ou « Nom (SIGLE) ». */
export const nomTest = (def: Score) =>
  def.sigle && !def.nom.toLowerCase().includes(def.sigle.toLowerCase()) ? `${def.nom} (${def.sigle})` : def.nom;

/**
 * Texte à coller dans le logiciel métier : le nom du test, les réponses aux questions et le
 * résultat — rien d'autre (ni identité, ni date : l'utilisateur les ajoute dans son dossier).
 */
export function texteACopier(def: Score, r: Reponses): string {
  const res = evaluer(def, r);
  const lignes: string[] = [nomTest(def)];
  let section: string | undefined;
  for (const it of def.items) {
    if (!visible(it, r, def)) continue;
    const t = texteReponse(it, r);
    if (!t) continue;
    if (it.section && it.section !== section) {
      section = it.section;
      lignes.push(`[${section}]`);
    }
    lignes.push(`- ${it.label.replace(/\s+$/, "")} : ${t}`);
  }
  const l = ligneResultat(def, res);
  if (l) lignes.push(`${def.resultat.label ?? "Résultat"} : ${l}`);
  for (const d of res.details) lignes.push(`${d.label} : ${d.texte}`);
  if (!l && !res.details.length) lignes.push("Résultat : non calculable (réponses incomplètes)");
  return lignes.join("\n");
}
