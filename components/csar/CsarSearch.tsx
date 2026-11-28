"use client";

/* Moteur de recherche CSAR (îlot client du hub /aide-codage-csar).
   Une barre unique : code CSAR, ancien code CSARR, code CIF, modulateur ou texte libre
   (thésaurus métier + fautes de frappe), filtres par objectif, chapitre, modalité collective
   et modulateur ; chaque résultat se déplie (définition, description, modulateurs, règles,
   anciens codes CSARR, compositeur de codage) ou ouvre sa fiche. Clic sur le code = copie.
   Clavier : « / » pour chercher, ↑ ↓ pour parcourir, Entrée pour déplier, Échap pour effacer. */

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { Objectif } from "@/lib/csar";
import { n, searchCsar, type CsarHit } from "@/lib/csarSearch";
import { CsarActBody } from "@/components/csar/CsarActBody";
import { CsarComposer } from "@/components/csar/CsarComposer";
import { copier, useCsar } from "@/components/csar/useCsar";

const EXEMPLES = [
  "rééducation de la marche",
  "ALR+073",
  "fausse route",
  "bilan fauteuil électrique",
  "07S",
  "balnéo",
  "b770",
  "synthèse",
];
const OBJ: { v: Objectif | null; label: string }[] = [
  { v: null, label: "Tous" },
  { v: "E", label: "Évaluations" },
  { v: "S", label: "Séances" },
  { v: "M", label: "Mises à disposition" },
  { v: "P", label: "Dossiers" },
];
const RAISON_STYLE: Record<string, string> = {
  thesaurus: "bg-[#ede9fe] text-[#5b21b6]",
  fuzzy: "bg-amber-tint text-amber",
  csarr: "bg-[#f1f5f9] text-[#334155]",
  csarrLabel: "bg-[#f1f5f9] text-[#334155]",
  partiel: "bg-amber-tint text-amber",
};
const RAISON_TEXTE: Record<string, string> = {
  definition: "trouvé dans la définition",
  description: "trouvé dans la description",
  cif: "fonction CIF",
  chapitre: "chapitre",
  modulateur: "modulateur / modalité",
};

/** Met en gras les mots du libellé qui correspondent à la recherche. */
function Surligne({ texte, termes }: { texte: string; termes: string[] }) {
  if (termes.length === 0) return <>{texte}</>;
  const parts = texte.split(/(\s+)/);
  return (
    <>
      {parts.map((p, i) => {
        const w = n(p).replace(/[^a-z0-9-]/g, "");
        const hit = w.length >= 2 && termes.some((t) => w.includes(t) || (t.length >= 4 && w.length >= 4 && t.includes(w)));
        return hit ? (
          <mark key={i} className="rounded-sm bg-[#ede9fe] px-0.5 text-[#3b0764]">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        );
      })}
    </>
  );
}

export function CsarSearch() {
  const { data, error } = useCsar();
  const [q, setQ] = useState("");
  const [objectif, setObjectif] = useState<Objectif | null>(null);
  const [chapitre, setChapitre] = useState<string | null>(null);
  const [collective, setCollective] = useState(false);
  const [modulateur, setModulateur] = useState<string | null>(null);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [nav, setNav] = useState<{ cle: string; i: number }>({ cle: "", i: 0 });
  const [copie, setCopie] = useState<string | null>(null);
  const [exemple, setExemple] = useState(0);
  const dq = useDeferredValue(q);
  const input = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLUListElement>(null);

  // requête initiale depuis l'URL (?q=…) : liens partagés, recherche depuis Google.
  // Lue après l'hydratation (le rendu serveur ne connaît pas l'URL), hors du corps de l'effet.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("q");
    if (p) void Promise.resolve().then(() => setQ(p));
  }, []);
  // placeholder tournant
  useEffect(() => {
    const t = window.setInterval(() => setExemple((i) => (i + 1) % EXEMPLES.length), 2600);
    return () => window.clearInterval(t);
  }, []);
  // « / » place le curseur dans la recherche
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(el.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const filtres = { objectif, chapitre, collective, modulateur };
  const actifFiltre = !!(objectif || chapitre || collective || modulateur);
  const res = useMemo(
    () => (data ? searchCsar(data.index, dq, filtres, 146) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, dq, objectif, chapitre, collective, modulateur],
  );
  const montrer = dq.trim().length >= 2 || actifFiltre;
  const hits: CsarHit[] = montrer && res ? res.hits : [];
  const termes = useMemo(
    () => (res ? res.parsed.groupes.flatMap((g) => g.alts.map((a) => a.t)).filter((t) => t.length >= 2) : []),
    [res],
  );

  // ligne active au clavier : remise à zéro à chaque nouvelle recherche (dérivé, sans effet)
  const cle = JSON.stringify([dq, objectif, chapitre, collective, modulateur]);
  const actif = nav.cle === cle ? nav.i : 0;
  const setActif = (f: (i: number) => number) => setNav({ cle, i: f(actif) });

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setQ("");
      setOuvert(null);
    } else if (e.key === "ArrowDown" && hits.length) {
      e.preventDefault();
      setActif((i) => Math.min(i + 1, hits.length - 1));
    } else if (e.key === "ArrowUp" && hits.length) {
      e.preventDefault();
      setActif((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && hits[actif]) {
      e.preventDefault();
      const c = hits[actif].act.code;
      setOuvert((o) => (o === c ? null : c));
    }
  };
  useEffect(() => {
    liste.current?.querySelector<HTMLElement>(`[data-i="${actif}"]`)?.scrollIntoView({ block: "nearest" });
  }, [actif]);

  const chercheCode = (code: string) => {
    setQ(code);
    setOuvert(code);
    input.current?.focus();
  };

  const charge = !data && !error;
  return (
    <div className="mx-auto w-full max-w-[860px]">
      <div className="relative">
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7c3aed]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
        <input
          ref={input}
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOuvert(null);
          }}
          onKeyDown={onKey}
          placeholder={charge ? "Chargement du CSAR…" : `Code CSAR, ancien code CSARR ou mots-clés — ex. « ${EXEMPLES[exemple]} »`}
          aria-label="Rechercher un acte CSAR"
          aria-controls="csar-resultats"
          disabled={charge}
          className="cs-search py-4 pl-12 pr-14 text-[15px] text-ink disabled:opacity-70"
        />
        <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-[#5b21b6]/20 bg-white px-1.5 font-mono text-[11px] text-ink-soft sm:block">
          /
        </kbd>
      </div>

      {/* filtres */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-xl bg-white/70 p-1 ring-1 ring-[#5b21b6]/10" role="group" aria-label="Objectif de l'acte">
          {OBJ.map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={objectif === o.v}
              onClick={() => setObjectif(o.v)}
              className={`rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                objectif === o.v ? "bg-[#2e1065] text-white" : "text-ink-soft hover:bg-[#f3e8ff]"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <select
          value={chapitre ?? ""}
          onChange={(e) => setChapitre(e.target.value || null)}
          aria-label="Chapitre"
          className="max-w-full rounded-xl border border-[#5b21b6]/15 bg-white/80 px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-[#a855f7]"
        >
          <option value="">Tous les chapitres</option>
          {data?.base.chapitres.map(([c, l]) => (
            <option key={c} value={c}>
              {c} · {l}
            </option>
          ))}
        </select>
        <select
          value={modulateur ?? ""}
          onChange={(e) => setModulateur(e.target.value || null)}
          aria-label="Modulateur autorisé"
          className="max-w-full rounded-xl border border-[#5b21b6]/15 bg-white/80 px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-[#a855f7]"
        >
          <option value="">Tout modulateur</option>
          {data?.base.modulateurs.map((m) => (
            <option key={m.code} value={m.code}>
              {m.code} · {m.label}
            </option>
          ))}
        </select>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/70 px-2.5 py-1.5 text-[12.5px] text-ink ring-1 ring-[#5b21b6]/10">
          <input type="checkbox" checked={collective} onChange={(e) => setCollective(e.target.checked)} className="accent-[#7c3aed]" />
          Collectif possible
        </label>
        {(actifFiltre || q) && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setObjectif(null);
              setChapitre(null);
              setCollective(false);
              setModulateur(null);
              setOuvert(null);
            }}
            className="text-[12px] font-medium text-ink-soft underline-offset-2 hover:text-[#2e1065] hover:underline"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {error && (
        <p className="cs-panel mt-4 px-4 py-6 text-center text-sm text-ink-soft">
          La base CSAR n&apos;a pas pu être chargée. Rechargez la page.
        </p>
      )}

      {!montrer && data && (
        <p className="mt-4 text-center text-[13px] leading-relaxed text-ink-soft">
          {data.base.acts.length} actes · {data.base.csarr.length}{" "}anciens codes CSARR reliés · recherche
          instantanée, tolérante aux fautes et au vocabulaire du terrain (« rééducation », « kiné »,
          « fausse route », « balnéo »…).
        </p>
      )}

      {montrer && res && (
        <div className="mt-4" aria-live="polite">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 px-1">
            <span className="text-xs font-semibold text-[#2e1065]">
              {res.partiel ? "Correspondances partielles" : "Résultats"}
              {res.parsed.csarr && (
                <span className="ml-2 font-normal text-ink-soft">
                  ancien code CSARR <b className="font-mono">{res.parsed.csarr}</b>
                </span>
              )}
            </span>
            <span className="rounded-full bg-[#ede9fe] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#4c1d95]">
              {res.total} acte{res.total > 1 ? "s" : ""}
            </span>
          </div>

          {hits.length === 0 ? (
            <div className="cs-panel px-4 py-8 text-center text-sm text-ink-soft">
              {res.parsed.csarr && !res.parsed.csarr.endsWith("+") ? (
                (() => {
                  const c = data!.base.csarr.find((x) => x.code === res.parsed.csarr);
                  return c && !c.csar ? (
                    <>
                      <b className="font-mono">{c.code}</b> ({c.label}) n&apos;a pas d&apos;équivalent CSAR : l&apos;acte
                      n&apos;a pas été retenu comme acte de réadaptation (guide ATIH, § 2.5).
                    </>
                  ) : (
                    <>Code CSARR inconnu de la table d&apos;aide au codage — vérifiez la saisie (format AAA+000).</>
                  );
                })()
              ) : (
                <>Aucun acte ne correspond. Essayez un terme plus court ou un ancien code CSARR.</>
              )}
            </div>
          ) : (
            <ul id="csar-resultats" ref={liste} className="cs-panel divide-y divide-line-soft overflow-hidden">
              {hits.map((h, i) => {
                const a = h.act;
                const open = ouvert === a.code;
                const raisons = h.reasons.filter((r) => r.kind !== "code" && r.kind !== "label");
                return (
                  <li key={a.code} data-i={i} className={i === actif ? "bg-[#f5f3ff]/60" : ""}>
                    <div className="flex items-start gap-3 px-3.5 py-3">
                      <button
                        type="button"
                        onClick={async () => {
                          if (await copier(a.code)) {
                            setCopie(a.code);
                            window.setTimeout(() => setCopie((c) => (c === a.code ? null : c)), 1400);
                          }
                        }}
                        title="Copier le code"
                        className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[12.5px] font-semibold transition-colors ${
                          copie === a.code ? "bg-[#4c1d95] text-white" : "bg-[#ede9fe] text-[#4c1d95] hover:bg-[#ddd6fe]"
                        }`}
                      >
                        {copie === a.code ? "✓ copié" : a.code}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOuvert(open ? null : a.code)}
                        aria-expanded={open}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="block text-[14px] leading-snug text-ink">
                          <Surligne texte={a.label} termes={termes} />
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                          <span>
                            {a.chapitre} · {a.chapitreLabel}
                          </span>
                          {a.collective && (
                            <span className="rounded bg-[#dcfce7] px-1.5 py-0.5 font-semibold text-[#166534]">Collectif</span>
                          )}
                          {a.modulateurs.includes("T0") && (
                            <span className="rounded bg-[#f3e8ff] px-1.5 py-0.5 font-semibold text-[#6b21a8]">Temps T0–T4</span>
                          )}
                          {raisons.map((r) => (
                            <span key={r.text} className={`rounded px-1.5 py-0.5 ${RAISON_STYLE[r.kind] ?? "bg-[#f1f5f9] text-[#334155]"}`}>
                              {RAISON_TEXTE[r.kind] ?? r.text}
                            </span>
                          ))}
                        </span>
                        {h.csarr.length > 0 && (
                          <span className="mt-1 block text-[11.5px] leading-snug text-ink-soft">
                            {h.csarr.map((c) => (
                              <span key={c.code} className="mr-2 inline">
                                <span className="font-mono font-semibold text-[#334155]">ex-{c.code}</span> {c.label}
                              </span>
                            )).slice(0, 2)}
                          </span>
                        )}
                      </button>
                      <span className="mt-0.5 shrink-0 text-[#5b21b6]/60" aria-hidden>
                        {open ? "▴" : "▾"}
                      </span>
                    </div>
                    {open && data && (
                      <div className="border-t border-line-soft bg-white/60 px-4 py-5 sm:px-5">
                        <CsarActBody
                          act={a}
                          base={data.base}
                          codeLink={(c) => (
                            <button
                              type="button"
                              onClick={() => chercheCode(c)}
                              className="shrink-0 rounded bg-[#ede9fe] px-1.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#4c1d95] hover:bg-[#ddd6fe]"
                            >
                              {c}
                            </button>
                          )}
                        />
                        <div className="mt-5">
                          <CsarComposer act={a} modulateurs={data.base.modulateurs} />
                        </div>
                        <div className="mt-4 text-right">
                          <Link
                            href={`/aide-codage-csar/${a.slug}`}
                            className="text-[12.5px] font-semibold text-[#5b21b6] underline-offset-2 hover:underline"
                          >
                            Fiche complète de l&apos;acte {a.code}{" "}→
                          </Link>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2 px-1 text-[11px] text-ink-soft/70">
            Cliquez un code pour le copier, un libellé pour déplier l&apos;acte · ↑ ↓ Entrée au clavier.
          </p>
        </div>
      )}
    </div>
  );
}
