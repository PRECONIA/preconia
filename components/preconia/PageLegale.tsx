/* Habillage commun des pages légales (Mentions légales, Données personnelles) : barre des modules,
   en-tête, cartes numérotées. Même esthétique que /conformite. Rendu serveur. */

import { BarreModules } from "@/components/preconia/BarreModules";
import { MAJ_DONNEES_PERSONNELLES } from "@/lib/editeur";

export const dateLongue = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function PageLegale({
  surtitre,
  titre,
  chapo,
  children,
}: {
  surtitre: string;
  titre: string;
  chapo: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <BarreModules />
      <main className="pg-cascade relative z-10 mx-auto max-w-[860px] px-5 pb-16 pt-10">
        <header>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-petrol">{surtitre}</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">{titre}</h1>
          <div className="mt-3 text-justify text-sm leading-relaxed text-ink-soft hyphens-auto" lang="fr">
            {chapo}
          </div>
          <p className="mt-2 font-mono text-[11.5px] text-ink-soft">
            Dernière mise à jour : {dateLongue(MAJ_DONNEES_PERSONNELLES)}
          </p>
        </header>
        {children}
      </main>
    </>
  );
}

export function Section({ id, titre, children }: { id: string; titre: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titre`} className="mt-5 scroll-mt-6 overflow-hidden pc-panel">
      <div className="h-[3px] bg-gradient-to-r from-petrol to-petrol-deep" />
      <div className="space-y-3 px-6 py-6 text-justify text-sm leading-relaxed text-ink-soft hyphens-auto" lang="fr">
        <h2 id={`${id}-titre`} className="text-left text-lg font-semibold tracking-tight text-ink">
          {titre}
        </h2>
        {children}
      </div>
    </section>
  );
}

/** Liste de définitions (intitulé → valeur), pour les identités et les fiches de traitement. */
export function Fiche({ lignes }: { lignes: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-x-5 gap-y-2 rounded-xl border border-line-soft bg-white/60 px-4 py-3.5 text-left sm:grid-cols-[minmax(0,13rem)_1fr]">
      {lignes.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-semibold text-ink">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const lienTexte = "font-semibold text-petrol underline-offset-2 hover:underline";
