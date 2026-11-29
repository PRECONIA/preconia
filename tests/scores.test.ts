import { describe, expect, it } from "vitest";
import { getCatalogue, getScore, SCORES, slugsListe } from "@/lib/scores/catalogue";
import { evaluer, texteACopier } from "@/lib/scores/moteur";
import { SPECIAUX } from "@/lib/scores/speciaux";
import type { Agregat, Reponses, Score } from "@/lib/scores/types";

/** Réponse « valeur v » pour un item à choix (index de la première option de cette valeur). */
function rep(def: Score, valeurs: Record<string, number | string>): Reponses {
  const r: Reponses = {};
  for (const [id, v] of Object.entries(valeurs)) {
    const it = def.items.find((i) => i.id === id);
    if (!it) throw new Error(`item inconnu ${def.slug}/${id}`);
    if (it.type === "choix") {
      const k = it.options!.findIndex((o) => o.v === v);
      if (k < 0) throw new Error(`valeur ${v} absente pour ${def.slug}/${id}`);
      r[id] = k;
    } else r[id] = v;
  }
  return r;
}
const tous = (def: Score, v: number, filtre: (id: string) => boolean = () => true) =>
  rep(def, Object.fromEntries(def.items.filter((i) => i.type === "choix" && !i.si && filtre(i.id) && i.options!.some((o) => o.v === v)).map((i) => [i.id, v])));
const S = (slug: string) => {
  const d = getScore(slug);
  if (!d) throw new Error(slug);
  return d;
};

describe("catalogue PRECONIA Scores", () => {
  it("chaque définition figure dans la liste, sans doublon", () => {
    const liste = slugsListe();
    expect(new Set(liste).size).toBe(liste.length);
    for (const s of SCORES) expect(liste, s.slug).toContain(s.slug);
    expect(new Set(SCORES.map((s) => s.slug)).size).toBe(SCORES.length);
  });

  it("plus de 100 instruments disponibles", () => {
    expect(getCatalogue().filter((e) => e.statut !== "preparation").length).toBeGreaterThan(100);
  });

  it("définitions cohérentes (ids, conditions, agrégats, bandes, références)", () => {
    for (const d of SCORES) {
      const idsItems = d.items.map((i) => i.id);
      expect(new Set(idsItems).size, `${d.slug} : ids en double`).toBe(idsItems.length);
      expect(d.references.length, d.slug).toBeGreaterThan(0);
      for (const r of d.references) if (r.pmid) expect(r.pmid, d.slug).toMatch(/^\d+$/);
      for (const it of d.items) {
        if (it.type === "choix") expect(it.options?.length, `${d.slug}/${it.id}`).toBeGreaterThan(1);
        if (it.si) expect(idsItems, `${d.slug}/${it.id} condition`).toContain(it.si.item);
      }
      const verifier = (a: Agregat, ou: string) => {
        if ("items" in a && a.items) for (const id of a.items) expect(idsItems, `${d.slug} ${ou} → ${id}`).toContain(id);
        if (a.mode === "valeur") expect(idsItems, `${d.slug} ${ou}`).toContain(a.item);
        if (a.mode === "special") expect(SPECIAUX[a.fn], `${d.slug} : calcul ${a.fn}`).toBeTypeOf("function");
      };
      verifier(d.resultat.agregat, "résultat");
      for (const s of d.sousScores ?? []) verifier(s.agregat, s.id);
      for (const b of [d.resultat.bandes, ...(d.sousScores ?? []).map((s) => s.bandes)]) {
        if (!b) continue;
        for (let k = 1; k < b.length; k++) expect(b[k].max, `${d.slug} : bandes non triées`).toBeGreaterThan(b[k - 1].max);
      }
    }
  });

  it("formulaire vide : aucun résultat ni plantage", () => {
    for (const d of SCORES) {
      const r = evaluer(d, {});
      expect(r.complet, d.slug).toBe(false);
      expect(r.principal, d.slug).toBeUndefined();
      expect(texteACopier(d, {})).toContain(d.nom.slice(0, 10));
    }
  });
});

describe("calculs", () => {
  it("Barthel : maximum 100, indépendance", () => {
    const d = S("index-de-barthel");
    const r = evaluer(d, rep(d, { alim: 10, bain: 5, toil: 5, hab: 10, int: 10, ves: 10, wc: 10, transf: 15, depl: 15, esc: 10 }));
    expect(r.principal?.valeur).toBe(100);
    expect(r.bande?.label).toBe("Indépendance");
  });

  it("Barthel modifié : l'item fauteuil roulant ne compte que si la marche est impossible", () => {
    const d = S("barthel-modifie-shah");
    const base = { hyg: 5, bain: 5, alim: 10, wc: 10, esc: 0, hab: 10, int: 10, ves: 10, transf: 15 };
    const sansFr = evaluer(d, rep(d, { ...base, marche: 0 }));
    expect(sansFr.complet).toBe(false); // fauteuil attendu
    const avecFr = evaluer(d, rep(d, { ...base, marche: 0, fr: 5 }));
    expect(avecFr.principal?.valeur).toBe(80);
    const marche = evaluer(d, rep(d, { ...base, marche: 15 }));
    expect(marche.principal?.valeur).toBe(90);
  });

  it("KOOS : aucun problème = 100 dans chaque sous-échelle ; deux items manquants tolérés", () => {
    const d = S("koos-score-genou");
    const r = evaluer(d, tous(d, 0));
    expect(r.details.map((x) => x.texte)).toEqual(["100 / 100", "100 / 100", "100 / 100", "100 / 100", "100 / 100"]);
    const r2 = evaluer(d, tous(d, 4, (id) => id.startsWith("p") && id !== "p8" && id !== "p9"));
    expect(r2.details.find((x) => x.label === "Douleur")?.texte).toBe("0 / 100");
  });

  it("DASH : (moyenne − 1) × 25, 27 réponses minimum", () => {
    const d = S("dash-membre-superieur");
    const max = evaluer(d, tous(d, 5, (id) => id.startsWith("q")));
    expect(max.principal?.valeur).toBe(100);
    const partiel = (n: number) => evaluer(d, rep(d, Object.fromEntries(Array.from({ length: n }, (_, i) => [`q${i + 1}`, 3]))));
    expect(partiel(27).principal?.valeur).toBe(50);
    expect(partiel(26).principal).toBeUndefined();
  });

  it("TSK : items 4, 8, 12 et 16 inversés", () => {
    const d = S("tsk-echelle-kinesiophobie-tampa");
    const r: Reponses = {};
    for (let n = 1; n <= 17; n++) r[`t${n}`] = 0; // première case cochée partout (« pas du tout d'accord »)
    expect(evaluer(d, r).principal?.valeur).toBe(13 * 1 + 4 * 4);
  });

  it("Lequesne genou : le choix de l'articulation n'ajoute pas de point", () => {
    const d = S("indice-algofonctionnel-lequesne");
    const r = evaluer(d, rep(d, { version: 1, nuit: 1, derouil: 1, debout: 1, marche: 1, relever: 1, perimetre: 2, aide: 1, g1: 1, g2: 0.5, g3: 2, g4: 0 }));
    expect(r.principal?.valeur).toBe(11.5);
    expect(r.complet).toBe(true);
  });

  it("Harris : 100 points avec des amplitudes complètes", () => {
    const d = S("harris-hip-score");
    const r = evaluer(
      d,
      rep(d, { douleur: 44, boiterie: 11, aide: 11, perimetre: 11, escaliers: 4, chaussures: 4, assis: 5, transports: 1, deformation: 4, flexion: 120, abduction: 30, adduction: 20, re: 20, ri: 20 }),
    );
    expect(r.principal?.valeur).toBe(100);
  });

  it("Constant : force convertie (1 point par livre, max 25) et score relatif", () => {
    const d = S("score-de-constant-murley");
    const r = evaluer(d, rep(d, { douleur: 15, travail: 4, loisirs: 4, sommeil: 2, main: 10, antepulsion: 10, abduction: 10, re: 10, ri: 10, force: 5, controlateral: 100 }));
    expect(r.principal?.valeur).toBe(75 + 11);
    expect(r.details.find((x) => x.label.startsWith("Score relatif"))?.texte).toBe("86 %");
  });

  it("SPPB : barème des temps de Guralnik", () => {
    const d = S("sppb-short-physical-performance-battery");
    const pts = (marche: number, chaise: number) =>
      evaluer(d, rep(d, { pj: 1, st: 1, tandem: 2, marche_ok: 1, marche_t: marche, chaise_ok: 1, chaise_t: chaise })).principal?.valeur;
    expect(pts(4.81, 11.19)).toBe(12);
    expect(pts(4.82, 11.2)).toBe(10);
    expect(pts(8.7, 16.69)).toBe(8);
    expect(pts(8.71, 16.7)).toBe(6);
    expect(evaluer(d, rep(d, { pj: 0, st: 0, tandem: 0, marche_ok: 0, chaise_ok: 0 })).principal?.valeur).toBe(0);
  });

  it("Test de marche de 6 minutes : équation d'Enright et Sherrill", () => {
    const d = S("test-de-marche-de-6-minutes");
    const r = evaluer(d, rep(d, { distance: 500, age: 60, sexe: 0, taille: 175, poids: 75 }));
    expect(r.details.find((x) => x.label.startsWith("Distance théorique"))?.texte).toBe("583 m");
    expect(r.bande?.niveau).toBe("normal"); // LIN = 583 − 153 = 430 m
  });

  it("IPAQ : MET-minutes et catégorie", () => {
    const d = S("ipaq-activite-physique");
    const r = evaluer(d, rep(d, { vig_j: 3, vig_min: 60, mod_j: 0, mar_j: 7, mar_min: 30 }));
    expect(r.principal?.valeur).toBe(Math.round(3 * 60 * 8 + 7 * 30 * 3.3));
    expect(r.bande?.label).toBe("Niveau d'activité élevé");
    const faible = evaluer(d, rep(d, { vig_j: 0, mod_j: 0, mar_j: 2, mar_min: 15 }));
    expect(faible.bande?.label).toBe("Niveau d'activité faible");
  });

  it("MoCA : +1 point de scolarité, plafonné à 30", () => {
    const d = S("moca-montreal-cognitive-assessment");
    expect(evaluer(d, rep(d, { total: 25, scolarite: 1 })).principal?.valeur).toBe(26);
    expect(evaluer(d, rep(d, { total: 30, scolarite: 1 })).principal?.valeur).toBe(30);
    expect(evaluer(d, rep(d, { total: 25, scolarite: 0 })).bande?.niveau).toBe("modere");
  });

  it("Test des cloches : négligence si 6 omissions ou plus sur une moitié", () => {
    const d = S("test-des-cloches");
    expect(evaluer(d, rep(d, { gauche: 7, centre: 1, droite: 0 })).bande?.label).toContain("gauche");
    expect(evaluer(d, rep(d, { gauche: 3, centre: 1, droite: 2 })).bande?.niveau).toBe("normal");
  });

  it("valeur numérique hors bornes ignorée", () => {
    const d = S("timed-up-and-go");
    expect(evaluer(d, { t: "0" }).principal).toBeUndefined();
    expect(evaluer(d, { t: "12,4" }).principal?.valeur).toBe(12.4);
  });
});

describe("texte à copier", () => {
  it("contient le nom du test, les réponses et le résultat, rien d'autre", () => {
    const d = S("index-de-barthel");
    const t = texteACopier(d, rep(d, { alim: 10, bain: 5, toil: 5, hab: 10, int: 10, ves: 5, wc: 10, transf: 10, depl: 15, esc: 5 }));
    const l = t.split("\n");
    expect(l[0]).toBe("Index de Barthel (IB)");
    expect(l).toContain("- Contrôle vésical : Accidents occasionnels (5)");
    expect(l[l.length - 1]).toBe("Résultat : 85 / 100 — Dépendance modérée");
    expect(l).toHaveLength(12);
  });

  it("libellés déjà cotés reproduits tels quels", () => {
    const d = S("glasgow-coma-scale");
    const t = texteACopier(d, rep(d, { y: 3, v: 4, m: 6 }));
    expect(t).toContain("- Ouverture des yeux (Y) : 3 — Au bruit, à la demande");
    expect(t).toContain("Résultat : 13 / 15 — Atteinte légère (13–15)");
  });
});
