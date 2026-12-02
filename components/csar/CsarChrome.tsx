/* Ossature de PRECONIA Aide au codage CSAR : barre supérieure (marque, volet passerelle vers
   l'Aide au codage et la préconisation VPH, ancres), fil d'Ariane, cartes de contenu et
   JSON-LD. Thème violet propre au CSAR (.cs-*), distinct du bleu marine de l'Aide au codage.
   Rendu serveur. */

import Link from "next/link";
import { Logo } from "@/components/preconia/Logo";
import { BarreModules } from "@/components/preconia/BarreModules";
import { CsarDemo } from "@/components/csar/CsarDemo";
import { SignatureEncart } from "@/components/preconia/SignatureEncart";
import { CodageFavoris } from "@/components/preconia/CodageFavoris";

export const CSAR_URL = "https://preconia.fr/aide-codage-csar";
export const VIOLET = "#7c3aed"; // accent CSAR (le thème complet est dans app/globals.css, préfixe .cs-*)

/* `court` : libellé de la barre desktop sous 1280 px (la barre tient sur une ligne avec le volet
   Favoris) ; le libellé complet s'affiche au-delà et dans la rangée mobile. */
const NAV: { href: string; label: string; court?: string }[] = [
  { href: "/aide-codage-csar#moteur", label: "Rechercher" },
  { href: "/aide-codage-csar#transcodage", label: "CSARR → CSAR" },
  { href: "/aide-codage-csar#chapitres", label: "Les 146 actes" },
  { href: "/aide-codage-csar/correspondance-csarr-csar", label: "Table de correspondance", court: "Correspondance" },
  { href: "/aide-codage-csar#modulateurs", label: "Modulateurs" },
];

export function CsarHeader() {
  return (
    <>
    <BarreModules courant="csar" />
    {/* invitation à la démonstration ; la mascotte de contact suit, une fois l'invitation fermée */}
    <CsarDemo />
    <header className="cs-header">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-5 py-4 xl:gap-5">
        <div className="group relative shrink-0">
          <Link href="/aide-codage-csar" className="flex items-center gap-2.5">
            <Logo variant="violet" className="h-11 w-11 drop-shadow-sm" />
            <span className="leading-none">
              <span className="block text-[17px] font-bold tracking-tight text-[#2e1065]">
                PRECONIA{" "}<span className="hidden text-[#a855f7] xl:inline">Aide au codage </span>
                <span style={{ color: VIOLET }}>CSAR</span>
              </span>
              <span className="mt-0.5 hidden text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#5b21b6] sm:block">
                Actes de réadaptation · SMR
              </span>
            </span>
          </Link>
          {/* volet passerelle (survol / focus) vers les deux autres parties */}
          <div className="invisible absolute left-0 top-full z-50 -translate-y-2 pt-[22px] opacity-0 transition-all duration-200 ease-out group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
            <div className="flex w-72 flex-col gap-2">
              <Link
                href="/aide-codage"
                className="flex items-center gap-3 rounded-2xl border border-[#38bdf8]/40 bg-white/90 px-4 py-3 shadow-[0_18px_44px_-18px_rgba(12,42,68,0.5)] backdrop-blur-xl transition-transform hover:-translate-y-0.5"
              >
                <Logo variant="navy" className="h-10 w-10 shrink-0" />
                <span className="leading-tight">
                  <span className="block text-[14.5px] font-bold tracking-tight text-[#0c2740]">
                    PRECONIA <span className="text-[#0ea5e9]">Aide au codage</span>
                  </span>
                  <span className="mt-0.5 block text-[11px] text-ink-soft">CIM-10 · CCAM · NGAP · LPP — ouvrir ↗</span>
                </span>
              </Link>
              <Link
                href="/preconia"
                className="flex items-center gap-3 rounded-2xl border border-petrol/30 bg-white/90 px-4 py-3 shadow-[0_18px_44px_-18px_rgba(7,63,60,0.5)] backdrop-blur-xl transition-transform hover:-translate-y-0.5"
              >
                <Logo className="h-10 w-10 shrink-0" />
                <span className="leading-tight">
                  <span className="block text-[14.5px] font-bold tracking-tight text-ink">
                    PRECON<span className="text-petrol">IA</span>{" "}
                    <span className="text-orange-500">VPH</span>
                  </span>
                  <span className="mt-0.5 block text-[11px] text-ink-soft">Aide à la préconisation VPH — ouvrir ↗</span>
                </span>
              </Link>
              <Link
                href="/scores"
                className="flex items-center gap-3 rounded-2xl border border-[#d97706]/40 bg-white/90 px-4 py-3 shadow-[0_18px_44px_-18px_rgba(120,53,15,0.45)] backdrop-blur-xl transition-transform hover:-translate-y-0.5"
              >
                <Logo variant="ambre" className="h-10 w-10 shrink-0" />
                <span className="leading-tight">
                  <span className="block text-[14.5px] font-bold tracking-tight text-[#3b1a05]">
                    PRECONIA{" "}<span className="text-[#b45309]">Scores</span>
                  </span>
                  <span className="mt-0.5 block text-[11px] text-ink-soft">Échelles et tests cliniques à calculer — ouvrir ↗</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
        <nav aria-label="Sections CSAR" className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {NAV.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-2.5 text-[13.5px] font-semibold transition-colors xl:px-3.5 ${
                l.href.endsWith("#transcodage")
                  ? "bg-[#f3e8ff] text-[#5b21b6] ring-1 ring-[#a855f7]/40 hover:bg-[#5b21b6] hover:text-white"
                  : "text-ink-soft hover:bg-[#5b21b6] hover:text-white"
              }`}
              title={l.court ? l.label : undefined}
            >
              {l.court ? (
                <>
                  <span className="xl:hidden">{l.court}</span>
                  <span className="hidden xl:inline">{l.label}</span>
                </>
              ) : (
                l.label
              )}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {/* codes épinglés (CSAR, CIM-10, CCAM, LPP) — même liste que l'aide au codage */}
          <div className="hidden md:block">
            <CodageFavoris theme="violet" />
          </div>
          <Link
            href="/contact"
            className="cs-btn inline-flex shrink-0 items-center rounded-xl px-5 py-3 text-[13.5px] font-semibold text-white"
          >
            Contact
          </Link>
        </div>
      </div>
      <nav
        aria-label="Sections CSAR"
        className="flex gap-1 overflow-x-auto px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
      >
        {NAV.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`shrink-0 rounded-lg px-3.5 py-2 text-[13px] font-semibold ${
              l.href.endsWith("#transcodage")
                ? "bg-[#f3e8ff] text-[#5b21b6] ring-1 ring-[#a855f7]/40"
                : "text-ink-soft hover:bg-[#5b21b6] hover:text-white"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
    </>
  );
}

export function CsarBreadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="mb-4 text-[12px] text-ink-soft">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5 text-ink-soft/50">/</span>}
          {it.href ? (
            <Link href={it.href} className="underline-offset-2 hover:text-[#2e1065] hover:underline">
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

/** Carte de contenu (verre, liseré marine → violet). */
export function CarteCsar({ children, id, className = "" }: { children: React.ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={`mt-5 scroll-mt-28 overflow-hidden cs-panel ${className}`}>
      <div className="h-[3px] bg-gradient-to-r from-[#5b21b6] via-[#2e1065] to-[#7c3aed]" />
      <div className="px-5 py-6 sm:px-6">{children}</div>
    </section>
  );
}

/** Pastille de code CSAR (monospace : la typographie porte l'information). */
export function CodeCsar({ code, className = "" }: { code: string; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded bg-[#ede9fe] px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#4c1d95] ${className}`}
    >
      {code}
    </span>
  );
}

export function CsarFooter({ version }: { version: string }) {
  return (
    <>
      <SignatureEncart theme="violet">
        PRECONIA Aide au codage CSAR est conçu et développé pour accompagner les professionnels de
        la réadaptation dans le passage du CSARR au CSAR.
      </SignatureEncart>
      <p className="mx-auto mt-6 max-w-[72ch] text-center text-[11px] leading-relaxed text-ink-soft/70" lang="fr">
      Aide au codage à destination des professionnels de la réadaptation — indicative et non
      opposable. Seul le guide officiel de l&apos;ATIH fait foi ({version} ;{" "}
      <a
        href="https://www.atih.sante.fr/nomenclatures-de-recueil-de-linformation/presentation"
        className="underline underline-offset-2"
        rel="noopener"
      >
        atih.sante.fr
      </a>
      ). Aucune donnée patient n&apos;est saisie ni conservée.
      </p>
    </>
  );
}

/** JSON-LD commun : page + fil d'Ariane (+ FAQ et éléments supplémentaires). */
export function csarJsonLd({
  url,
  name,
  description,
  crumbs,
  faq,
  extra = [],
}: {
  url: string;
  name: string;
  description: string;
  crumbs: { name: string; url: string }[];
  faq?: { q: string; a: string }[];
  extra?: object[];
}) {
  const graph: object[] = [
    {
      "@type": "MedicalWebPage",
      "@id": url + "#page",
      url,
      name,
      description,
      inLanguage: "fr",
      isPartOf: { "@type": "WebSite", name: "PRECONIA", url: "https://preconia.fr" },
      audience: {
        "@type": "MedicalAudience",
        audienceType:
          "Professionnels de la réadaptation (masseurs-kinésithérapeutes, ergothérapeutes, orthophonistes, psychomotriciens, neuropsychologues, enseignants en APA, diététiciens), médecins MPR et DIM des établissements SMR",
      },
      lastReviewed: "2026-11-28",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    },
    ...extra,
  ];
  if (faq?.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}
