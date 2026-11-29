"use client";

/* Catalogue filtrable de PRECONIA Scores : recherche plein texte (nom, sigle) et filtre par
   domaine. Les instruments en préparation sont listés sans lien. */

import Link from "next/link";
import { useMemo, useState } from "react";
import type { DomaineId, EntreeCatalogue } from "@/lib/scores/types";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const BADGE: Record<EntreeCatalogue["statut"], { l: string; c: string }> = {
  complet: { l: "Items détaillés", c: "bg-[#78350f] text-white" },
  saisie: { l: "Saisie des cotations", c: "bg-[#fef3c7] text-[#78350f] ring-1 ring-[#f59e0b]/40" },
  preparation: { l: "En préparation", c: "bg-black/[0.04] text-ink-soft" },
};

export function ScoresCatalogue({
  entrees,
  domaines,
}: {
  entrees: EntreeCatalogue[];
  domaines: { id: DomaineId; nom: string; court: string }[];
}) {
  const [q, setQ] = useState("");
  const [dom, setDom] = useState<DomaineId | "tous">("tous");
  const filtre = useMemo(() => {
    const t = norm(q.trim());
    return entrees.filter(
      (e) => (dom === "tous" || e.domaine === dom) && (!t || norm(`${e.nom} ${e.sigle ?? ""} ${e.slug.replace(/-/g, " ")}`).includes(t)),
    );
  }, [entrees, q, dom]);
  const parDomaine = domaines.map((d) => ({ d, items: filtre.filter((e) => e.domaine === d.id) })).filter((g) => g.items.length);

  return (
    <div>
      <div className="sc-panel p-3 sm:p-4">
        <label htmlFor="sc-q" className="sr-only">
          Rechercher une échelle, un score ou un test
        </label>
        <input
          id="sc-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher : Barthel, NIHSS, KOOS, douleur neuropathique, équilibre…"
          autoComplete="off"
          className="sc-search px-4 py-3.5 text-[15.5px]"
        />
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par domaine">
          {[{ id: "tous" as const, nom: "Tous les domaines" }, ...domaines].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDom(d.id)}
              aria-pressed={dom === d.id}
              className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                dom === d.id ? "bg-[#78350f] text-white" : "bg-white/80 text-[#78350f] ring-1 ring-[#b45309]/25 hover:bg-[#fffbeb]"
              }`}
            >
              {d.nom}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-[12.5px] text-ink-soft" aria-live="polite">
        {filtre.length} instrument{filtre.length > 1 ? "s" : ""}
        {q ? ` pour « ${q} »` : ""}
      </p>

      {parDomaine.map(({ d, items }) => (
        <section key={d.id} id={`domaine-${d.id}`} className="mt-6 scroll-mt-28">
          <h3 className="flex items-baseline gap-3 text-[17px] font-bold tracking-tight text-[#3b1a05]">
            {d.nom}
            <span className="font-mono text-[11px] font-semibold text-[#b45309]">{items.length}</span>
          </h3>
          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((e) => {
              const contenu = (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[14px] font-semibold leading-snug text-[#2a1404]">{e.nom}</span>
                    {e.sigle && !e.nom.includes(e.sigle) && (
                      <span className="shrink-0 rounded bg-[#fef3c7] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#78350f]">{e.sigle}</span>
                    )}
                  </div>
                  <span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${BADGE[e.statut].c}`}>{BADGE[e.statut].l}</span>
                </>
              );
              return (
                <li key={e.slug}>
                  {e.statut === "preparation" ? (
                    <div className="h-full rounded-2xl border border-dashed border-[#78350f]/20 bg-white/50 px-4 py-3 opacity-75">{contenu}</div>
                  ) : (
                    <Link
                      href={`/scores/${e.slug}`}
                      className="block h-full rounded-2xl border border-[#78350f]/12 bg-white/85 px-4 py-3 shadow-[0_10px_26px_-18px_rgba(120,53,15,0.55)] transition-[transform,border-color] hover:-translate-y-0.5 hover:border-[#d97706]/60"
                    >
                      {contenu}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
