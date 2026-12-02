import { describe, expect, it } from "vitest";
import { adjonctions, deviceLppByType, lldForfaits, madNiveaux, papForfaits, prestationProducts } from "@/lib/data";
import { aSaPage, famillePubliee, fabricantsDetailles, hrefCode, marqueFabricant, SEUIL_FABRICANTS } from "@/lib/lppArbre";
import { TITRES_LPP } from "@/lib/lppFamilles";
import { contexteVph, detailT4, getLpp, nomVph } from "@/lib/lppData";

const lpp = getLpp();

describe("base LPP (public/lpp.json)", () => {
  it("contient les codes en vigueur des cinq titres, uniques, à 7 chiffres", () => {
    expect(lpp.codes.length).toBeGreaterThan(30000);
    expect(new Set(lpp.codes.map((c) => c.code)).size).toBe(lpp.codes.length);
    expect(lpp.codes.every((c) => /^\d{7}$/.test(c.code))).toBe(true);
    for (const t of [1, 2, 3, 4, 5]) expect(lpp.codes.some((c) => c.titre === t)).toBe(true);
  });

  it("n'inclut plus les codes radiés de l'ancienne extraction ni l'ancienne nomenclature VPH échue", () => {
    expect(lpp.parCode.has("1100070")).toBe(false); // diffuseur radié en 2005
    expect(lpp.parCode.has("4101353")).toBe(false); // ancienne nomenclature VPH, échue au 01/12/2026
  });

  it("intègre l'optique et la télésurveillance (natures de prestation à chiffres)", () => {
    expect(lpp.codes.filter((c) => c.fam.startsWith("2.2.5")).length).toBeGreaterThan(10000);
    expect(lpp.codes.some((c) => c.fam.startsWith("1.6"))).toBe(true);
  });

  it("chaque code fabricant pointe vers un générique en vigueur", () => {
    for (const c of lpp.codes) if (c.gen) expect(lpp.parCode.has(c.gen), c.code).toBe(true);
  });

  it("un prix sur devis n'a pas de tarif", () => {
    for (const c of lpp.codes) if (c.devis) expect(c.tarif).toBeNull();
    expect(lpp.parCode.get("4960062")?.devis).toBe(true); // supplément VPH sur devis
  });
});

describe("arborescence et pages", () => {
  it("chaque famille connue a un intitulé lisible et un slug unique", () => {
    for (const f of lpp.familles.values()) if (f.total > 0 && f.depth <= 4) expect(TITRES_LPP[f.path], f.path).toBeTruthy();
    const slugs = [...lpp.parSlug.keys()];
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(lpp.parSlug.size).toBeGreaterThan(200);
  });

  it("chaque code est présenté par exactement une page, où son ancre existe", () => {
    for (const c of lpp.codes) {
      const href = hrefCode(lpp, c);
      if (aSaPage(c)) expect(href).toBe(`/aide-codage/lpp/${c.code}`);
      const [type, cle] = c.hote.split(":");
      if (type === "famille") expect(lpp.familles.get(cle)?.page, c.code).toBe(true);
      if (type === "code") expect(aSaPage(lpp.parCode.get(cle)!)).toBe(true);
      // ancre : le code lui-même, ou son générique quand la page ne détaille pas les fabricants
      const ancre = href.split("#c")[1];
      if (ancre && ancre !== c.code) {
        expect(ancre).toBe(c.gen);
        expect(fabricantsDetailles(lpp, c.hote)).toBe(false);
      }
    }
  });

  it("les familles très fournies ne détaillent pas les codes fabricant", () => {
    const verresA = lpp.familles.get("2.2.5.1")!;
    expect(verresA.surPage).toBeGreaterThan(SEUIL_FABRICANTS);
    expect(fabricantsDetailles(lpp, "famille:2.2.5.1")).toBe(false);
    expect(fabricantsDetailles(lpp, "famille:2.1.1")).toBe(true);
  });

  it("les rubriques de codes radiés n'ont pas de page, la radiofréquence si", () => {
    expect(lpp.familles.get("1.1.1.5")?.page).toBe(false);
    expect(lpp.familles.get("5.3.2")?.page).toBe(true); // ablation par radiofréquence
  });

  it("les codes de référence du Titre IV ont leur fiche, leurs codes fabricant renvoient vers elle", () => {
    const frm = lpp.parCode.get("4592457")!;
    expect(aSaPage(frm)).toBe(true);
    const invacare = lpp.parCode.get("9504200")!;
    expect(invacare.gen).toBe("4592457");
    expect(hrefCode(lpp, invacare)).toBe("/aide-codage/lpp/4592457#c9504200");
    expect(marqueFabricant(invacare, frm)).toBe("INVACARE");
    expect(famillePubliee(lpp, frm.fam)?.path).toBe("4.5.2");
  });
});

describe("cohérence avec les données VPH de PRECONIA", () => {
  it("codes mères d'achat neuf : en vigueur, même tarif, fiche Titre IV", () => {
    for (const [jeton, e] of Object.entries(deviceLppByType)) {
      const c = lpp.parCode.get(e.code);
      expect(c, jeton).toBeDefined();
      expect(c!.titre).toBe(4);
      if (e.tarif != null) expect(c!.tarif, jeton).toBe(e.tarif);
      expect(aSaPage(c!)).toBe(true);
      expect(contexteVph(e.code)?.type).toBe("categorie");
    }
  });

  it("adjonctions, forfaits PAP, LLD, MAD et prestations : en vigueur au même tarif", () => {
    for (const a of adjonctions) {
      const c = lpp.parCode.get(a.code);
      expect(c, a.code).toBeDefined();
      if (typeof a.price === "number") expect(c!.tarif, a.code).toBe(a.price);
    }
    for (const f of Object.values(papForfaits)) expect(lpp.parCode.get(f.code)?.tarif).toBe(f.price);
    for (const code of Object.values(lldForfaits)) expect(lpp.parCode.has(code), code).toBe(true);
    for (const n of madNiveaux) for (const code of [n.premiere, n.renouvellement]) expect(lpp.parCode.has(code)).toBe(true);
    for (const p of prestationProducts) expect(lpp.parCode.get(p.code)?.tarif, p.code).toBe(p.tarif);
  });

  it("rapproche les codes du Titre IV de leur catégorie VPH", () => {
    const fre = contexteVph("4545512"); // FRE-B achat neuf
    expect(fre?.type).toBe("categorie");
    if (fre?.type === "categorie") {
      expect(fre.device.code).toBe("FRE");
      expect(fre.classe?.value).toBe("B");
      expect(fre.rbeu).toBe("4696576");
      expect(fre.mad?.niveau).toBe(2);
    }
    expect(nomVph("4592457", "")).toMatch(/achat neuf — FRM$/);
    expect(contexteVph("4954096")?.type).toBe("pap");
    expect(contexteVph("4925054")?.type).toBe("adjonction");
    expect(detailT4("4592457")?.debut).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
