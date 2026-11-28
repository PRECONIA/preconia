/* PRECONIA Aide au codage CSAR — modèle de données partagé (client + serveur, sans node:fs).
   Base : public/csar.json, extraite du guide de codage ATIH par scripts/extraire-csar.py. */

export type Objectif = "E" | "S" | "M" | "P";

export interface CsarFile {
  version: string;
  source: string;
  chapitres: Record<string, string>;
  objectifs: Record<Objectif, string>;
  modulateurs: [string, string, string][]; // code, type (Temps | Lieu | Technicité), libellé
  niveaux: [string, string][];
  extensions: [string, string][];
  intervenants: [string, string][];
  cols: string[];
  acts: [string, string, string, string, string[], string, 0 | 1, string[]][];
  csarr: [string, string, string][]; // code CSARR (ou ZZZ), libellé CSARR, code CSAR (ou ZZZ)
}

export interface CsarrRef {
  code: string;
  label: string;
}

export interface CsarAct {
  code: string;
  label: string;
  definition: string;
  cif: string;
  exclusions: string[];
  description: string;
  collective: boolean;
  /** codes de modulateurs autorisés (T0…T4, L1…L3, QM…QC, « Niv » = niveau/module de technicité) */
  modulateurs: string[];
  chapitre: string; // « 01 » … « 11 »
  chapitreLabel: string;
  objectif: Objectif;
  objectifLabel: string;
  csarr: CsarrRef[]; // anciens codes CSARR transcodés vers cet acte (annexe 4)
  slug: string;
}

export interface CsarBase {
  version: string;
  source: string;
  acts: CsarAct[];
  byCode: Map<string, CsarAct>;
  chapitres: [string, string][];
  objectifs: Record<Objectif, string>;
  modulateurs: { code: string; type: string; label: string }[];
  niveaux: [string, string][];
  extensions: [string, string][];
  intervenants: [string, string][];
  /** tous les codes CSARR de l'annexe 4, y compris ceux sans équivalent (csar = null) */
  csarr: { code: string; label: string; csar: string | null }[];
  /** actes CSAR créés, sans antécédent CSARR */
  nouveaux: string[];
}

/* mots vides retirés du slug : l'URL garde les mots-clés (« fauteuil roulant électrique ») */
const MOTS_VIDES = new Set("a au aux d de des du en et l la le les ou par pour sur un une avec dont".split(" "));

/** Slug d'URL d'un acte : code + mots signifiants du libellé, minuscules sans accents, plafonné à 12 segments. */
export function csarSlug(code: string, label: string): string {
  return (code + " " + label)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .filter((w, i) => i === 0 || !MOTS_VIDES.has(w))
    .slice(0, 12)
    .join("-");
}

export function buildCsarBase(f: CsarFile): CsarBase {
  const parCible = new Map<string, CsarrRef[]>();
  for (const [code, label, cible] of f.csarr) {
    if (code === "ZZZ" || cible === "ZZZ") continue;
    const l = parCible.get(cible) ?? [];
    l.push({ code, label });
    parCible.set(cible, l);
  }
  const acts: CsarAct[] = f.acts.map((a) => {
    const [code, label, definition, cif, exclusions, description, collective, modulateurs] = a;
    const chapitre = code.slice(0, 2);
    const objectif = code[2] as Objectif;
    return {
      code,
      label,
      definition,
      cif,
      exclusions,
      description,
      collective: collective === 1,
      modulateurs,
      chapitre,
      chapitreLabel: f.chapitres[chapitre] ?? "",
      objectif,
      objectifLabel: f.objectifs[objectif] ?? "",
      csarr: (parCible.get(code) ?? []).sort((x, y) => x.code.localeCompare(y.code)),
      slug: csarSlug(code, label),
    };
  });
  // ordre du catalogue : chapitre, objectif (E, M, P, S comme l'annexe), compteur
  acts.sort((x, y) => x.code.localeCompare(y.code));
  return {
    version: f.version,
    source: f.source,
    acts,
    byCode: new Map(acts.map((a) => [a.code, a])),
    chapitres: Object.entries(f.chapitres),
    objectifs: f.objectifs,
    modulateurs: f.modulateurs.map(([code, type, label]) => ({ code, type, label })),
    niveaux: f.niveaux,
    extensions: f.extensions,
    intervenants: f.intervenants,
    csarr: f.csarr
      .filter(([code]) => code !== "ZZZ")
      .map(([code, label, cible]) => ({ code, label, csar: cible === "ZZZ" ? null : cible })),
    nouveaux: f.csarr.filter(([code]) => code === "ZZZ").map(([, , cible]) => cible),
  };
}

/** Modulateurs autorisés d'un acte, regroupés par type (pour l'affichage). */
export function modulateursParType(
  act: CsarAct,
  base: Pick<CsarBase, "modulateurs">,
): { type: string; items: { code: string; label: string }[] }[] {
  const types = ["Temps", "Lieu", "Technicité"];
  const out: { type: string; items: { code: string; label: string }[] }[] = types
    .map((type) => ({
      type,
      items: base.modulateurs
        .filter((m) => m.type === type && act.modulateurs.includes(m.code))
        .map((m) => ({ code: m.code, label: m.label })),
    }))
    .filter((g) => g.items.length > 0);
  if (act.modulateurs.includes("Niv"))
    out.push({ type: "Niveau / module de technicité", items: [{ code: "0 · 1 · 2", label: "Avec QS, QQ ou QC" }] });
  return out;
}

/** Règles particulières du guide (§ 2.2.1 et 2.3) qui concernent un acte. */
export function reglesActe(act: CsarAct): string[] {
  const r: string[] = [];
  if (["07S14", "07S04", "07S05"].includes(act.code))
    r.push(
      "Ne se code pas en association avec les séances de réadaptation des fonctions ostéoarticulaires (07S01, 07S02, 07S03) ni neuro-sensitivo-motrices (07S06) : il en fait implicitement partie.",
    );
  if (["07S01", "07S02", "07S03", "07S06"].includes(act.code))
    r.push(
      "Inclut implicitement le massage (07S14), la mobilisation articulaire passive (07S04) et la posture articulaire (07S05), qui ne se codent pas en plus.",
    );
  if (act.code === "10S04")
    r.push("Ne se code pas en association avec les séances d’éducation thérapeutique 10S01 et 10S02.");
  if (["07S11", "07S12", "07S13"].includes(act.code))
    r.push("À ne coder que si une séance, au sens d’acte global, lui a été dédiée.");
  if (act.objectif === "S") {
    if (["10S01", "10S02", "08S01"].includes(act.code))
      r.push("Plus de deux séances par jour calendaire peuvent être codées pour cet acte.");
    else
      r.push(
        "Au plus deux séances par jour calendaire pour un même type d’intervenant et un même plateau technique (une le matin, une l’après-midi), séance réalisée dans sa totalité.",
      );
  }
  if (act.objectif === "M")
    r.push(
      "En général un seul acte par séjour, sauf appareillage d’organes pairs ou changement d’appareillage ; les adaptations secondaires se codent avec la séance d’apprentissage correspondante.",
    );
  if (act.objectif === "P")
    r.push("Codé une fois par démarche dans le séjour, et de nouveau pour chaque dossier distinct.");
  if ((act.objectif === "E" || act.objectif === "S") && /fonctions ostéoarticulaires du membre/.test(act.label))
    r.push("Organes pairs : codable une fois par côté lorsque les deux membres sont concernés par la pathologie.");
  return r;
}
