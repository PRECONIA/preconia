/* Passerelle de l'aide au codage (CIM-10, CSAR) vers le module VPH, sur les fiches qui touchent au
   fauteuil roulant (Z99.3 « Dépendance envers un fauteuil roulant », actes CSAR d'évaluation ou
   d'apprentissage d'un fauteuil roulant) : lien contextuel vers le guide de prescription et l'outil.
   Rendu serveur, aux couleurs du module qui l'accueille. */

import Link from "next/link";

const THEMES = {
  navy: { panel: "cc-panel", bar: "from-[#1d4e7c] to-[#0c2740]", titre: "text-[#0c2740]", lien: "text-[#1d4e7c]" },
  violet: { panel: "cs-panel", bar: "from-[#5b21b6] to-[#2e1065]", titre: "text-[#2e1065]", lien: "text-[#5b21b6]" },
} as const;

export function LienPrescriptionVph({ theme }: { theme: keyof typeof THEMES }) {
  const t = THEMES[theme];
  return (
    <aside className={`mt-5 overflow-hidden ${t.panel}`} aria-label="Prescription d'un fauteuil roulant">
      <div className={`h-[3px] bg-gradient-to-r ${t.bar}`} />
      <div className="px-5 py-4">
        <div className={`text-[15px] font-semibold ${t.titre}`}>Prescrire un fauteuil roulant</div>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
          Qui peut prescrire selon la catégorie, parcours d&apos;évaluation et d&apos;essais, accord préalable et
          documents officiels à remplir en ligne : le{" "}
          <Link href="/prescription-fauteuil-roulant" className={`font-semibold underline-offset-2 hover:underline ${t.lien}`}>
            guide de la prescription d&apos;un fauteuil roulant
          </Link>
          , et l&apos;
          <Link href="/preconia" className={`font-semibold underline-offset-2 hover:underline ${t.lien}`}>
            aide à la prescription PRECONIA
          </Link>{" "}
          (catégorie LPPR, codes LPP, adjonctions).
        </p>
      </div>
    </aside>
  );
}
