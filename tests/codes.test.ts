import { describe, expect, it } from "vitest";
import { codeDepuisSlugCim, getCcam, getCim10, parentCim, slugCcam, slugCim } from "@/lib/codesData";
import sitemap from "@/app/sitemap";

describe("pages par code : CCAM et CIM-10", () => {
  it("CCAM : 8 261 actes, 19 chapitres, slug en minuscules réversible", () => {
    const c = getCcam();
    expect(c.actes.length).toBe(8261);
    expect(c.chapitres.length).toBe(19);
    expect(slugCcam("NZLB001")).toBe("nzlb001");
    for (const a of c.actes) expect(c.parCode.get(slugCcam(a.code).toUpperCase())).toBe(a);
  });
  it("CIM-10 : slug sans point réversible pour tous les codes", () => {
    const m = getCim10();
    expect(slugCim("M17.1")).toBe("m17-1");
    for (const c of m.codes) expect(codeDepuisSlugCim(slugCim(c.code))).toBe(c.code);
  });
  it("CIM-10 : libellés complets, sans texte parasite (relus sur le PDF ATIH)", () => {
    const m = getCim10();
    // ni libellé coupé à un saut de ligne, ni note d'inclusion ou catégorie suivante accolée
    const suspects = m.codes.filter((c) =>
      /[:;,]\s*$|\s(de|du|des|à|et|la|le|les|en|par|avec|sans|ou|aux|au)\s*$|\s[A-Z]\d\d(\.\d)?\s+[A-ZÉ]|\(\s|\s\)| {2}/.test(c.label),
    );
    expect(suspects.map((c) => c.code)).toEqual([]);
    // titres des catégories : table analytique (et non la liste abrégée, moins à jour)
    expect(m.parCode.get("P38")?.label).toMatch(/hémorragie modérée/);
    expect(m.parCode.get("N19")?.label).toBe("Défaillance rénale, sans précision");
    expect(m.parCode.get("Z47.0")?.label).toBe(
      "Soins de contrôle impliquant l'enlèvement d'une plaque et autre prothèse interne de fixation",
    );
    expect(m.parCode.get("A16.7")?.label).toMatch(/sans mention de confirmation bactériologique ou histologique$/);
    expect(m.parCode.get("F94")?.label).toMatch(/spécifiquement durant l'enfance/);
  });
  it("CIM-10 : codes des tableaux communs présents (nomenclature officielle ANS / ATIH 2026-10)", () => {
    const m = getCim10();
    const attendus: [string, RegExp][] = [
      ["E11.9", /^Diabète sucré de type 2, sans complication$/],
      ["E10.2", /type 1, avec complications rénales/],
      ["S72.00", /^Fracture fermée du col du fémur$/],
      ["S72.01", /^Fracture ouverte du col du fémur$/],
      ["F10.20", /dépendance à l'alcool/],
      ["K25.0", /Ulcère de l'estomac aigu, avec hémorragie/],
      ["O03.9", /Avortement spontané/],
      ["N04.1", /Syndrome néphrotique avec lésions glomérulaires segmentaires et focales/],
      ["W19.9", /^Chute, sans précision, lieu sans précision$/],
      ["A00.0", /^Choléra à Vibrio cholerae 01/], // libellé autonome (et non « À Vibrio… »)
    ];
    for (const [code, re] of attendus) expect(m.parCode.get(code)?.label, code).toMatch(re);
    // codes supprimés écartés, combinaisons « lieu × activité » du chapitre XX non reprises
    expect(m.parCode.has("I84")).toBe(false);
    expect(m.codes.some((c) => /^[V-Y]\d\d\.\d\d$/.test(c.code))).toBe(false);
    for (const c of m.codes) expect(c.code).toMatch(/^[A-Z]\d\d(\.\d{1,2})?$/);
  });
  it("CIM-10 : codes dague (†) et astérisque (*) présents et marqués", () => {
    const m = getCim10();
    expect(m.parCode.get("A17.0")).toMatchObject({ label: "Méningite tuberculeuse (G01*)", marque: "†", niveau: 4 });
    expect(m.parCode.get("G01")).toMatchObject({ marque: "*", niveau: 3 });
    expect(m.parCode.get("D63")?.marque).toBe("*");
    expect(m.parCode.get("A17")?.label).toBe("Tuberculose du système nerveux");
    expect(m.codes.filter((c) => c.marque === "†").length).toBeGreaterThan(60);
    expect(m.codes.filter((c) => c.marque === "*").length).toBeGreaterThan(380);
    expect(m.parCode.get("M17.1")?.marque).toBeUndefined();
    // chaque sous-code a son parent, aucun doublon
    expect(new Set(m.codes.map((c) => c.code)).size).toBe(m.codes.length);
  });
  it("CIM-10 : hiérarchie catégorie → sous-catégorie → extension PMSI", () => {
    const m = getCim10();
    expect(parentCim("M17.1", m.parCode)).toBe("M17");
    expect(parentCim("M17", m.parCode)).toBeNull();
    expect(parentCim("A63.00", m.parCode)).toBe(m.parCode.has("A63.0") ? "A63.0" : "A63");
    expect(m.enfants.get("M17")!.map((c) => c.code)).toContain("M17.1");
    // tout code non-catégorie a un parent existant
    for (const c of m.codes) if (c.niveau > 3) expect(m.parCode.has(parentCim(c.code, m.parCode)!), c.code).toBe(true);
  });
  it("sitemap : fiches CCAM et CIM-10 incluses, dates réelles (pas la date du jour)", () => {
    const s = sitemap();
    const urls = new Set(s.map((e) => e.url));
    expect(urls.has("https://preconia.fr/aide-codage/ccam/nzlb001")).toBe(true);
    expect(urls.has("https://preconia.fr/aide-codage/cim-10/m17-1")).toBe(true);
    expect(urls.has("https://preconia.fr/aide-codage/ccam/chapitre/1")).toBe(true);
    expect(s.length).toBeLessThan(50000);
    expect(new Set(s.map((e) => e.url)).size).toBe(s.length);
    for (const e of s) expect(typeof e.lastModified).toBe("string");
  });
});

describe("NGAP : intitulés relus", () => {
  it("intitulés complets, numéros entiers, sans artefact d'extraction", async () => {
    const { getNgap } = await import("@/lib/ngapArticles");
    const arts = getNgap().articles;
    const suspects = arts.filter(
      (a) =>
        /^\p{Ll}/u.test(a.title) || // intitulé qui commence par la fin du numéro (« er - … »)
        /^\d+\s*[-–]\s/.test(a.title) || // numéro découpé (« 1 - Réalisation… »)
        /\p{L} -\p{L}|médeci n| {2}/u.test(a.title) || // « sages -femmes », mot coupé, double espace
        /\s(de|du|des|à|et|la|le|les|en|par|avec|sans|ou|aux|au|un|une|d’|l’)$/.test(a.title), // coupé en fin de ligne
    );
    expect(suspects.map((a) => `${a.num} ${a.title}`)).toEqual([]);
    const nums = arts.map((a) => a.num);
    for (const n of ["Article 1er", "Article 6-1", "Article 11", "Article 14.4 ter", "Article 22-2"]) expect(nums).toContain(n);
  });
});
