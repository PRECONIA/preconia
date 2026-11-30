/* Accès aux fiches officielles VPH (évaluation des besoins, préconisation) en PDF remplissables :
   le document officiel, inchangé, avec des champs de formulaire ajoutés
   (scripts/fiches-remplissables.py). Il s'ouvre dans un nouvel onglet et se complète
   directement dans le navigateur, en parallèle du parcours guidé, puis s'enregistre ou s'imprime.
   L'identité du patient et du prescripteur n'est pas remplissable : elle se complète à la main
   après impression (avertissement affiché sur les boutons). */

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

/** `intro` remplace le paragraphe d'accueil (ex. rappel en fin de parcours). */
export function FichesARemplir({ className = "", intro }: { className?: string; intro?: React.ReactNode }) {
  return (
    <div className={`rounded-xl border border-petrol/25 bg-petrol-tint/35 p-3.5 ${className}`}>
      <p className="text-[12.5px] leading-relaxed text-ink">
        {intro ?? (
          <>
            <b>Fiches officielles à remplir.</b>{" "}Elles s&apos;ouvrent dans un nouvel onglet et se remplissent
            directement dans votre navigateur, en parallèle du parcours guidé : cochez les cases, complétez les
            champs cliniques, puis imprimez le document.
          </>
        )}
      </p>
      <p className="mt-2 flex gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[12px] leading-snug text-amber-900">
        <span aria-hidden className="font-bold">⚠</span>
        <span>
          <b>Aucune donnée d&apos;identification à l&apos;écran.</b>{" "}L&apos;identité du patient et du
          prescripteur, la date et la signature ne sont pas remplissables : complétez-les à la main, après
          impression.
        </span>
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {FICHES.map((f, i) => (
          <a
            key={f.href}
            href={f.href}
            target="_blank"
            rel="noopener"
            className="pc-btn-primary group relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-4 py-4 text-white shadow-[0_16px_32px_-14px_rgba(7,63,60,0.75)] ring-2 ring-petrol/25 ring-offset-2 ring-offset-white transition-transform hover:-translate-y-0.5"
          >
            {/* numéro d'étape */}
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white font-mono text-[20px] font-bold text-petrol-deep shadow-sm">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/75">{f.etape}</span>
              <span className="mt-0.5 block text-[15.5px] font-bold">{f.titre}</span>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-2 py-0.5 text-[10.5px] font-semibold text-white">
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 20h4L19 9l-4-4L4 16z" />
                </svg>
                PDF à remplir
              </span>
              <span className="mt-1.5 block text-[11px] font-medium leading-snug text-amber-100">
                ⚠ Identité patient et prescripteur : à la main, après impression
              </span>
            </span>
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </a>
        ))}
      </div>
    </div>
  );
}
