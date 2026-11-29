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
      /[:;,]\s*$|\s(de|du|des|à|et|la|le|les|en|par|avec|sans|ou|aux|au)\s*$|†|\s[A-Z]\d\d(\.\d)?\s+[A-ZÉ]/.test(c.label),
    );
    expect(suspects.map((c) => c.code)).toEqual([]);
    expect(m.parCode.get("Z47.0")?.label).toBe(
      "Soins de contrôle impliquant l'enlèvement d'une plaque et autre prothèse interne de fixation",
    );
    expect(m.parCode.get("A16.7")?.label).toMatch(/sans mention de confirmation bactériologique ou histologique$/);
    expect(m.parCode.get("F94")?.label).toMatch(/spécifiquement durant l'enfance/);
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
