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
  it("couverture : une part significative des libellés reçoit des termes courants", () => {
    const ccam = getCcam().actes.filter((a) => termesCourants(a.label).length > 0).length / getCcam().actes.length;
    const cim = getCim10().codes.filter((c) => termesCourants(c.label).length > 0).length / getCim10().codes.length;
    expect(ccam).toBeGreaterThan(0.2);
    expect(cim).toBeGreaterThan(0.1);
  });
});
