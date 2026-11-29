/* Encart signature — à l'origine du projet. Même contenu d'identité que l'encart de la page
   PRECONIA (components/preconia/SeoContent.tsx), décliné aux couleurs de chaque partie :
   « navy » pour l'Aide au codage, « violet » pour l'Aide au codage CSAR. Rendu serveur. */

const THEMES = {
  navy: { panel: "cc-panel", bar: "from-[#1d4e7c] to-[#0c2740]", kicker: "text-[#0ea5e9]", name: "text-[#0c2740]" },
  violet: { panel: "cs-panel", bar: "from-[#6d28d9] to-[#2e1065]", kicker: "text-[#7c3aed]", name: "text-[#2e1065]" },
  ambre: { panel: "sc-panel", bar: "from-[#b45309] to-[#3b1a05]", kicker: "text-[#b45309]", name: "text-[#3b1a05]" },
} as const;

export function SignatureEncart({
  theme,
  children,
  className = "",
}: {
  theme: keyof typeof THEMES;
  /** phrase de présentation propre à la partie */
  children: React.ReactNode;
  className?: string;
}) {
  const t = THEMES[theme];
  return (
    <div className={`mx-auto mt-10 w-full max-w-[640px] overflow-hidden ${t.panel} ${className}`}>
      <div className={`h-[3px] bg-gradient-to-r ${t.bar}`} />
      <div className="px-6 py-5 text-center">
        <div className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${t.kicker}`}>Développement</div>
        <div className={`mt-1.5 text-base font-bold tracking-tight ${t.name}`}>Dr Thomas BREDEL</div>
        <div className="mt-0.5 text-sm text-ink-soft">Médecine Physique et de Réadaptation — Rouen</div>
        <p className="mx-auto mt-2 max-w-[52ch] text-xs leading-relaxed text-ink-soft/80">{children}</p>
      </div>
    </div>
  );
}

/** Auteur (JSON-LD schema.org), identique à celui de la page PRECONIA. */
export const AUTEUR_JSONLD = {
  "@type": "Person",
  honorificPrefix: "Dr",
  name: "Thomas Bredel",
  jobTitle: "Médecin spécialiste en Médecine Physique et de Réadaptation",
  address: { "@type": "PostalAddress", addressLocality: "Rouen", addressCountry: "FR" },
};
