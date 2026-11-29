/* Lecture serveur de la CCAM (public/ccam.json) et de la CIM-10 (public/cim10.json) pour les
   pages statiques par code et par chapitre, et pour le sitemap — mêmes bases que les moteurs
   de recherche client. Ne pas importer côté client (node:fs). */

import { readFileSync } from "node:fs";
import { join } from "node:path";

/* ------------------------------------------------------------------ CCAM */

export interface ActeCcam {
  code: string;
  label: string;
  t1: number | null; // tarif secteur 1
  t2: number | null; // tarif hors secteur 1
  ap: boolean; // accord préalable
  regr: string; // code de regroupement
  chap: number; // index du chapitre
  npc: boolean; // non pris en charge
}

interface CcamFile {
  version: string;
  chapters: string[];
  acts: [string, string, number | null, number | null, 0 | 1, string, number, 0 | 1][];
}

let ccam: { version: string; chapitres: string[]; actes: ActeCcam[]; parCode: Map<string, ActeCcam> } | null = null;

export function getCcam() {
  if (!ccam) {
    const f = JSON.parse(readFileSync(join(process.cwd(), "public", "ccam.json"), "utf-8")) as CcamFile;
    const actes = f.acts.map((a) => ({
      code: a[0],
      label: a[1],
      t1: a[2],
      t2: a[3],
      ap: a[4] === 1,
      regr: a[5],
      chap: a[6],
      npc: a[7] === 1,
    }));
    // chapitres réellement utilisés par des actes (le fichier en liste d'autres, techniques)
    const nb = Math.max(...actes.map((a) => a.chap)) + 1;
    ccam = {
      version: f.version,
      chapitres: f.chapters.slice(0, nb),
      actes,
      parCode: new Map(actes.map((a) => [a.code, a])),
    };
  }
  return ccam;
}

/** Libellés des regroupements CCAM les plus courants (les autres sont affichés tels quels). */
export const REGROUPEMENTS: Record<string, string> = {
  ADC: "Actes de chirurgie",
  ATM: "Actes techniques médicaux (hors imagerie)",
  ADI: "Actes d'imagerie (hors échographie)",
  ADE: "Actes d'échographie",
  ACO: "Actes d'obstétrique",
  ADA: "Actes d'anesthésie",
};

export const slugCcam = (code: string) => code.toLowerCase();

/* ------------------------------------------------------------------ CIM-10 */

export interface CodeCim {
  code: string;
  label: string;
  niveau: 3 | 4 | 5; // catégorie, sous-catégorie, extension PMSI
  chap: number;
  /** Convention dague-astérisque : « † » étiologie, « * » manifestation (sinon absent). */
  marque?: "†" | "*";
}

interface CimFile {
  version: string;
  chapters: string[];
  acts: [string, string, 3 | 4 | 5, number, ("†" | "*" | "")?][];
}

let cim: {
  version: string;
  chapitres: string[];
  codes: CodeCim[];
  parCode: Map<string, CodeCim>;
  enfants: Map<string, CodeCim[]>;
} | null = null;

/** Parent hiérarchique : M17.1 → M17 ; A63.00 → A63.0 (ou A63 si le niveau 4 n'existe pas). */
export function parentCim(code: string, parCode: Map<string, CodeCim>): string | null {
  if (!code.includes(".")) return null;
  const [cat, sub] = code.split(".");
  if (sub.length === 2 && parCode.has(`${cat}.${sub[0]}`)) return `${cat}.${sub[0]}`;
  return cat;
}

export function getCim10() {
  if (!cim) {
    const f = JSON.parse(readFileSync(join(process.cwd(), "public", "cim10.json"), "utf-8")) as CimFile;
    const codes: CodeCim[] = f.acts.map((a) => ({ code: a[0], label: a[1], niveau: a[2], chap: a[3], ...(a[4] ? { marque: a[4] } : {}) }));
    const parCode = new Map(codes.map((c) => [c.code, c]));
    const enfants = new Map<string, CodeCim[]>();
    for (const c of codes) {
      const p = parentCim(c.code, parCode);
      if (p) enfants.set(p, [...(enfants.get(p) ?? []), c]);
    }
    cim = { version: f.version, chapitres: f.chapters, codes, parCode, enfants };
  }
  return cim;
}

export const slugCim = (code: string) => code.toLowerCase().replace(".", "-");
export const codeDepuisSlugCim = (slug: string) => slug.toUpperCase().replace("-", ".");

/* ------------------------------------------------------------------ dates des bases (sitemap) */

/** Dernière mise à jour des bases, pour le lastmod du sitemap (pas la date du déploiement). */
export const MAJ_BASES = {
  ccam: "2026-10-12",
  cim10: "2026-11-29", // relecture complète sur le PDF ATIH (codes † et *, libellés)
};
