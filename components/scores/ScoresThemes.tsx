"use client";

/* Grille des thèmes de PRECONIA Scores : une grosse tuile par thème, à sa couleur ; un clic
   déplie sous la grille la liste des instruments du thème. Toutes les listes sont présentes dans
   le HTML (masquées sauf la sélection) : les liens vers les fiches restent explorables. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COULEURS_THEMES } from "@/lib/scores/themes";
import type { DomaineId } from "@/lib/scores/types";

export type ThemeGrille = {
  id: DomaineId;
  nom: string;
  court: string;
  items: { slug: string; nom: string; sigle?: string; duree?: string; resume: string }[];
};

export function ScoresThemes({ themes }: { themes: ThemeGrille[] }) {
  const [actif, setActif] = useState<DomaineId | null>(null);
  const panneau = useRef<HTMLDivElement>(null);

  // thème demandé par l'adresse (#domaine-genou), ex. depuis le fil d'Ariane d'une fiche
  useEffect(() => {
    const id = window.location.hash.replace("#domaine-", "") as DomaineId;
    if (!themes.some((t) => t.id === id)) return;
    const t = window.setTimeout(() => setActif(id), 0);
    return () => window.clearTimeout(t);
  }, [themes]);

  const choisir = (id: DomaineId) => {
    const suivant = actif === id ? null : id;
    setActif(suivant);
    if (suivant) {
      window.history.replaceState(null, "", `#domaine-${suivant}`);
      window.setTimeout(() => panneau.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" role="group" aria-label="Thèmes">
        {themes.map((t) => {
          const c = COULEURS_THEMES[t.id];
          const sel = actif === t.id;
          return (
            <button
              key={t.id}
              id={`domaine-${t.id}`}
              type="button"
              onClick={() => choisir(t.id)}
              aria-pressed={sel}
              aria-controls={`theme-${t.id}`}
              className={`group relative flex min-h-[138px] scroll-mt-28 flex-col overflow-hidden rounded-2xl p-4 text-left text-white transition-[transform,box-shadow,opacity] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 ${
                actif && !sel ? "opacity-75 hover:opacity-100" : ""
              }`}
              style={{
                background: `linear-gradient(140deg, ${c.de}, ${c.a})`,
                boxShadow: sel ? `0 0 0 3px #fff, 0 0 0 6px ${c.de}, 0 20px 40px -18px ${c.a}` : `0 14px 30px -18px ${c.a}`,
              }}
            >
              {/* sigle décoratif en filigrane */}
              <span aria-hidden className="pointer-events-none absolute -bottom-3 -right-1 select-none font-mono text-[46px] font-bold leading-none text-white/[0.13]">
                {t.items[0]?.sigle ?? t.nom.slice(0, 3)}
              </span>
              <span className="relative text-[16.5px] font-bold leading-tight tracking-tight">{t.nom}</span>
              <span className="relative mt-1.5 text-[12px] leading-snug text-white/80">{t.court}</span>
              <span className="relative mt-auto flex items-center justify-between pt-3">
                <span className="rounded-full bg-white/18 px-2.5 py-0.5 font-mono text-[11.5px] font-semibold ring-1 ring-white/25">
                  {t.items.length}{" "}instrument{t.items.length > 1 ? "s" : ""}
                </span>
                <span aria-hidden className={`text-[16px] transition-transform ${sel ? "rotate-90" : "group-hover:translate-x-0.5"}`}>
                  →
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div ref={panneau} className="scroll-mt-28">
        {themes.map((t) => {
          const c = COULEURS_THEMES[t.id];
          return (
            <section
              key={t.id}
              id={`theme-${t.id}`}
              hidden={actif !== t.id}
              aria-label={`Instruments : ${t.nom}`}
              className="mt-5 overflow-clip rounded-2xl bg-white/90 ring-1 ring-black/5"
              style={{ boxShadow: `0 20px 44px -22px ${c.a}` }}
            >
              <div className="flex items-center justify-between gap-3 px-5 py-3.5 text-white" style={{ background: `linear-gradient(120deg, ${c.a}, ${c.de})` }}>
                <h3 className="text-[16px] font-semibold tracking-tight">
                  {t.nom}
                  <span className="ml-2 font-mono text-[12px] font-normal text-white/75">
                    {t.items.length}{" "}instrument{t.items.length > 1 ? "s" : ""}
                  </span>
                </h3>
                <button type="button" onClick={() => setActif(null)} aria-label="Fermer le thème" className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-[18px] leading-none hover:bg-white/25">
                  ×
                </button>
              </div>
              <ul className="grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {t.items.map((e) => (
                  <li key={e.slug}>
                    <Link
                      href={`/scores/${e.slug}`}
                      className="group/c flex h-full flex-col rounded-xl border bg-white p-3.5 transition-[transform,border-color] hover:-translate-y-0.5"
                      style={{ borderColor: `${c.de}33` }}
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[12px] font-semibold" style={{ background: c.clair, color: c.texte }}>
                          {e.sigle ?? "—"}
                        </span>
                        <span className="text-[14px] font-semibold leading-snug text-ink">{e.nom}</span>
                      </span>
                      <span className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-ink-soft">{e.resume}</span>
                      <span className="mt-auto flex items-center justify-between pt-2.5 text-[12px]">
                        <span className="text-ink-soft">{e.duree ?? ""}</span>
                        <span className="font-semibold" style={{ color: c.texte }}>
                          Remplir{" "}<span aria-hidden className="inline-block transition-transform group-hover/c:translate-x-0.5">→</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
