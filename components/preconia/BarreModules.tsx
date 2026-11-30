/* Barre des modules PRECONIA, tout en haut de chaque page, au-dessus de la barre d'ancrage
   de la partie : Prescription VPH · Aide au codage · Aide au codage CSAR · Scores, module courant souligné
   de sa couleur d'accent. Bande sombre neutre, commune aux trois parties ; elle défile avec la
   page (la barre d'ancrage, elle, reste fixée). Rendu serveur. */

import Link from "next/link";
import { Logo } from "@/components/preconia/Logo";

export type ModuleId = "vph" | "codage" | "csar" | "scores";

const MODULES: {
  id: ModuleId;
  href: string;
  nom: string;
  court: string;
  logo: "petrol" | "navy" | "violet" | "ambre";
  accent: string;
}[] = [
  { id: "vph", href: "/preconia", nom: "Prescription VPH", court: "VPH", logo: "petrol", accent: "#f97316" },
  { id: "codage", href: "/aide-codage", nom: "Aide au codage", court: "Codage", logo: "navy", accent: "#38bdf8" },
  { id: "csar", href: "/aide-codage-csar", nom: "Aide au codage CSAR", court: "CSAR", logo: "violet", accent: "#c084fc" },
  // module en construction (accès réservé, voir proxy.ts) : affiché seulement à l'intérieur du module
  { id: "scores", href: "/scores", nom: "Scores et échelles", court: "Scores", logo: "ambre", accent: "#fbbf24" },
];

export function BarreModules({ courant }: { courant?: ModuleId }) {
  return (
    <nav aria-label="Modules PRECONIA" className="relative z-[51] bg-[#0b1623] text-white">
      <div className="mx-auto flex max-w-[1240px] items-center gap-1 overflow-x-auto px-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="mr-3 hidden shrink-0 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-white/50 md:inline">
          Modules PRECONIA
        </span>
        {MODULES.filter((m) => m.id !== "scores" || courant === "scores").map((m) => {
          const actif = m.id === courant;
          return (
            <Link
              key={m.id}
              href={m.href}
              aria-current={actif ? "page" : undefined}
              className={`relative flex shrink-0 items-center gap-2.5 rounded-lg px-4 py-3 text-[15px] font-semibold transition-colors ${
                actif ? "text-white" : "text-white/65 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <Logo variant={m.logo} className="h-7 w-7 shrink-0" />
              <span className="hidden whitespace-nowrap sm:inline">{m.nom}</span>
              <span className="whitespace-nowrap sm:hidden">{m.court}</span>
              {actif && (
                <span
                  aria-hidden
                  className="absolute inset-x-3 bottom-0 h-[3px] rounded-full"
                  style={{ background: m.accent }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
