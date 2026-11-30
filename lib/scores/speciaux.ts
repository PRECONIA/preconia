/* Calculs nommés de PRECONIA Scores : ceux qui ne se réduisent pas à une somme, une moyenne ou
   un pourcentage d'items (conversion de temps en points, équations de référence, catégories
   d'activité physique…). Chaque fonction reçoit la définition et les réponses, et renvoie la
   valeur principale, ses lignes de détail et la complétude. Formules et seuils : voir la
   référence citée dans la définition correspondante (lib/scores/defs). */

import { arrondi, fmt, valeur } from "@/lib/scores/base";
import type { LigneResultat, Niveau, Reponses, Score, ValeurAgregat } from "@/lib/scores/types";

type Special = (def: Score, r: Reponses) => ValeurAgregat;

const lecteur = (def: Score, r: Reponses) => (id: string) => {
  const it = def.items.find((i) => i.id === id);
  return it ? valeur(it, r) : undefined;
};
const def_ = (x: number | undefined): x is number => x !== undefined;
const somme = (xs: (number | undefined)[]) => xs.filter(def_).reduce((s, x) => s + x, 0);
const n1 = (v: number) => fmt(arrondi(v, 1), Number.isInteger(arrondi(v, 1)) ? 0 : 1);
const bande = (label: string, niveau: Niveau) => ({ label, niveau });

/* --- Harris Hip Score : points de mobilité à partir des amplitudes (Harris 1969) --- */
function indiceAmplitude(deg: number, paliers: [number, number][]) {
  // paliers : [borne haute du palier en degrés, coefficient], cumulés
  let reste = Math.max(0, deg);
  let bas = 0;
  let total = 0;
  for (const [haut, coef] of paliers) {
    const part = Math.min(reste, haut - bas);
    if (part <= 0) break;
    total += part * coef;
    reste -= part;
    bas = haut;
  }
  return total;
}
const harris: Special = (def, r) => {
  const v = lecteur(def, r);
  const fonction = ["douleur", "boiterie", "aide", "perimetre", "escaliers", "chaussures", "assis", "transports", "deformation"];
  const amplitudes = ["flexion", "abduction", "adduction", "re", "ri"];
  const vals = fonction.map(v);
  const amp = amplitudes.map(v);
  const repondus = [...vals, ...amp].filter(def_).length;
  const attendus = fonction.length + amplitudes.length;
  if (repondus < attendus) return { repondus, attendus };
  const [flex, abd, add, re] = amp as number[];
  const indice =
    indiceAmplitude(flex, [[45, 1], [90, 0.6], [110, 0.3]]) +
    indiceAmplitude(abd, [[15, 0.8], [20, 0.3]]) +
    indiceAmplitude(re, [[15, 0.4]]) +
    indiceAmplitude(add, [[15, 0.2]]);
  const mobilite = Math.min(5, arrondi(indice * 0.05, 1));
  const total = somme(vals) + mobilite;
  return {
    valeur: total,
    repondus,
    attendus,
    details: [
      { label: "Douleur", texte: `${fmt(v("douleur")!)} / 44` },
      { label: "Fonction", texte: `${fmt(somme(["boiterie", "aide", "perimetre", "escaliers", "chaussures", "assis", "transports"].map(v)))} / 47` },
      { label: "Absence de déformation", texte: `${fmt(v("deformation")!)} / 4` },
      { label: "Mobilité", texte: `${n1(mobilite)} / 5` },
    ],
  };
};

/* --- Constant-Murley : force convertie en points (1 point par livre, max 25), score relatif --- */
const constant: Special = (def, r) => {
  const v = lecteur(def, r);
  const ids = ["douleur", "travail", "loisirs", "sommeil", "main", "antepulsion", "abduction", "re", "ri"];
  const vals = ids.map(v);
  const force = v("force");
  const repondus = [...vals, force].filter(def_).length;
  const attendus = ids.length + 1;
  if (repondus < attendus) return { repondus, attendus };
  const ptsForce = Math.min(25, Math.round((force as number) * 2.2046));
  const total = somme(vals) + ptsForce;
  const details: LigneResultat[] = [
    { label: "Douleur", texte: `${fmt(v("douleur")!)} / 15` },
    { label: "Activités quotidiennes", texte: `${fmt(somme(["travail", "loisirs", "sommeil", "main"].map(v)))} / 20` },
    { label: "Mobilité", texte: `${fmt(somme(["antepulsion", "abduction", "re", "ri"].map(v)))} / 40` },
    { label: "Force", texte: `${fmt(ptsForce)} / 25 (${n1(force as number)} kg)` },
  ];
  const ctl = v("controlateral");
  if (ctl && ctl > 0) details.push({ label: "Score relatif (côté atteint / côté sain)", texte: `${fmt(Math.round((total / ctl) * 100))} %` });
  return { valeur: total, repondus, attendus, details };
};

/* --- SPPB : temps de marche (4 m) et de levers de chaise convertis en points (Guralnik 1994) --- */
const sppb: Special = (def, r) => {
  const v = lecteur(def, r);
  const equilibre = ["pj", "st", "tandem"].map(v);
  const marcheOk = v("marche_ok");
  const chaiseOk = v("chaise_ok");
  const tm = v("marche_t");
  const tc = v("chaise_t");
  let ptsMarche: number | undefined;
  if (marcheOk === 0) ptsMarche = 0;
  else if (marcheOk === 1 && def_(tm) && tm > 0) ptsMarche = tm > 8.7 ? 1 : tm > 6.2 ? 2 : tm >= 4.82 ? 3 : 4;
  let ptsChaise: number | undefined;
  if (chaiseOk === 0) ptsChaise = 0;
  else if (chaiseOk === 1 && def_(tc) && tc > 0) ptsChaise = tc > 60 ? 0 : tc >= 16.7 ? 1 : tc >= 13.7 ? 2 : tc >= 11.2 ? 3 : 4;
  const parties = [...equilibre, ptsMarche, ptsChaise];
  const repondus = parties.filter(def_).length;
  if (repondus < 5) return { repondus, attendus: 5 };
  return {
    valeur: somme(parties),
    repondus,
    attendus: 5,
    details: [
      { label: "Équilibre", texte: `${fmt(somme(equilibre))} / 4` },
      { label: "Vitesse de marche (4 m)", texte: `${fmt(ptsMarche!)} / 4${def_(tm) && marcheOk === 1 ? ` (${n1(tm)} s, ${fmt(arrondi(4 / tm, 2), 2)} m/s)` : ""}` },
      { label: "Levers de chaise (×5)", texte: `${fmt(ptsChaise!)} / 4${def_(tc) && chaiseOk === 1 ? ` (${n1(tc)} s)` : ""}` },
    ],
  };
};

/* --- Test de marche de 6 minutes : distance théorique d'Enright & Sherrill (1998) --- */
const tm6: Special = (def, r) => {
  const v = lecteur(def, r);
  const d = v("distance");
  if (!def_(d)) return { repondus: 0, attendus: 1 };
  const [age, sexe, taille, poids] = ["age", "sexe", "taille", "poids"].map(v);
  const details: LigneResultat[] = [];
  let b: ValeurAgregat["bande"];
  if (def_(age) && def_(sexe) && def_(taille) && def_(poids)) {
    const theo = sexe === 0 ? 7.57 * taille - 5.02 * age - 1.76 * poids - 309 : 2.11 * taille - 2.29 * poids - 5.78 * age + 667;
    const lin = theo - (sexe === 0 ? 153 : 139);
    details.push({ label: "Distance théorique (Enright & Sherrill)", texte: `${fmt(Math.round(theo))} m` });
    details.push({ label: "Pourcentage de la théorique", texte: `${fmt(Math.round((d / theo) * 100))} %` });
    details.push({ label: "Limite inférieure de la normale", texte: `${fmt(Math.round(lin))} m` });
    b = d < lin ? bande("Inférieure à la limite basse de la normale", "modere") : bande("Dans les valeurs de référence", "normal");
  }
  const [s0, s1] = [v("spo2_avant"), v("spo2_apres")];
  if (def_(s0) && def_(s1)) {
    details.push({ label: "SpO₂ début → fin", texte: `${fmt(s0)} → ${fmt(s1)} %` });
  }
  const alertes = def_(s0) && def_(s1) && s0 - s1 >= 4 ? ["Désaturation d'effort (baisse de SpO₂ ≥ 4 points)."] : [];
  return { valeur: d, repondus: 1, attendus: 1, bande: b, details, alertes };
};

/* --- Vitesse de marche : distance / temps --- */
const vitesse: Special = (def, r) => {
  const v = lecteur(def, r);
  const d = v("distance");
  const t = v("temps");
  if (!def_(d) || !def_(t) || t <= 0) return { repondus: [d, t].filter(def_).length, attendus: 2 };
  const s = d / t;
  return { valeur: arrondi(s, 2), repondus: 2, attendus: 2, details: [{ label: "Distance chronométrée", texte: `${fmt(d)} m en ${n1(t)} s` }] };
};

/* --- IPAQ version courte : MET-minutes / semaine et catégorie (protocole IPAQ 2005) --- */
const ipaq: Special = (def, r) => {
  const v = lecteur(def, r);
  const borne = (m?: number) => (def_(m) ? (m < 10 ? 0 : Math.min(m, 180)) : undefined);
  const [jv, jm, jw] = [v("vig_j"), v("mod_j"), v("mar_j")];
  const [mv, mm, mw] = [borne(v("vig_min")), borne(v("mod_min")), borne(v("mar_min"))];
  const ok = (j?: number, m?: number) => def_(j) && (j === 0 || def_(m));
  const repondus = [ok(jv, mv), ok(jm, mm), ok(jw, mw)].filter(Boolean).length;
  if (repondus < 3) return { repondus, attendus: 3 };
  const met = (j?: number, m?: number, k = 1) => (j ? (m ?? 0) * j * k : 0);
  const metV = met(jv, mv, 8);
  const metM = met(jm, mm, 4);
  const metW = met(jw, mw, 3.3);
  const total = metV + metM + metW;
  const jours = (jv ?? 0) + (jm ?? 0) + (jw ?? 0);
  let cat: ValeurAgregat["bande"];
  if (((jv ?? 0) >= 3 && total >= 1500) || (jours >= 7 && total >= 3000)) cat = bande("Niveau d'activité élevé", "normal");
  else if (
    ((jv ?? 0) >= 3 && (mv ?? 0) >= 20) ||
    ((mm ?? 0) >= 30 ? (jm ?? 0) : 0) + ((mw ?? 0) >= 30 ? (jw ?? 0) : 0) >= 5 ||
    (jours >= 5 && total >= 600)
  )
    cat = bande("Niveau d'activité modéré", "leger");
  else cat = bande("Niveau d'activité faible", "modere");
  const assis = v("assis");
  return {
    valeur: Math.round(total),
    repondus,
    attendus: 3,
    bande: cat,
    details: [
      { label: "Activités intenses", texte: `${fmt(Math.round(metV))} MET-min/sem.` },
      { label: "Activités modérées", texte: `${fmt(Math.round(metM))} MET-min/sem.` },
      { label: "Marche", texte: `${fmt(Math.round(metW))} MET-min/sem.` },
      ...(def_(assis) ? [{ label: "Temps assis", texte: `${fmt(assis)} min/jour` }] : []),
    ],
  };
};

/* --- GPAQ (OMS) : MET-minutes / semaine, recommandation ≥ 600 --- */
const gpaq: Special = (def, r) => {
  const v = lecteur(def, r);
  const doms: [string, number][] = [["tv", 8], ["tm", 4], ["tr", 4], ["lv", 8], ["lm", 4]];
  let repondus = 0;
  let total = 0;
  const details: LigneResultat[] = [];
  const noms: Record<string, string> = { tv: "Travail intense", tm: "Travail modéré", tr: "Déplacements à pied ou à vélo", lv: "Loisirs intenses", lm: "Loisirs modérés" };
  for (const [id, k] of doms) {
    const j = v(`${id}_j`);
    const m = v(`${id}_min`);
    if (!def_(j) || (j > 0 && !def_(m))) continue;
    repondus++;
    const met = j * (m ?? 0) * k;
    total += met;
    if (met) details.push({ label: noms[id], texte: `${fmt(Math.round(met))} MET-min/sem.` });
  }
  if (repondus < doms.length) return { repondus, attendus: doms.length };
  const sed = v("sed");
  if (def_(sed)) details.push({ label: "Temps sédentaire", texte: `${fmt(sed)} min/jour` });
  return {
    valeur: Math.round(total),
    repondus,
    attendus: doms.length,
    bande: total >= 600 ? bande("Recommandations OMS atteintes (≥ 600 MET-min/sem.)", "normal") : bande("En deçà des recommandations OMS (< 600 MET-min/sem.)", "modere"),
    details,
  };
};

/* --- TMT : rapport B/A et différence B − A --- */
const tmt: Special = (def, r) => {
  const v = lecteur(def, r);
  const a = v("a");
  const b = v("b");
  if (!def_(a) || !def_(b) || a <= 0) return { repondus: [a, b].filter(def_).length, attendus: 2 };
  const details: LigneResultat[] = [
    { label: "TMT A", texte: `${n1(a)} s${def_(v("err_a")) ? ` · ${fmt(v("err_a")!)} erreur(s)` : ""}` },
    { label: "TMT B", texte: `${n1(b)} s${def_(v("err_b")) ? ` · ${fmt(v("err_b")!)} erreur(s)` : ""}` },
    { label: "Différence B − A", texte: `${n1(b - a)} s` },
  ];
  return { valeur: arrondi(b / a, 2), repondus: 2, attendus: 2, details };
};

/* --- Test des cloches : omissions par zone, asymétrie --- */
const cloches: Special = (def, r) => {
  const v = lecteur(def, r);
  const [g, c, d] = [v("gauche"), v("centre"), v("droite")];
  const repondus = [g, c, d].filter(def_).length;
  if (repondus < 3) return { repondus, attendus: 3 };
  const total = (g as number) + (c as number) + (d as number);
  const details: LigneResultat[] = [{ label: "Omissions gauche / centre / droite", texte: `${g} / ${c} / ${d}` }];
  const t = v("temps");
  if (def_(t)) details.push({ label: "Temps de passation", texte: `${fmt(t)} s` });
  const neglig = (g as number) >= 6 || (d as number) >= 6;
  return {
    valeur: total,
    repondus,
    attendus: 3,
    details,
    bande: neglig
      ? bande(`En faveur d'une négligence ${(g as number) >= 6 && (d as number) < 6 ? "gauche" : (d as number) >= 6 && (g as number) < 6 ? "droite" : ""} (≥ 6 omissions sur une moitié de la feuille)`.replace("  ", " "), "modere")
      : bande("Pas d'argument pour une négligence (< 6 omissions par moitié)", "normal"),
  };
};

/* --- Tests de dextérité par main (9HPT, Box and Block, Jebsen) --- */
const mains = (sensBas: boolean, ids: { d: string[]; g: string[] }, unite: string): Special => (def, r) => {
  const v = lecteur(def, r);
  const tot = (xs: string[]) => {
    const vals = xs.map(v);
    return vals.every(def_) ? somme(vals) : undefined;
  };
  const d = tot(ids.d);
  const g = tot(ids.g);
  const cotes = [d, g].filter(def_);
  if (!cotes.length) return { repondus: 0, attendus: 1 };
  const details: LigneResultat[] = [];
  if (def_(d)) details.push({ label: "Main droite", texte: `${n1(d)} ${unite}` });
  if (def_(g)) details.push({ label: "Main gauche", texte: `${n1(g)} ${unite}` });
  if (def_(d) && def_(g) && Math.min(d, g) > 0) {
    const ecart = sensBas ? (Math.max(d, g) / Math.min(d, g) - 1) * 100 : (1 - Math.min(d, g) / Math.max(d, g)) * 100;
    details.push({ label: "Écart entre les deux mains", texte: `${fmt(Math.round(ecart))} %` });
  }
  const pire = sensBas ? Math.max(...cotes) : Math.min(...cotes);
  return { valeur: pire, repondus: 1, attendus: 1, details };
};

/* --- Tardieu : angle d'apparition de la réaction (R1) et amplitude passive (R2) par muscle --- */
const tardieu: Special = (def, r) => {
  const v = lecteur(def, r);
  const details: LigneResultat[] = [];
  const muscles = String(def.params?.muscles ?? "").split("|").filter(Boolean);
  for (const m of muscles) {
    const [id, nom] = m.split(":");
    const x = v(`${id}_x`);
    const r1 = v(`${id}_r1`);
    const r2 = v(`${id}_r2`);
    if (!def_(x) && !def_(r1) && !def_(r2)) continue;
    const morceaux = [def_(x) ? `X = ${x}` : null, def_(r1) ? `R1 = ${r1}°` : null, def_(r2) ? `R2 = ${r2}°` : null, def_(r1) && def_(r2) ? `R2 − R1 = ${r2 - r1}°` : null];
    details.push({ label: nom, texte: morceaux.filter(Boolean).join(" · ") });
  }
  return { repondus: details.length, attendus: 1, complet: details.length > 0, details };
};

/* --- Appui unipodal : côté le moins performant --- */
const unipodal: Special = (def, r) => {
  const v = lecteur(def, r);
  const d = v("droit");
  const g = v("gauche");
  const cotes = [d, g].filter(def_);
  if (!cotes.length) return { repondus: 0, attendus: 1 };
  const details: LigneResultat[] = [];
  if (def_(d)) details.push({ label: "Appui sur le pied droit", texte: `${n1(d)} s` });
  if (def_(g)) details.push({ label: "Appui sur le pied gauche", texte: `${n1(g)} s` });
  return { valeur: Math.min(...cotes), repondus: 1, attendus: 1, details };
};

export const SPECIAUX: Record<string, Special> = {
  harris,
  constant,
  sppb,
  tm6,
  vitesse,
  ipaq,
  gpaq,
  tmt,
  cloches,
  "9hpt": mains(true, { d: ["droite"], g: ["gauche"] }, "s"),
  bbt: mains(false, { d: ["droite"], g: ["gauche"] }, "cubes"),
  jebsen: mains(
    true,
    { d: ["d1", "d2", "d3", "d4", "d5", "d6", "d7"], g: ["g1", "g2", "g3", "g4", "g5", "g6", "g7"] },
    "s",
  ),
  tardieu,
  unipodal,
};
