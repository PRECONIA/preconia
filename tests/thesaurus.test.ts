import { describe, expect, it } from "vitest";
import { getCcam, getCim10 } from "@/lib/codesData";
import { termesCourants } from "@/lib/thesaurusMedical";

describe("thésaurus langage courant des codes", () => {
  it("morphologie : racine + suffixe", () => {
    expect(termesCourants("Cholécystectomie, par cœlioscopie")).toEqual(
      expect.arrayContaining(["ablation de la vésicule biliaire", "laparoscopie"]),
    );
    expect(termesCourants("Coloscopie totale")).toContain("endoscopie du côlon");
    expect(termesCourants("Gonarthrose primaire, bilatérale")).toContain("arthrose du genou");
    expect(termesCourants("Lombalgie basse")).toEqual(expect.arrayContaining(["mal de dos", "douleur du bas du dos"]));
    expect(termesCourants("Hystérectomie totale")).toContain("ablation de l'utérus");
  });
  it("lexique : termes officiels → courants, sans répéter le libellé", () => {
    expect(termesCourants("Scanographie de l'abdomen")).toContain("scanner");
    expect(termesCourants("Remnographie du genou")).toContain("IRM");
    expect(termesCourants("Prurit, sans précision")).toContain("démangeaisons");
    expect(termesCourants("Injection d'agent pharmacologique dans une articulation du membre inférieur")).toContain("infiltration");
    expect(termesCourants("Injection intraveineuse de produit sclérosant")).not.toContain("infiltration");
    expect(termesCourants("Tumeur maligne du sein, sans précision")).toContain("cancer du sein");
  });
  it("pas de faux amis sur les racines ambiguës", () => {
    expect(termesCourants("Dosage du cholestérol")).not.toContain("vésicule biliaire");
    expect(termesCourants("Frottis cervical")).not.toContain("cou");
  });
  it("« -graphie » est une imagerie, pas une suture (« -raphie »)", () => {
    const tous = [
      ...termesCourants("Mammographie de dépistage"),
      ...termesCourants("Artériographie coronaire"),
      ...termesCourants("Myélographie cervicale"),
    ];
    expect(tous.some((t) => t.startsWith("suture"))).toBe(false);
    expect(termesCourants("Mammographie unilatérale")).toContain("imagerie du sein");
    expect(termesCourants("Hystérorraphie")).toContain("suture de l'utérus");
  });
  it("la racine la plus longue l'emporte et les faux amis sont écartés", () => {
    expect(termesCourants("Mastoïdite aigüe")).toContain("inflammation de la mastoïde");
    expect(termesCourants("Mastoïdite aigüe").join()).not.toMatch(/sein/);
    expect(termesCourants("Colposcopie").join()).not.toMatch(/côlon/);
    expect(termesCourants("Gonioscopie oculaire").join()).not.toMatch(/genou/);
    expect(termesCourants("Myomectomie de l'utérus, par laparotomie")).toContain("ablation de fibrome utérin");
    expect(termesCourants("Section du rétinaculum patellaire latéral").join()).not.toMatch(/rétine/);
    expect(termesCourants("Greffe de culture de kératinocytes autologues").join()).not.toMatch(/cornée/);
    expect(termesCourants("Lacrymo-dacryo-cystographie").join()).not.toMatch(/vessie/);
    expect(termesCourants("Exploration des sites parathyroïdiens cervicaux, par cervicoscopie")).toContain("endoscopie du cou");
    expect(termesCourants("Agoraphobie sans trouble panique")).not.toContain("attaque de panique");
  });
  it("les codes les plus recherchés portent leur terme d'usage", () => {
    const cas: [string, string][] = [
      ["Prélèvement cervicovaginal", "frottis"],
      ["Pose d'un dispositif intra-utérin", "stérilet"],
      ["Électrocardiographie sur au moins 2 dérivations, avec enregistrement continu pendant au moins 24 heures", "Holter ECG"],
      ["Mesure de la capacité vitale lente et de l'expiration forcée, avec enregistrement [Spirométrie standard]", "EFR"],
      ["Endoscopie œso-gastro-duodénale", "gastroscopie"],
      ["Surmenage", "burn-out"],
      ["Troubles hyperkinétiques", "TDAH"],
      ["Troubles envahissants du développement", "autisme"],
      ["Hypertension essentielle (primitive)", "HTA"],
      ["Autres maladies pulmonaires obstructives chroniques", "BPCO"],
      ["Fibrillation et flutter auriculaires", "fibrillation auriculaire"],
    ];
    for (const [libelle, terme] of cas) expect(termesCourants(libelle), libelle).toContain(terme);
    expect(termesCourants("Suture de plaie de nerf à la cheville")).not.toContain("points de suture");
  });
  it("couverture : une part significative des libellés reçoit des termes courants", () => {
    const ccam = getCcam().actes.filter((a) => termesCourants(a.label).length > 0).length / getCcam().actes.length;
    const cim = getCim10().codes.filter((c) => termesCourants(c.label).length > 0).length / getCim10().codes.length;
    expect(ccam).toBeGreaterThan(0.2);
    expect(cim).toBeGreaterThan(0.1);
  });
});
