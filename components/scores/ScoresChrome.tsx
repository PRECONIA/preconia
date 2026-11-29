/* Ossature de PRECONIA Scores : barre des modules, en-tête (marque, sections), fil d'Ariane,
   cartes de contenu, pied de page et JSON-LD. Thème ambre / or propre au module (.sc-*).
   Rendu serveur. */

import Link from "next/link";
import { BarreModules } from "@/components/preconia/BarreModules";
import { ContactToast } from "@/components/preconia/ContactToast";
import { Logo } from "@/components/preconia/Logo";
import { SignatureEncart } from "@/components/preconia/SignatureEncart";

export const SCORES_URL = "https://preconia.fr/scores";
export const AMBRE = "#b45309"; // accent du module (thème complet : app/globals.css, préfixe .sc-*)

const NAV = [
  { href: "/scores#catalogue", label: "Catalogue" },
  { href: "/scores#domaines", label: "Domaines" },
  { href: "/scores#methode", label: "Sources et méthode" },
];

export function ScoresHeader() {
  return (
    <>
      <BarreModules courant="scores" />
      <ContactToast module="scores" />
      <header className="sc-header">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-5 px-5 py-4">
          <Link href="/scores" className="flex shrink-0 items-center gap-2.5">
            <Logo variant="ambre" className="h-11 w-11 drop-shadow-sm" />
            <span className="leading-none">
              <span className="block text-[17px] font-bold tracking-tight text-[#3b1a05]">
                PRECONIA{" "}<span style={{ color: AMBRE }}>Scores</span>
              </span>
              <span className="mt-0.5 hidden text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#92400e] sm:block">
                Échelles · scores · tests cliniques
              </span>
            </span>
          </Link>
          <nav aria-label="Sections Scores" className="hidden flex-1 items-center justify-center gap-1 md:flex">
            {NAV.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="shrink-0 rounded-lg px-3.5 py-2.5 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-[#78350f] hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/contact" className="sc-btn inline-flex shrink-0 items-center rounded-xl px-5 py-3 text-[13.5px] font-semibold text-white">
            Contact
          </Link>
        </div>
      </header>
    </>
  );
}

export function ScoresBreadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="mb-4 text-[12px] text-ink-soft">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5 text-ink-soft/50">/</span>}
          {it.href ? (
            <Link href={it.href} className="underline-offset-2 hover:text-[#3b1a05] hover:underline">
              {it.label}
            </Link>
          ) : (
            <span className="text-ink">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Carte de contenu (verre, liseré ambre → or). */
export function CarteScores({
  children,
  id,
  titre,
  className = "",
}: {
  children: React.ReactNode;
  id?: string;
  titre?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`mt-5 scroll-mt-28 overflow-hidden sc-panel ${className}`}>
      <div className="h-[3px] bg-gradient-to-r from-[#78350f] via-[#b45309] to-[#fbbf24]" />
      <div className="px-5 py-6 sm:px-6">
        {titre && <h2 className="mb-3 text-[19px] font-bold tracking-tight text-[#3b1a05]">{titre}</h2>}
        {children}
      </div>
    </section>
  );
}

/** Sigle d'instrument (monospace : la typographie porte l'information). */
export function Sigle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded bg-[#fef3c7] px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#78350f] ${className}`}>
      {children}
    </span>
  );
}

export function ScoresFooter() {
  return (
    <>
      <SignatureEncart theme="ambre">
        PRECONIA Scores rassemble les échelles, scores et tests utilisés en médecine physique et de
        réadaptation, avec leurs publications d&apos;origine, pour un calcul fiable et une trace
        propre dans le dossier.
      </SignatureEncart>
      <p className="mx-auto mt-6 max-w-[72ch] text-center text-[11px] leading-relaxed text-ink-soft/70" lang="fr">
        Aide au calcul à destination des professionnels de santé — indicative et non opposable. Les
        cotations, seuils et interprétations proviennent des publications citées pour chaque
        instrument ; seule la version officielle de l&apos;instrument fait foi. Aucune donnée
        patient n&apos;est enregistrée : les réponses restent dans votre navigateur et
        disparaissent à la fermeture de la page.
      </p>
    </>
  );
}

/** JSON-LD commun : page + fil d'Ariane (+ éléments supplémentaires). */
export function scoresJsonLd({
  url,
  name,
  description,
  crumbs,
  extra = [],
  dateModified,
}: {
  url: string;
  name: string;
  description: string;
  crumbs: { name: string; url: string }[];
  extra?: object[];
  dateModified: string;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        "@id": url + "#page",
        url,
        name,
        description,
        inLanguage: "fr",
        isPartOf: { "@type": "WebSite", name: "PRECONIA", url: "https://preconia.fr" },
        audience: { "@type": "MedicalAudience", audienceType: "Médecins MPR, kinésithérapeutes, ergothérapeutes, infirmiers, gériatres, neurologues" },
        lastReviewed: dateModified,
        dateModified,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
      },
      ...extra,
    ],
  };
}
