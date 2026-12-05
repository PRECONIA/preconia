/* Pied de page commun à tout le site — bande sombre pleine largeur, comme la barre des modules
   (BarreModules) : marque et Instagram, les fonctionnalités de chaque module, puis les pages
   institutionnelles (contact, données personnelles, mentions légales). Le nom de l'éditeur n'y figure
   qu'en filigrane, dans la ligne du bas. Rendu serveur, posé une
   seule fois dans app/layout.tsx : il est donc identique sur toutes les pages. Masqué pendant le
   parcours guidé VPH (pc-hide-in-walk), comme le reste du contenu éditorial de /preconia. */

import Link from "next/link";
import { Logo } from "@/components/preconia/Logo";
import { DEPOT_GITHUB, INSTAGRAM, NOM_EDITEUR } from "@/lib/editeur";

type Lien = { href: string; label: string };

const MODULES: {
  nom: string;
  href: string;
  logo: "petrol" | "navy" | "violet" | "ambre";
  accent: string;
  liens: Lien[];
}[] = [
  {
    nom: "Prescription VPH",
    href: "/preconia",
    logo: "petrol",
    accent: "#f97316",
    liens: [
      { href: "/preconia#preconisation", label: "Parcours guidé de préconisation" },
      { href: "/preconia#recherche-lppr", label: "Recherche LPPR" },
      { href: "/preconia#cumul", label: "Évaluation de cumul" },
      { href: "/preconia#recherche-vph", label: "Recherche VPH" },
      { href: "/preconia#specificites-prescription", label: "Spécificités de prescription" },
      { href: "/nomenclature-vph-2025", label: "Guide de la nomenclature 2025" },
      { href: "/prescription-fauteuil-roulant", label: "Guide de prescription" },
      { href: "/prescription-fauteuil-roulant#documents", label: "Fiches officielles à remplir" },
    ],
  },
  {
    nom: "Aide au codage",
    href: "/aide-codage",
    logo: "navy",
    accent: "#38bdf8",
    liens: [
      { href: "/aide-codage", label: "Recherche toutes nomenclatures" },
      { href: "/aide-codage/cim-10", label: "CIM-10 (diagnostics)" },
      { href: "/aide-codage/ccam", label: "CCAM (actes médicaux)" },
      { href: "/aide-codage/ngap", label: "NGAP (actes et cotations)" },
      { href: "/aide-codage/lpp", label: "LPP (dispositifs et prestations)" },
    ],
  },
  {
    nom: "Aide au codage CSAR",
    href: "/aide-codage-csar",
    logo: "violet",
    accent: "#c084fc",
    liens: [
      { href: "/aide-codage-csar#moteur", label: "Rechercher un acte" },
      { href: "/aide-codage-csar#transcodage", label: "Transcodage CSARR → CSAR" },
      { href: "/aide-codage-csar/correspondance-csarr-csar", label: "Table de correspondance" },
      { href: "/aide-codage-csar#chapitres", label: "Les 146 actes" },
      { href: "/aide-codage-csar#modulateurs", label: "Modulateurs" },
    ],
  },
  {
    nom: "Scores et échelles",
    href: "/scores",
    logo: "ambre",
    accent: "#fbbf24",
    liens: [
      { href: "/scores#moteur", label: "Rechercher un score" },
      { href: "/scores#themes", label: "Scores par thème" },
      { href: "/scores#bref", label: "Mode d'emploi" },
      { href: "/scores#faq", label: "Questions fréquentes" },
    ],
  },
];

const INSTITUTIONNEL: Lien[] = [
  { href: "/contact", label: "Nous contacter" },
  { href: "/donnees-personnelles", label: "Données personnelles (RGPD)" },
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/conformite", label: "Conformité & traçabilité" },
];

const lien = "text-white/65 underline-offset-2 transition-colors hover:text-white hover:underline";

function IconeInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PiedDePage() {
  const annee = new Date().getFullYear();
  return (
    <footer className="pc-hide-in-walk relative z-10 mt-6 bg-[#0b1623] text-white">
      {/* liseré aux couleurs des quatre modules */}
      <div aria-hidden className="flex h-[3px]">
        {MODULES.map((m) => (
          <span key={m.nom} className="flex-1" style={{ background: m.accent }} />
        ))}
      </div>

      <div className="mx-auto max-w-[1240px] px-5 pb-8 pt-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-8 lg:grid-cols-[1.5fr_repeat(3,1fr)] xl:grid-cols-[1.45fr_repeat(5,1fr)]">
          {/* Marque et Instagram */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/preconia" className="inline-flex items-center gap-2.5">
              <Logo className="h-9 w-9" />
              <span className="text-[19px] font-bold tracking-tight">
                PRECON<span className="text-[#5eead4]">IA</span>
              </span>
            </Link>
            <p className="mt-4 max-w-[34ch] text-[13.5px] leading-relaxed text-white/70">
              Aides gratuites à la prescription, au codage et aux scores en médecine physique et de
              réadaptation. Sans publicité, sans aucune donnée patient.
            </p>
            <a
              href={INSTAGRAM.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-white transition-colors hover:border-white/30 hover:bg-white/[0.09]"
            >
              <IconeInstagram className="h-6 w-6 shrink-0 text-[#f472b6]" />
              <span className="flex flex-col leading-tight">
                <span className="text-[13.5px] font-semibold">Suivre PRECONIA sur Instagram</span>
                <span className="mt-0.5 font-mono text-[12px] text-white/55">{INSTAGRAM.compte}</span>
              </span>
            </a>
          </div>

          {/* Fonctionnalités de chaque module */}
          {MODULES.map((m) => (
            <nav key={m.nom} aria-label={`${m.nom} : fonctionnalités`}>
              <Link href={m.href} className="group inline-flex items-center gap-2">
                <Logo variant={m.logo} className="h-6 w-6 shrink-0" />
                <span className="text-[14px] font-semibold text-white group-hover:underline">{m.nom}</span>
              </Link>
              <span aria-hidden className="mt-2 block h-[2px] w-8 rounded-full" style={{ background: m.accent }} />
              <ul className="mt-3.5 space-y-2 text-[13px]">
                {m.liens.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={lien}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Pages institutionnelles */}
          <nav aria-label="PRECONIA : informations">
            <div className="text-[14px] font-semibold text-white">PRECONIA</div>
            <span aria-hidden className="mt-2 block h-[2px] w-8 rounded-full bg-white/40" />
            <ul className="mt-3.5 space-y-2 text-[13px]">
              {INSTITUTIONNEL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={lien}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={DEPOT_GITHUB} target="_blank" rel="noopener noreferrer" className={lien}>
                  Code source (GitHub) ↗
                </a>
              </li>
              <li>
                <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className={lien}>
                  Instagram ↗
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {annee} PRECONIA <span className="text-white/30">· {NOM_EDITEUR}</span> · Aides non
            opposables : seuls les textes officiels font foi. Aucune donnée patient n&apos;est
            enregistrée.
          </p>
          <ul className="flex shrink-0 flex-wrap gap-x-5 gap-y-1">
            <li>
              <Link href="/mentions-legales" className={lien}>
                Mentions légales
              </Link>
            </li>
            <li>
              <Link href="/donnees-personnelles" className={lien}>
                Données personnelles
              </Link>
            </li>
            <li>
              <Link href="/contact" className={lien}>
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
