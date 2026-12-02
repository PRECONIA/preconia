/* Lecture serveur de la LPP (public/lpp.json, même base que le moteur de recherche) et du détail
   tarifaire du Titre IV (data/lpp-titre4.json), plus le rapprochement de chaque code du Titre IV
   avec les données de préconisation VPH de PRECONIA (catégorie, prescripteur, forfaits…).
   Ne pas importer côté client (node:fs). */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import detailRaw from "@/data/lpp-titre4.json";
import {
  adjonctions,
  adjGroups,
  classes,
  classesSco,
  deviceByCode,
  deviceLppByType,
  lldForfaits,
  madNiveaux,
  papForfaits,
  prestationProducts,
} from "@/lib/data";
import type { Adjonction, Classe, Device } from "@/lib/types";
import { construireArbre, type ArbreLpp, type LppFile } from "@/lib/lppArbre";

let arbre: ArbreLpp | null = null;

export function getLpp(): ArbreLpp {
  if (!arbre) {
    const f = JSON.parse(readFileSync(join(process.cwd(), "public", "lpp.json"), "utf-8")) as LppFile;
    arbre = construireArbre(f);
  }
  return arbre;
}

/* ------------------------------------------------------------------ détail Titre IV */

export interface DetailT4 {
  chemin: string;
  debut: string; // date d'effet du tarif en vigueur (AAAA-MM-JJ)
  arrete: string;
  jo: string;
  plv: number | null; // prix limite de vente s'il diffère du tarif
  ageMax: number;
  qteMax: number;
  finPrevue: string;
  suivant: { debut: string; tarif: number } | null;
  historique: [string, string, number | null][];
  incompatibles: string[];
  compatibles: string[];
}

const detail = (detailRaw as unknown as { version: string; codes: Record<string, DetailT4> }).codes;
export const detailT4 = (code: string): DetailT4 | undefined => detail[code];

/** « 2026-11-24 » → « 24/11/2026 ». */
export const dateFr = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");

/* ------------------------------------------------------------------ rapprochement VPH */

const deviceDuJeton = (jeton: string): Device | undefined => deviceByCode[jeton.replace(/-[ABC]$/, "")];
const classeDuJeton = (jeton: string): Classe | undefined => {
  const m = jeton.match(/-([ABC])$/);
  if (!m) return undefined;
  return (jeton.startsWith("SCO") ? classesSco : classes).find((c) => c.value === m[1]);
};

const achatParCode = new Map(Object.entries(deviceLppByType).map(([jeton, e]) => [e.code, jeton]));
const lldParCode = new Map(Object.entries(lldForfaits).map(([jeton, code]) => [code, jeton]));
const rbeuParCode = new Map<string, string>();
for (const p of prestationProducts) {
  const m = p.label.match(/RBEU, ([A-Z_]+(?:-[ABC])?)/);
  if (m) rbeuParCode.set(p.code, m[1]);
}
const inverse = (m: Map<string, string>) => new Map([...m].map(([code, jeton]) => [jeton, code]));
const achatParJeton = inverse(achatParCode);
const rbeuParJeton = inverse(rbeuParCode);
const lldParJeton = inverse(lldParCode);

export type ContexteVph =
  | {
      type: "categorie";
      mode: "achat" | "rbeu" | "lld";
      jeton: string;
      device: Device;
      classe?: Classe;
      achat?: string;
      rbeu?: string;
      lld?: string;
      mad?: { niveau: number; premiere: string; renouvellement: string };
    }
  | { type: "mad"; niveau: number; premiere: boolean; devices: Device[] }
  | { type: "sav" }
  | { type: "adjonction"; adj: Adjonction; groupe: string; compat: Device[] }
  | { type: "pap"; forfait: "A" | "B"; label: string };

export function contexteVph(code: string): ContexteVph | null {
  const jeton = achatParCode.get(code) ?? rbeuParCode.get(code) ?? lldParCode.get(code);
  if (jeton) {
    const device = deviceDuJeton(jeton);
    if (!device) return null;
    const mad = madNiveaux.find((n) => n.devices.includes(device.code));
    return {
      type: "categorie",
      mode: achatParCode.has(code) ? "achat" : rbeuParCode.has(code) ? "rbeu" : "lld",
      jeton,
      device,
      classe: classeDuJeton(jeton),
      achat: achatParJeton.get(jeton),
      rbeu: rbeuParJeton.get(jeton),
      lld: lldParJeton.get(jeton) ?? lldParJeton.get(device.code),
      mad: mad ? { niveau: mad.niveau, premiere: mad.premiere, renouvellement: mad.renouvellement } : undefined,
    };
  }
  const niveau = madNiveaux.find((n) => n.premiere === code || n.renouvellement === code);
  if (niveau)
    return {
      type: "mad",
      niveau: niveau.niveau,
      premiere: niveau.premiere === code,
      devices: niveau.devices.map((d) => deviceByCode[d]).filter(Boolean),
    };
  if (prestationProducts.some((p) => p.code === code && p.category.includes("SAV"))) return { type: "sav" };
  const adj = adjonctions.find((a) => a.code === code);
  if (adj)
    return {
      type: "adjonction",
      adj,
      groupe: adjGroups[adj.group as keyof typeof adjGroups] ?? "",
      compat: adj.compat.map((d) => deviceByCode[d]).filter(Boolean),
    };
  for (const [f, p] of Object.entries(papForfaits))
    if (p.code === code) return { type: "pap", forfait: f as "A" | "B", label: p.label };
  return null;
}

/** Libellé lisible d'un code du Titre IV pour les titres de page (repli : désignation officielle). */
export function nomVph(code: string, officiel: string): string {
  const ctx = contexteVph(code);
  if (ctx?.type === "categorie") {
    const base = `${ctx.device.name}${ctx.classe ? ` (${ctx.classe.label.replace(/^Classe/, "classe")})` : ""}`;
    const sigle = ctx.jeton;
    if (ctx.mode === "achat") return `${base}, achat neuf — ${sigle}`;
    if (ctx.mode === "rbeu") return `${base}, remis en bon état d'usage — ${sigle}`;
    return `${base}, location longue durée — ${sigle}`;
  }
  if (ctx?.type === "mad")
    return ctx.premiere
      ? `Forfait de première mise à disposition (MAD1), niveau ${ctx.niveau}`
      : `Forfait de mise à disposition en renouvellement (MAD2), niveau ${ctx.niveau}`;
  if (ctx?.type === "adjonction") return ctx.adj.name;
  if (ctx?.type === "pap") return ctx.label;
  return officiel;
}
