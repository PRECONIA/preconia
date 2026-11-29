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

/* --- MoCA : +1 point si scolarité ≤ 12 ans (Nasreddine 2005), contrôle des sous-totaux --- */
const moca: Special = (def, r) => {
  const v = lecteur(def, r);
  const brut = v("total");
  const scol = v("scolarite");
  if (!def_(brut) || !def_(scol)) return { repondus: [brut, scol].filter(def_).length, attendus: 2 };
  const total = Math.min(30, brut + (scol === 1 && brut < 30 ? 1 : 0));
  const sous = ["visuo", "denom", "attention", "langage", "abstraction", "rappel", "orientation"].map(v);
  const alertes: string[] = [];
  if (sous.every(def_) && somme(sous) !== brut) alertes.push(`La somme des sous-scores (${somme(sous)}) diffère du score brut saisi (${brut}).`);
  return {
    valeur: total,
    repondus: 2,
    attendus: 2,
    details: scol === 1 && brut < 30 ? [{ label: "Score brut", texte: `${fmt(brut)} / 30 (+ 1 point de scolarité)` }] : [],
    alertes,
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

/* --- MCRO / COPM : moyennes de rendement et de satisfaction, évolution entre deux temps --- */
const copm: Special = (def, r) => {
  const v = lecteur(def, r);
  const t1: [number, number][] = [];
  const t2: [number, number][] = [];
  for (let k = 1; k <= 5; k++) {
    const p = v(`p${k}`);
    const s = v(`s${k}`);
    if (def_(p) && def_(s)) {
      t1.push([p, s]);
      const p2 = v(`p${k}b`);
      const s2 = v(`s${k}b`);
      if (def_(p2) && def_(s2)) t2.push([p2, s2]);
    }
  }
  if (!t1.length) return { repondus: 0, attendus: 1 };
  const moy = (xs: [number, number][], i: 0 | 1) => xs.reduce((s, x) => s + x[i], 0) / xs.length;
  const details: LigneResultat[] = [
    { label: "Satisfaction moyenne (T1)", texte: `${fmt(arrondi(moy(t1, 1), 1), 1)} / 10` },
    { label: "Problèmes cotés", texte: String(t1.length) },
  ];
  if (t2.length === t1.length) {
    const dp = moy(t2, 0) - moy(t1, 0);
    const ds = moy(t2, 1) - moy(t1, 1);
    details.push({ label: "Rendement moyen (T2)", texte: `${fmt(arrondi(moy(t2, 0), 1), 1)} / 10 (${dp >= 0 ? "+" : ""}${fmt(arrondi(dp, 1), 1)})`, niveau: dp >= 2 ? "normal" : "info" });
    details.push({ label: "Satisfaction moyenne (T2)", texte: `${fmt(arrondi(moy(t2, 1), 1), 1)} / 10 (${ds >= 0 ? "+" : ""}${fmt(arrondi(ds, 1), 1)})`, niveau: ds >= 2 ? "normal" : "info" });
  }
  return { valeur: arrondi(moy(t1, 0), 1), repondus: 1, attendus: 1, details };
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

/* --- EQ-5D-5L : profil de santé, somme des niveaux, EQ-VAS --- */
const eq5d: Special = (def, r) => {
  const v = lecteur(def, r);
  const dims = ["mob", "auto", "act", "dou", "anx"].map(v);
  const repondus = dims.filter(def_).length;
  if (repondus < 5) return { repondus, attendus: 5 };
  const profil = dims.join("");
  const details: LigneResultat[] = [{ label: "Somme des niveaux (5 à 25)", texte: String(somme(dims)) }];
  const vas = v("vas");
  if (def_(vas)) details.push({ label: "EQ-VAS (santé perçue)", texte: `${fmt(vas)} / 100` });
  return { valeur: somme(dims), texte: `Profil ${profil}`, repondus, attendus: 5, details };
};

/* --- ASES : (10 − EVA) × 5 + somme des activités × 5/3 --- */
const ases: Special = (def, r) => {
  const v = lecteur(def, r);
  const eva = v("eva");
  const adl = Array.from({ length: 10 }, (_, i) => v(`a${i + 1}`));
  const repondus = [eva, ...adl].filter(def_).length;
  if (repondus < 11) return { repondus, attendus: 11 };
  const pd = (10 - (eva as number)) * 5;
  const pf = (somme(adl) * 5) / 3;
  return {
    valeur: arrondi(pd + pf, 1),
    repondus,
    attendus: 11,
    details: [
      { label: "Douleur", texte: `${n1(pd)} / 50` },
      { label: "Fonction", texte: `${n1(pf)} / 50` },
    ],
  };
};

/* --- PRWE / PRTEE : douleur (somme /50) + fonction (somme / 2, /50) --- */
const prwe: Special = (def, r) => {
  const v = lecteur(def, r);
  const dou = Array.from({ length: 5 }, (_, i) => v(`d${i + 1}`));
  const fon = Array.from({ length: 10 }, (_, i) => v(`f${i + 1}`));
  const repondus = [...dou, ...fon].filter(def_).length;
  if (repondus < 15) return { repondus, attendus: 15 };
  const sd = somme(dou);
  const sf = somme(fon) / 2;
  return {
    valeur: arrondi(sd + sf, 1),
    repondus,
    attendus: 15,
    details: [
      { label: "Douleur", texte: `${fmt(sd)} / 50` },
      { label: "Fonction", texte: `${n1(sf)} / 50` },
    ],
  };
};

/* --- Hammersmith : total rapporté au maximum de la version utilisée --- */
const hammersmith: Special = (def, r) => {
  const v = lecteur(def, r);
  const ver = v("version");
  const t = v("total");
  if (!def_(ver) || !def_(t)) return { repondus: [ver, t].filter(def_).length, attendus: 2 };
  const sur = ver === 0 ? 40 : 66;
  return { valeur: Math.min(t, sur), sur, repondus: 2, attendus: 2, details: [{ label: "Pourcentage du maximum", texte: `${fmt(Math.round((Math.min(t, sur) / sur) * 100))} %` }] };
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

/* --- Foot Function Index : moyenne des trois sous-échelles (pourcentages) --- */
const ffi: Special = (def, r) => {
  const v = lecteur(def, r);
  const groupes: [string, number, number][] = [["d", 9, 5], ["i", 9, 5], ["l", 5, 3]];
  const pcts: number[] = [];
  for (const [p, n, min] of groupes) {
    const vals = Array.from({ length: n }, (_, k) => v(`${p}${k + 1}`)).filter(def_);
    if (vals.length >= min) pcts.push((somme(vals) / (10 * vals.length)) * 100);
  }
  if (pcts.length < 3) return { repondus: pcts.length, attendus: 3 };
  return { valeur: arrondi(pcts.reduce((a, b) => a + b, 0) / 3, 1), repondus: 3, attendus: 3 };
};

export const SPECIAUX: Record<string, Special> = {
  ffi,
  harris,
  constant,
  sppb,
  tm6,
  vitesse,
  ipaq,
  gpaq,
  moca,
  tmt,
  copm,
  cloches,
  "9hpt": mains(true, { d: ["droite"], g: ["gauche"] }, "s"),
  bbt: mains(false, { d: ["droite"], g: ["gauche"] }, "cubes"),
  jebsen: mains(
    true,
    { d: ["d1", "d2", "d3", "d4", "d5", "d6", "d7"], g: ["g1", "g2", "g3", "g4", "g5", "g6", "g7"] },
    "s",
  ),
  tardieu,
  eq5d,
  ases,
  prwe,
  hammersmith,
  unipodal,
};
