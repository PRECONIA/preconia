/* Accès aux fiches officielles VPH (évaluation des besoins, préconisation) en PDF remplissables :
   le document officiel, inchangé, avec des champs de formulaire ajoutés
   (scripts/fiches-remplissables.py). Il s'ouvre dans un nouvel onglet et se complète
   directement dans le navigateur, en parallèle du parcours guidé, puis s'enregistre ou s'imprime. */

const FICHES = [
  {
    href: "/docs/Fiche-evaluation-des-besoins-VPH.pdf",
    etape: "Étape 1",
    titre: "Fiche d'évaluation des besoins",
  },
  {
    href: "/docs/Fiche-de-preconisation-VPH.pdf",
    etape: "Étape 2",
    titre: "Fiche de préconisation",
  },
];

export function FichesARemplir({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-xl border border-petrol/25 bg-petrol-tint/35 p-3.5 ${className}`}>
      <p className="text-[12.5px] leading-relaxed text-ink">
        <b>Fiches officielles à remplir.</b>{" "}Elles s&apos;ouvrent dans un nouvel onglet et se remplissent
        directement dans votre navigateur, en parallèle du parcours guidé : cochez les cases, complétez les
        champs, puis enregistrez ou imprimez le document.
      </p>
      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
        {FICHES.map((f) => (
          <a
            key={f.href}
            href={f.href}
            target="_blank"
            rel="noopener"
            className="group flex items-center gap-3 rounded-lg border border-line bg-white px-3.5 py-2.5 transition-colors hover:border-petrol hover:bg-white"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-petrol" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 3h7l4 4v14H7z" />
              <path d="M14 3v4h4" />
              <path d="M9.5 12.5l1.5 1.5 3-3" />
              <path d="M9.5 17.5h5" />
            </svg>
            <span className="min-w-0 leading-tight">
              <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-petrol">{f.etape}</span>
              <span className="block text-[13.5px] font-semibold text-ink group-hover:text-petrol-deep">
                {f.titre} <span className="text-petrol">↗</span>
              </span>
              <span className="block text-[11px] text-ink-soft">PDF à remplir</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
