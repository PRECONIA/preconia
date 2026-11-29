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
