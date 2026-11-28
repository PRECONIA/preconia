import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildCsarBase, csarSlug, reglesActe, type CsarFile } from "@/lib/csar";
import { buildCsarIndex, parseQuery, searchCsar, transcoder } from "@/lib/csarSearch";

const file = JSON.parse(readFileSync(join(process.cwd(), "public", "csar.json"), "utf-8")) as CsarFile;
const base = buildCsarBase(file);
const index = buildCsarIndex(base);
const top = (q: string, f = {}) => searchCsar(index, q, f).hits.map((h) => h.act.code);

describe("base CSAR (guide ATIH version n°1 2026)", () => {
  it("146 actes, codes au format CCOnn, uniques", () => {
    expect(base.acts.length).toBe(146);
    expect(new Set(base.acts.map((a) => a.code)).size).toBe(146);
    for (const a of base.acts) {
      expect(a.code).toMatch(/^(0[1-9]|1[01])[ESMP]\d{2}$/);
      expect(a.label.length).toBeGreaterThan(8);
      expect(a.chapitreLabel).not.toBe("");
    }
  });
  it("M seulement au chapitre 09, P seulement au chapitre 11 (§ 1.3.2)", () => {
    for (const a of base.acts) {
      if (a.objectif === "M") expect(a.chapitre).toBe("09");
      if (a.objectif === "P") expect(a.chapitre).toBe("11");
    }
  });
  it("512 codes CSARR transcodés ; 3 sans équivalent ; 9 actes CSAR nouveaux (§ 2.5)", () => {
    expect(new Set(base.csarr.map((c) => c.code)).size).toBe(512);
    expect(base.csarr.filter((c) => !c.csar).map((c) => c.code).sort()).toEqual(["ANQ+179", "EQQ+206", "HSM+297"]);
    expect(base.nouveaux.sort()).toEqual(["01E08", "01S08", "01S11", "02E05", "02E07", "02S06", "05E07", "07E08", "11S06"]);
    for (const c of base.csarr) if (c.csar) expect(base.byCode.has(c.csar), c.code).toBe(true);
  });
  it("les exclusions renvoient vers des actes existants", () => {
    for (const a of base.acts) for (const x of a.exclusions) expect(base.byCode.has(x), `${a.code} → ${x}`).toBe(true);
  });
  it("modulateurs : 32 actes à modulateur de temps (§ 1.5), niveau seulement avec QS/QQ/QC", () => {
    expect(base.acts.filter((a) => a.modulateurs.includes("T0")).length).toBe(32);
    for (const a of base.acts) {
      if (a.modulateurs.includes("Niv"))
        expect(a.modulateurs.some((m) => ["QS", "QQ", "QC"].includes(m)), a.code).toBe(true);
    }
    // contrôle visuel de la matrice (annexe 3, page 61)
    expect(base.byCode.get("01E01")!.modulateurs).toEqual(["T0", "T1", "T2", "T3", "T4", "L1", "L3", "QS", "QC", "Niv"]);
    expect(base.byCode.get("01S03")!.modulateurs).toEqual(["L3", "QM", "QS", "Niv"]);
  });
  it("modalité collective : 28 actes éligibles (annexe 3)", () => {
    expect(base.acts.filter((a) => a.collective).length).toBe(28);
    expect(base.byCode.get("01S12")!.collective).toBe(true);
    expect(base.byCode.get("01S03")!.collective).toBe(false);
  });
  it("slugs uniques et propres aux URL", () => {
    const slugs = base.acts.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^\d{2}[esmp]\d{2}(-[a-z0-9]+)+$/);
    expect(csarSlug("07S07", "Séance de réadaptation des fonctions de la marche")).toBe("07s07-seance-readaptation-fonctions-marche");
    expect(base.byCode.get("09E08")!.slug).toBe(
      "09e08-evaluation-prealable-prescription-dispositif-medical-type-fauteuil-roulant-electrique",
    );
  });
  it("règles particulières du guide (§ 2.2.1)", () => {
    expect(reglesActe(base.byCode.get("07S14")!).join(" ")).toMatch(/07S01, 07S02, 07S03/);
    expect(reglesActe(base.byCode.get("10S04")!).join(" ")).toMatch(/10S01 et 10S02/);
    expect(reglesActe(base.byCode.get("10S01")!).join(" ")).toMatch(/Plus de deux séances/);
  });
});

describe("moteur de recherche CSAR", () => {
  it("code exact, quelle que soit la saisie", () => {
    expect(top("07S07")[0]).toBe("07S07");
    expect(top("7s7")[0]).toBe("07S07");
    expect(top("07 s 07")[0]).toBe("07S07");
  });
  it("préfixes : chapitre et chapitre + objectif", () => {
    const r = searchCsar(index, "07S", {}, 200).hits;
    expect(r.length).toBe(15);
    expect(r.every((h) => h.act.code.startsWith("07S"))).toBe(true);
    expect(searchCsar(index, "09", {}, 200).hits.every((h) => h.act.chapitre === "09")).toBe(true);
  });
  it("ancien code CSARR → acte CSAR (exemples du guide § 2.5)", () => {
    expect(top("ALR+073")[0]).toBe("01S03");
    expect(top("alr073")[0]).toBe("01S03");
    expect(top("ZGT+136")[0]).toBe("11S03");
    expect(top("DKR+016")[0]).toBe("04S02");
    const fam = searchCsar(index, "ALM+").hits;
    expect(fam.length).toBeGreaterThan(1);
    expect(fam.every((h) => h.act.csarr.some((c) => c.code.startsWith("ALM+")))).toBe(true);
  });
  it("texte libre : libellé d'abord", () => {
    expect(top("marche")[0]).toMatch(/^07[ES]0[57]$/);
    expect(top("fauteuil roulant électrique").slice(0, 2).sort()).toEqual(["09E08", "09S06"]);
    expect(top("psychomotrice")).toContain("01S06");
  });
  it("thésaurus métier : rééducation → réadaptation, fausse route → déglutition, balnéo", () => {
    expect(top("rééducation de la marche")[0]).toBe("07S07");
    expect(top("fausse route")).toContain("05S01");
    expect(top("bilan déglutition")[0]).toBe("05E01");
    const balneo = searchCsar(index, "balnéo", {}, 200).hits;
    expect(balneo.length).toBeGreaterThan(10);
  });
  it("tolère les fautes de frappe", () => {
    expect(top("deglutision")).toContain("05S01");
    expect(top("verticalistion")).toContain("07S12");
  });
  it("anciens libellés CSARR : retrouve l'acte qui les remplace", () => {
    const r = searchCsar(index, "négligence spatiale unilatérale").hits;
    expect(r[0].act.code).toBe("01S03");
    expect(r[0].csarr.some((c) => c.code === "ALR+073")).toBe(true);
  });
  it("modulateur et code CIF", () => {
    const qm = searchCsar(index, "QM", {}, 200).hits;
    expect(qm.length).toBeGreaterThan(10);
    expect(qm.every((h) => h.act.modulateurs.includes("QM"))).toBe(true);
    expect(top("b770")).toContain("07S07");
  });
  it("filtres : collectif, objectif, chapitre", () => {
    const r = searchCsar(index, "", { collective: true }, 200).hits;
    expect(r.length).toBe(28);
    expect(searchCsar(index, "", { chapitre: "05", objectif: "E" }, 200).hits.length).toBe(7);
  });
  it("repli partiel si aucun acte ne contient tous les termes", () => {
    const r = searchCsar(index, "marche xylophone");
    expect(r.partiel).toBe(true);
    expect(r.hits[0].act.code).toMatch(/^07[ES]0[57]$/);
  });
  it("analyse de requête : chapitre seul n'avale pas les expressions chiffrées", () => {
    expect(parseQuery(index, "6 minutes").chapitre).toBeNull();
  });
});

describe("transcodeur CSARR → CSAR en lot", () => {
  it("repère les codes dans un texte collé, dédoublonne, signale les cas particuliers", () => {
    const r = transcoder(base, "ALR+073 ; alr073, ZGT 136\nANQ+179 XYZ+999");
    expect(r.map((l) => [l.code, l.statut, l.act?.code ?? null])).toEqual([
      ["ALR+073", "ok", "01S03"],
      ["ZGT+136", "ok", "11S03"],
      ["ANQ+179", "sans-equivalent", null],
      ["XYZ+999", "inconnu", null],
    ]);
  });
});
