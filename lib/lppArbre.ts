/* Arborescence de la LPP construite à partir de public/lpp.json (scripts/extraire-lpp.py) —
   module pur, partagé par les pages serveur (lib/lppData.ts) et le moteur de recherche client
   (lien de chaque résultat vers sa page). Règles de publication des pages :
   - une page par code pour les codes principaux du Titre IV (VPH), où PRECONIA apporte les
     données de préconisation ; les codes fabricant renvoient à la page de leur code générique ;
   - une page par famille (chapitre, section, sous-section : niveaux 2 à 4) qui regroupe au moins
     3 codes en vigueur, hors rubriques « codes radiés / arrivés à échéance » et hors sous-famille
     unique qui reprendrait exactement sa famille parente (contenu dupliqué) ;
   - tout autre code est présenté (ancre #c<code>) sur la page de sa famille publiée la plus
     proche, à défaut sur la page de son titre. */

import { TITRES_LPP } from "@/lib/lppFamilles";

export interface LppFile {
  version: string;
  date: string;
  enVigueurAu: string;
  titres: string[];
  familles: [string, string][]; // [position ARBO, intitulé officiel]
  cols: string[];
  acts: [string, string, number, number | null, number, string][];
}

export interface CodeLpp {
  code: string;
  label: string;
  /** position de la famille (ARBO) la plus fine connue, ex. « 4.5.2 » */
  fam: string;
  titre: number; // 1 à 5
  tarif: number | null; // null = prix sur devis
  ap: boolean; // entente (accord) préalable
  devis: boolean;
  /** code générique dont ce code est la déclinaison par fabricant ("" sinon) */
  gen: string;
  /** page qui présente le code : « code:4592457 », « famille:2.1.1 » ou « titre:5 » */
  hote: string;
}

export interface FamilleLpp {
  path: string;
  depth: number;
  officiel: string;
  titre: string;
  slug: string;
  parent: string | null;
  enfants: string[];
  total: number; // codes en vigueur dans la famille et ses descendantes
  principaux: number; // dont codes non fabricant
  page: boolean;
  /** codes présentés sur la page de la famille (hors sous-familles publiées) */
  surPage: number;
}

export interface ArbreLpp {
  version: string;
  date: string;
  enVigueurAu: string;
  titres: string[];
  codes: CodeLpp[];
  parCode: Map<string, CodeLpp>;
  familles: Map<string, FamilleLpp>;
  parSlug: Map<string, FamilleLpp>;
  /** déclinaisons par fabricant d'un code générique */
  fabricants: Map<string, CodeLpp[]>;
}

const SANS_PAGE = /CODES RADI|ARRIV[EÉ]S? A [EÉ]CH[EÉ]ANCE|NON EMPLOY/i;

export function slugifier(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function slugFamille(path: string, titre: string): string {
  const mots = slugifier(titre).split("-").filter(Boolean);
  let s = "";
  for (const m of mots) {
    if ((s + "-" + m).length > 56) break;
    s = s ? `${s}-${m}` : m;
  }
  return `${path.replace(/\./g, "-")}-${s}`;
}

/** Intitulé lisible d'une famille (table éditoriale, à défaut intitulé officiel adouci). */
export function titreFamille(path: string, officiel: string): string {
  if (TITRES_LPP[path]) return TITRES_LPP[path];
  const t = officiel.toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function construireArbre(f: LppFile): ArbreLpp {
  const codes: CodeLpp[] = f.acts.map((a) => {
    const fam = f.familles[a[2]][0];
    return {
      code: a[0],
      label: a[1],
      fam,
      titre: Number(fam.split(".")[0]),
      tarif: a[3],
      ap: (a[4] & 1) === 1,
      devis: (a[4] & 2) === 2,
      gen: a[5],
      hote: "",
    };
  });
  const parCode = new Map(codes.map((c) => [c.code, c]));

  const familles = new Map<string, FamilleLpp>();
  for (const [path, officiel] of f.familles) {
    const parts = path.split(".");
    const titre = titreFamille(path, officiel);
    familles.set(path, {
      path,
      depth: parts.length,
      officiel,
      titre,
      slug: slugFamille(path, titre),
      parent: parts.length > 1 ? parts.slice(0, -1).join(".") : null,
      enfants: [],
      total: 0,
      principaux: 0,
      page: false,
      surPage: 0,
    });
  }
  for (const fam of familles.values()) if (fam.parent) familles.get(fam.parent)?.enfants.push(fam.path);
  for (const c of codes) {
    for (let p: string | null = c.fam; p; p = familles.get(p)?.parent ?? null) {
      const fam = familles.get(p);
      if (!fam) break;
      fam.total++;
      if (!c.gen) fam.principaux++;
    }
  }
  for (const fam of familles.values()) {
    fam.enfants = fam.enfants.filter((e) => (familles.get(e)?.total ?? 0) > 0);
    fam.page = fam.depth >= 2 && fam.depth <= 4 && fam.total >= 3 && !SANS_PAGE.test(fam.officiel);
  }
  // sous-famille unique couvrant toute sa famille parente : pas de page (doublon)
  for (const fam of familles.values()) {
    const parent = fam.parent ? familles.get(fam.parent) : undefined;
    if (fam.page && parent?.page && parent.enfants.length === 1 && parent.total === fam.total) fam.page = false;
  }

  const fabricants = new Map<string, CodeLpp[]>();
  for (const c of codes) if (c.gen) fabricants.set(c.gen, [...(fabricants.get(c.gen) ?? []), c]);

  const provisoire = { familles } as ArbreLpp;
  for (const c of codes) {
    const gen = c.gen ? parCode.get(c.gen) : undefined;
    if (aSaPage(c)) c.hote = `code:${c.code}`;
    else if (gen && aSaPage(gen)) c.hote = `code:${gen.code}`;
    else {
      const fam = famillePubliee(provisoire, c.fam);
      c.hote = fam ? `famille:${fam.path}` : `titre:${c.titre}`;
      if (fam) fam.surPage++;
    }
  }

  return {
    version: f.version,
    date: f.date,
    enVigueurAu: f.enVigueurAu,
    titres: f.titres,
    codes,
    parCode,
    familles,
    parSlug: new Map([...familles.values()].filter((x) => x.page).map((x) => [x.slug, x])),
    fabricants,
  };
}

/** Famille publiée (avec page) la plus proche d'une position, ou null (→ page du titre). */
export function famillePubliee(arbre: ArbreLpp, path: string): FamilleLpp | null {
  for (let p: string | null = path; p; p = arbre.familles.get(p)?.parent ?? null) {
    const fam = arbre.familles.get(p);
    if (fam?.page) return fam;
  }
  return null;
}

/** Le code a-t-il sa propre page ? (codes principaux du Titre IV) */
export const aSaPage = (c: CodeLpp) => c.titre === 4 && !c.gen;

export const hrefFamille = (fam: FamilleLpp) => `/aide-codage/lpp/famille/${fam.slug}`;
export const hrefTitre = (n: number) => `/aide-codage/lpp/titre/${n}`;

/** Au-delà de ce nombre de codes sur une page de famille, les codes fabricant ne sont pas
 *  détaillés sous leur générique (page trop lourde : optique, pansements…) — le moteur de
 *  recherche les retrouve. */
export const SEUIL_FABRICANTS = 1200;

/** Les codes fabricant sont-ils détaillés sur la page qui présente ce code ? */
export function fabricantsDetailles(arbre: ArbreLpp, hote: string): boolean {
  if (!hote.startsWith("famille:")) return true;
  return (arbre.familles.get(hote.slice(8))?.surPage ?? 0) <= SEUIL_FABRICANTS;
}

/** Adresse où un code est présenté : sa page, celle de son générique, sa famille ou son titre. */
export function hrefCode(arbre: ArbreLpp, c: CodeLpp): string {
  const [type, cle] = [c.hote.slice(0, c.hote.indexOf(":")), c.hote.slice(c.hote.indexOf(":") + 1)];
  if (type === "code") return cle === c.code ? `/aide-codage/lpp/${c.code}` : `/aide-codage/lpp/${cle}#c${c.code}`;
  const ancre = c.gen && arbre.parCode.get(c.gen)?.hote === c.hote && !fabricantsDetailles(arbre, c.hote) ? c.gen : c.code;
  if (type === "famille") {
    const fam = arbre.familles.get(cle);
    if (fam) return `${hrefFamille(fam)}#c${ancre}`;
  }
  return `${hrefTitre(c.titre)}#c${ancre}`;
}

export const CHIFFRES_ROMAINS = ["", "I", "II", "III", "IV", "V"];

export const eur = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

/** Tarif affiché : montant, « sur devis » ou « 0,00 € » (code sans tarif propre). */
export const tarifTexte = (c: Pick<CodeLpp, "tarif" | "devis">) => (c.devis || c.tarif == null ? "Sur devis" : eur(c.tarif));

/** Marque d'un code fabricant : dernier segment de la désignation (« …,INVACARE » → INVACARE). */
export function marqueFabricant(c: CodeLpp, gen?: CodeLpp): string {
  if (gen && c.label.startsWith(gen.label)) {
    const reste = c.label.slice(gen.label.length).replace(/^[\s,.;-]+/, "").trim();
    if (reste) return reste;
  }
  const i = c.label.lastIndexOf(",");
  return i >= 0 ? c.label.slice(i + 1).trim() || c.label : c.label;
}
