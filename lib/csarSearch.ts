/* Moteur de recherche CSAR — fonction pure (client et tests), sans dépendance réseau.

   Ce qu'il comprend, dans une même barre :
   - un code CSAR complet ou tapé librement (« 07S07 », « 7s7 », « 07 s 07 ») ;
   - un préfixe de code : chapitre (« 07 ») ou chapitre + objectif (« 07S ») ;
   - un ancien code CSARR (« ALR+073 », « alr073 ») → l'acte CSAR qui le remplace (annexe 4) ;
     une famille CSARR (« ALR+ ») → les actes CSAR qui en reprennent les codes ;
   - un code CIF (« b770 », « d840 », « e1201 ») ;
   - un modulateur (« T2 », « L1 », « QM »…) → filtre les actes qui l'autorisent ;
   - du texte libre, cherché dans le libellé, les anciens libellés CSARR, la fonction CIF,
     la définition, la description, le chapitre et les modulateurs autorisés, avec :
       · thésaurus métier (lib/csarThesaurus.ts) : « rééducation » → réadaptation,
         « fausse route » → déglutition, « kiné », « ergo », « balnéo »… ;
       · tolérance aux fautes de frappe (distance d'édition 1 à 2 sur le vocabulaire de la base) ;
       · repli en correspondance partielle si aucun acte ne contient tous les termes.
   Classement : code exact > ancien code CSARR > libellé (début de mot, expression entière) >
   anciens libellés CSARR > CIF > définition > description ; les correspondances via le
   thésaurus ou l'orthographe approchée passent après les correspondances directes. */

import { normIndex } from "@/components/preconia/codageAliases";
import type { CsarAct, CsarBase, CsarrRef, Objectif } from "@/lib/csar";
import { CSAR_THESAURUS } from "@/lib/csarThesaurus";

export type ReasonKind =
  | "code"
  | "csarr"
  | "label"
  | "csarrLabel"
  | "cif"
  | "definition"
  | "description"
  | "chapitre"
  | "modulateur"
  | "thesaurus"
  | "fuzzy"
  | "partiel";

export interface Reason {
  kind: ReasonKind;
  text: string;
}

export interface CsarHit {
  act: CsarAct;
  score: number;
  reasons: Reason[];
  /** anciens codes CSARR à l'origine de la correspondance (code tapé ou libellé retrouvé) */
  csarr: CsarrRef[];
}

export interface CsarFilters {
  chapitre?: string | null;
  objectif?: Objectif | null;
  collective?: boolean;
  modulateur?: string | null;
}

interface Entry {
  act: CsarAct;
  fields: { kind: ReasonKind; text: string; weight: number }[];
  csarrLabels: { ref: CsarrRef; text: string }[];
  csarrCodes: string[];
}

export interface CsarIndex {
  base: CsarBase;
  entries: Entry[];
  vocab: string[];
  thesaurus: Map<string, string[]>;
  phrases: string[]; // clés de plusieurs mots du thésaurus, les plus longues d'abord
}

const STOP = new Set(
  "de des du la le les et ou a au aux d l en pour par avec sans un une sur dans chez son sa ses leur the csar csarr code codes acte actes codage coder coter cotation quel quelle".split(
    " ",
  ),
);
const MODS = new Set(["t0", "t1", "t2", "t3", "t4", "l1", "l2", "l3", "qm", "qi", "qf", "qs", "qq", "qc"]);

const W = { label: 100, csarrLabel: 55, cif: 45, definition: 35, description: 28, chapitre: 25, modulateur: 15 };

/** Normalisation de recherche : celle des autres moteurs (accents, casse, pluriels). */
export function n(s: string): string {
  return normIndex(s).replace(/[’`]/g, "'");
}

export function buildCsarIndex(base: CsarBase): CsarIndex {
  const modLabel = new Map(base.modulateurs.map((m) => [m.code, m.label]));
  const entries: Entry[] = base.acts.map((act) => {
    const mods = act.modulateurs
      .filter((c) => c !== "Niv")
      .map((c) => `${c} ${modLabel.get(c) ?? ""}`)
      .join(" ; ");
    return {
      act,
      fields: [
        { kind: "label", text: n(act.label), weight: W.label },
        { kind: "cif", text: n(act.cif), weight: W.cif },
        { kind: "definition", text: n(act.definition), weight: W.definition },
        { kind: "description", text: n(act.description), weight: W.description },
        { kind: "chapitre", text: n(`${act.chapitreLabel} ${act.objectifLabel}`), weight: W.chapitre },
        {
          kind: "modulateur",
          text: n(mods + (act.collective ? " ; modalite collective collectif groupe" : "")),
          weight: W.modulateur,
        },
      ],
      csarrLabels: act.csarr.map((ref) => ({ ref, text: n(ref.label) })),
      csarrCodes: act.csarr.map((r) => r.code.replace("+", "").toLowerCase()),
    };
  });
  const vocab = new Set<string>();
  for (const e of entries) {
    for (const f of e.fields) for (const w of f.text.split(/[^a-z0-9]+/)) if (w.length >= 4) vocab.add(w);
    for (const c of e.csarrLabels) for (const w of c.text.split(/[^a-z0-9]+/)) if (w.length >= 4) vocab.add(w);
  }
  const thesaurus = new Map<string, string[]>();
  for (const [k, v] of Object.entries(CSAR_THESAURUS)) thesaurus.set(n(k), v.map(n));
  const phrases = [...thesaurus.keys()].filter((k) => k.includes(" ")).sort((a, b) => b.length - a.length);
  return { base, entries, vocab: [...vocab], thesaurus, phrases };
}

/* ------------------------------------------------------------ distance d'édition (OSA) */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array(b.length + 1).fill(0);
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j];
    prev = cur;
    if (rowMin > max) return max + 1;
  }
  return prev[b.length];
}

/** Mots du vocabulaire proches d'un terme absent de la base (faute de frappe). */
function approches(index: CsarIndex, t: string): string[] {
  if (t.length < 4 || index.vocab.some((w) => w.includes(t))) return [];
  const max = t.length >= 7 ? 2 : 1;
  const scored: [string, number][] = [];
  for (const w of index.vocab) {
    // mot entier, ou début de mot de même longueur (frappe en cours : « deglusi » → « deglutition »)
    const d = Math.min(distance(t, w, max), w.length > t.length ? distance(t, w.slice(0, t.length), max) : max + 1);
    if (d <= max) scored.push([w, d]);
  }
  return scored
    .sort((x, y) => x[1] - y[1] || x[0].length - y[0].length)
    .slice(0, 4)
    .map((x) => x[0]);
}

/* ------------------------------------------------------------ analyse de la requête */
interface Groupe {
  terme: string; // tel que tapé (normalisé)
  alts: { t: string; via: "direct" | "thesaurus" | "fuzzy" }[];
}

export interface ParsedQuery {
  code: string | null; // code CSAR complet reconnu
  chapitre: string | null; // « 07 »
  objectif: Objectif | null;
  csarr: string | null; // « ALR+073 » (code complet) ou « ALR+ » (famille)
  cif: string[];
  modulateurs: string[];
  groupes: Groupe[];
}

export function parseQuery(index: CsarIndex, q: string): ParsedQuery {
  const out: ParsedQuery = { code: null, chapitre: null, objectif: null, csarr: null, cif: [], modulateurs: [], groupes: [] };
  let s = " " + n(q) + " ";

  // ancien code CSARR complet, puis famille (« alr+ »)
  s = s.replace(/(^|\s)([a-z]{3})\s*\+?\s*(\d{3})(?=\s)/, (_m, p, l, d) => {
    out.csarr = `${l.toUpperCase()}+${d}`;
    return p + " ";
  });
  if (!out.csarr)
    s = s.replace(/(^|\s)([a-z]{3})\s*\+(?=\s)/, (_m, p, l) => {
      out.csarr = `${l.toUpperCase()}+`;
      return p + " ";
    });
  // code CSAR complet tapé librement (« 7s7 », « 07 s 07 »)
  s = s.replace(/(^|\s)(\d{1,2})\s*([esmp])\s*(\d{1,2})(?=\s)/, (_m, p, c, o, k) => {
    out.code = `${c.padStart(2, "0")}${o.toUpperCase()}${k.padStart(2, "0")}`;
    return p + " ";
  });
  // codes CIF
  s = s.replace(/(^|\s)([bdes]\d{1,5})(?=\s)/g, (_m, p, c) => {
    out.cif.push(c);
    return p + " ";
  });
  // expressions du thésaurus (plusieurs mots) — avant les préfixes numériques (« 6 minutes »)
  for (const ph of index.phrases) {
    const i = s.indexOf(" " + ph + " ");
    if (i >= 0) {
      out.groupes.push({
        terme: ph,
        alts: [{ t: ph, via: "direct" }, ...(index.thesaurus.get(ph) ?? []).map((t) => ({ t, via: "thesaurus" as const }))],
      });
      s = s.slice(0, i) + " " + s.slice(i + ph.length + 1);
    }
  }
  // préfixes : chapitre + objectif (« 07s »), chapitre seul (« 07 »)
  if (!out.code) {
    s = s.replace(/(^|\s)(\d{1,2})\s*([esmp])(?=\s)/, (_m, p, c, o) => {
      out.chapitre = c.padStart(2, "0");
      out.objectif = o.toUpperCase() as Objectif;
      return p + " ";
    });
    if (!out.chapitre)
      s = s.replace(/(^|\s)(0?[1-9]|1[01])(?=\s)/, (_m, p, c) => {
        out.chapitre = c.padStart(2, "0");
        return p + " ";
      });
  }
  for (const raw of s.split(/[\s'’,;:/()[\]"«»?!.]+/)) {
    const t = raw.replace(/^-+|-+$/g, "");
    if (!t) continue;
    if (MODS.has(t)) {
      out.modulateurs.push(t.toUpperCase());
      continue;
    }
    if (STOP.has(t) || (t.length < 2 && !/\d/.test(t))) continue;
    const alts: Groupe["alts"] = [{ t, via: "direct" }];
    for (const x of index.thesaurus.get(t) ?? []) alts.push({ t: x, via: "thesaurus" });
    if (alts.length === 1) for (const x of approches(index, t)) alts.push({ t: x, via: "fuzzy" });
    out.groupes.push({ terme: t, alts });
  }
  return out;
}

/* ------------------------------------------------------------ recherche */
const FACTEUR = { direct: 1, thesaurus: 0.55, fuzzy: 0.5 } as const;

function motDebut(text: string, t: string): boolean {
  const i = text.indexOf(t);
  return i === 0 || (i > 0 && /[^a-z0-9]/.test(text[i - 1]));
}

export function searchCsar(
  index: CsarIndex,
  q: string,
  filters: CsarFilters = {},
  limit = 60,
): { hits: CsarHit[]; total: number; parsed: ParsedQuery; partiel: boolean } {
  const parsed = parseQuery(index, q);
  const chapitre = filters.chapitre ?? parsed.chapitre;
  const objectif = filters.objectif ?? parsed.objectif;
  const mods = [...parsed.modulateurs, ...(filters.modulateur ? [filters.modulateur] : [])];
  const vide =
    !parsed.code && !parsed.csarr && parsed.cif.length === 0 && parsed.groupes.length === 0;

  const passe = (e: Entry) =>
    (!chapitre || e.act.chapitre === chapitre) &&
    (!objectif || e.act.objectif === objectif) &&
    (!filters.collective || e.act.collective) &&
    mods.every((m) => e.act.modulateurs.includes(m));

  const evalue = (e: Entry, partiel: boolean): CsarHit | null => {
    let score = 0;
    const reasons: Reason[] = [];
    let csarr: CsarrRef[] = [];

    if (parsed.code) {
      if (e.act.code !== parsed.code) return null;
      score += 10000;
      reasons.push({ kind: "code", text: "Code exact" });
    }
    if (parsed.csarr) {
      const fam = parsed.csarr.endsWith("+");
      const key = parsed.csarr.replace("+", "").toLowerCase();
      const refs = e.act.csarr.filter((r, i) => (fam ? e.csarrCodes[i].startsWith(key) : e.csarrCodes[i] === key));
      if (refs.length === 0) return null;
      score += fam ? 3000 + refs.length : 8000;
      csarr = refs;
      reasons.push({
        kind: "csarr",
        text: fam ? `Reprend ${refs.length} code${refs.length > 1 ? "s" : ""} CSARR ${parsed.csarr}` : `Remplace le code CSARR ${refs[0].code}`,
      });
    }
    for (const c of parsed.cif) {
      const f = e.fields.find((x) => x.kind === "cif")!;
      if (!f.text.includes("(" + c)) return null;
      score += 500;
      reasons.push({ kind: "cif", text: `Fonction CIF ${c}` });
    }

    let trouves = 0;
    const csarrHits = new Map<string, number>();
    for (const g of parsed.groupes) {
      let best = 0;
      let bestReason: Reason | null = null;
      for (const alt of g.alts) {
        const fx = FACTEUR[alt.via];
        for (const f of e.fields) {
          if (!f.text.includes(alt.t)) continue;
          let s = f.weight * fx;
          if (f.kind === "label" && motDebut(f.text, alt.t)) s += 40 * fx;
          if (s > best) {
            best = s;
            bestReason =
              alt.via === "thesaurus"
                ? { kind: "thesaurus", text: `« ${g.terme} » → ${alt.t}` }
                : alt.via === "fuzzy"
                  ? { kind: "fuzzy", text: `« ${g.terme} » ≈ ${alt.t}` }
                  : f.kind === "label"
                    ? null
                    : { kind: f.kind, text: f.kind };
          }
        }
        e.csarrLabels.forEach((c) => {
          if (!c.text.includes(alt.t)) return;
          csarrHits.set(c.ref.code, (csarrHits.get(c.ref.code) ?? 0) + 1);
          const s = W.csarrLabel * fx;
          if (s > best) {
            best = s;
            bestReason =
              alt.via === "direct"
                ? { kind: "csarrLabel", text: "ancien libellé CSARR" }
                : alt.via === "thesaurus"
                  ? { kind: "thesaurus", text: `« ${g.terme} » → ${alt.t}` }
                  : { kind: "fuzzy", text: `« ${g.terme} » ≈ ${alt.t}` };
          }
        });
      }
      if (best === 0) {
        if (!partiel) return null;
        continue;
      }
      trouves++;
      score += best;
      if (bestReason && !reasons.some((r) => r.text === bestReason!.text)) reasons.push(bestReason);
    }
    if (parsed.groupes.length > 0) {
      if (trouves === 0) return null;
      const label = e.fields[0].text;
      const phrase = parsed.groupes.map((g) => g.terme).join(" ");
      if (parsed.groupes.length > 1 && label.includes(phrase)) score += 150;
      if (label.startsWith(parsed.groupes[0].terme)) score += 40;
      score += Math.max(0, 25 - e.act.label.length / 8);
      if (partiel) {
        score -= 400 * (parsed.groupes.length - trouves);
        reasons.push({ kind: "partiel", text: `${trouves}/${parsed.groupes.length} termes` });
      }
      // anciens codes CSARR dont le libellé contient le plus de termes cherchés
      if (csarr.length === 0 && csarrHits.size > 0) {
        const top = Math.max(...csarrHits.values());
        csarr = e.act.csarr.filter((r) => csarrHits.get(r.code) === top).slice(0, 3);
      }
    }
    return { act: e.act, score, reasons, csarr };
  };

  const run = (partiel: boolean) => {
    const hits: CsarHit[] = [];
    for (const e of index.entries) {
      if (!passe(e)) continue;
      if (vide) {
        hits.push({ act: e.act, score: 0, reasons: [], csarr: [] });
        continue;
      }
      const h = evalue(e, partiel);
      if (h) hits.push(h);
    }
    return hits;
  };

  let partiel = false;
  let hits = run(false);
  if (hits.length === 0 && parsed.groupes.length > 1 && !parsed.code && !parsed.csarr) {
    hits = run(true);
    partiel = hits.length > 0;
  }
  hits.sort((x, y) => y.score - x.score || x.act.code.localeCompare(y.act.code));
  return { hits: hits.slice(0, limit), total: hits.length, parsed, partiel };
}

/* ------------------------------------------------------------ transcodage CSARR → CSAR en lot */
export interface LigneTranscodage {
  saisi: string;
  code: string;
  label: string | null;
  act: CsarAct | null;
  statut: "ok" | "sans-equivalent" | "inconnu";
}

/** Repère tous les codes CSARR d'un texte collé (export, liste, tableau) et les transcode. */
export function transcoder(base: CsarBase, texte: string): LigneTranscodage[] {
  const parCode = new Map(base.csarr.map((c) => [c.code, c]));
  const vus = new Set<string>();
  const out: LigneTranscodage[] = [];
  for (const m of texte.matchAll(/\b([A-Za-z]{3})\s*\+?\s*(\d{3})\b/g)) {
    const code = `${m[1].toUpperCase()}+${m[2]}`;
    if (vus.has(code)) continue;
    vus.add(code);
    const c = parCode.get(code);
    if (!c) out.push({ saisi: m[0], code, label: null, act: null, statut: "inconnu" });
    else if (!c.csar) out.push({ saisi: m[0], code, label: c.label, act: null, statut: "sans-equivalent" });
    else out.push({ saisi: m[0], code, label: c.label, act: base.byCode.get(c.csar) ?? null, statut: "ok" });
  }
  return out;
}
