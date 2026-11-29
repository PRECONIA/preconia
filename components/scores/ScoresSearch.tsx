"use client";

/* Moteur de recherche de PRECONIA Scores (îlot client du hub /scores), sur le modèle du moteur
   CSAR. Une barre unique : nom, sigle, pathologie, population ou mot-clé (sans accents ni
   majuscules, synonymes du terrain : AVC, SEP, LCA, BPCO…) ; filtres par thème et par mode de
   saisie. Chaque résultat se déplie et ouvre l'instrument sur place : on le remplit, le
   résultat s'affiche, on le copie ou on l'exporte (définition chargée à la demande).
   Clavier : « / » pour chercher, ↑ ↓ pour parcourir, Entrée pour déplier, Échap pour effacer. */

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ScoreForm } from "@/components/scores/ScoreForm";
import type { DomaineId, EntreeCatalogue, Score } from "@/lib/scores/types";

const EXEMPLES = ["Barthel", "douleur neuropathique", "équilibre personne âgée", "NIHSS", "ligament croisé", "MoCA", "spasticité", "test de marche", "épaule", "lombalgie"];

const STATUTS: { v: EntreeCatalogue["statut"] | null; label: string }[] = [
  { v: null, label: "Tous" },
  { v: "complet", label: "Items détaillés" },
  { v: "saisie", label: "Saisie des cotations" },
];

/** Vocabulaire du terrain : un terme de recherche couvre aussi ses équivalents. */
const SYNONYMES: Record<string, string[]> = {
  avc: ["avc", "accident vasculaire", "hemipleg", "stroke"],
  hemiplegie: ["hemipleg", "avc"],
  sep: ["sclerose en plaques", "sep"],
  lca: ["ligament croise", "lca", "acl"],
  bpco: ["bpco", "respiratoire", "dyspnee"],
  tc: ["traumatisme cranien", "lesion cerebrale", "coma"],
  chute: ["chut", "equilibre"],
  chutes: ["chut", "equilibre"],
  marche: ["marche", "deambul", "ambulation"],
  cognitif: ["cognit", "demence", "alzheimer"],
  memoire: ["cognit", "memoire"],
  depression: ["depress", "humeur"],
  anxiete: ["anxi", "humeur"],
  fatigue: ["fatigue", "epuisement"],
  dos: ["lomb", "rachis", "dos"],
  cou: ["cerv", "nuque"],
  main: ["main", "doigt", "dexterite", "poignet"],
  autonomie: ["autonomie", "independance", "dependance", "avq"],
  escarre: ["escarre"],
  personne: ["personne agee", "geriatr"],
  agee: ["agee", "geriatr"],
  kine: ["reeducation", "kine"],
  ergo: ["ergotherap", "occupationnel"],
  enfant: ["enfant", "pediatr"],
  reanimation: ["reanimation", "ventile"],
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

type Indexe = { e: EntreeCatalogue; sigle: string; nom: string; mots: string; texte: string; domaine: string };

function chercher(index: Indexe[], q: string) {
  const termes = norm(q)
    .split(/[^a-z0-9+-]+/)
    .filter((t) => t.length >= 2);
  if (!termes.length) return { termes, hits: [] as Indexe[] };
  const scores: [Indexe, number][] = [];
  for (const x of index) {
    let total = 0;
    let ok = true;
    for (const t of termes) {
      const alts = SYNONYMES[t] ?? [t];
      let s = 0;
      for (const a of alts) {
        if (x.sigle === a) s = Math.max(s, 120);
        else if (x.sigle.startsWith(a)) s = Math.max(s, 70);
        if (new RegExp(`(^|[^a-z0-9])${a.replace(/[+-]/g, "\\$&")}`).test(x.nom)) s = Math.max(s, 45);
        else if (x.nom.includes(a)) s = Math.max(s, 25);
        if (x.mots.includes(a)) s = Math.max(s, 20);
        if (x.domaine.includes(a)) s = Math.max(s, 12);
        if (x.texte.includes(a)) s = Math.max(s, 6);
      }
      if (!s) {
        ok = false;
        break;
      }
      total += s;
    }
    if (ok) scores.push([x, total + (x.e.statut === "preparation" ? -50 : 0)]);
  }
  scores.sort((a, b) => b[1] - a[1] || a[0].e.nom.localeCompare(b[0].e.nom, "fr"));
  return { termes, hits: scores.map((s) => s[0]) };
}

/** Met en évidence les mots du nom qui correspondent à la recherche. */
function Surligne({ texte, termes }: { texte: string; termes: string[] }) {
  if (!termes.length) return <>{texte}</>;
  return (
    <>
      {texte.split(/(\s+)/).map((p, i) => {
        const w = norm(p).replace(/[^a-z0-9+-]/g, "");
        const hit = w.length >= 2 && termes.some((t) => w.startsWith(t) || (t.length >= 4 && w.includes(t)));
        return hit ? (
          <mark key={i} className="rounded-sm bg-[#fef3c7] px-0.5 text-[#3b1a05]">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        );
      })}
    </>
  );
}

/* définitions chargées à la demande, partagées entre résultats */
const cache = new Map<string, Promise<Score>>();
function chargerDef(slug: string): Promise<Score> {
  let p = cache.get(slug);
  if (!p) {
    p = fetch(`/scores/donnees/${slug}`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Score>;
    });
    p.catch(() => cache.delete(slug));
    cache.set(slug, p);
  }
  return p;
}

function Deplie({ e }: { e: EntreeCatalogue }) {
  const [def, setDef] = useState<Score | null>(null);
  const [erreur, setErreur] = useState(false);
  useEffect(() => {
    let vivant = true;
    chargerDef(e.slug)
      .then((d) => vivant && setDef(d))
      .catch(() => vivant && setErreur(true));
    return () => {
      vivant = false;
    };
  }, [e.slug]);
  if (erreur) return <p className="text-center text-[13px] text-ink-soft">Chargement impossible : ouvrez la fiche de l&apos;instrument.</p>;
  if (!def) return <p className="py-6 text-center text-[13px] text-ink-soft">Chargement de l&apos;instrument…</p>;
  return (
    <>
      {def.mode === "saisie" && (
        <p className="mb-4 rounded-xl bg-[#fffbeb] px-4 py-3 text-[12.5px] leading-relaxed text-[#78350f] ring-1 ring-[#f59e0b]/30">
          <b>Saisie des cotations.</b>{" "}
          {def.licence}
        </p>
      )}
      <ScoreForm def={def} integre />
    </>
  );
}

export function ScoresSearch({ entrees, domaines }: { entrees: EntreeCatalogue[]; domaines: { id: DomaineId; nom: string }[] }) {
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);
  const [statut, setStatut] = useState<EntreeCatalogue["statut"] | null>(null);
  const [domaine, setDomaine] = useState<DomaineId | null>(null);
  const [tout, setTout] = useState(false);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [actif, setActif] = useState(-1);
  const [exemple, setExemple] = useState(0);
  const [limite, setLimite] = useState(40);
  const input = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLUListElement>(null);

  const nomDomaine = useMemo(() => new Map(domaines.map((d) => [d.id, d.nom])), [domaines]);
  const index = useMemo<Indexe[]>(
    () =>
      entrees.map((e) => ({
        e,
        sigle: norm(e.sigle ?? ""),
        nom: norm(e.nom),
        mots: norm((e.motsCles ?? []).join(" ")),
        texte: norm(`${e.resume ?? ""} ${e.population ?? ""}`),
        domaine: norm(nomDomaine.get(e.domaine) ?? ""),
      })),
    [entrees, nomDomaine],
  );

  // recherche transmise par l'adresse (?q=…), ex. depuis la fiche d'un instrument
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("q");
    if (!p) return;
    const t = window.setTimeout(() => setQ(p), 0); // après l'hydratation
    return () => window.clearTimeout(t);
  }, []);
  // placeholder tournant
  useEffect(() => {
    const t = window.setInterval(() => setExemple((i) => (i + 1) % EXEMPLES.length), 2600);
    return () => window.clearInterval(t);
  }, []);
  // « / » place le curseur dans la barre
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      const cible = ev.target as HTMLElement;
      if (ev.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName)) {
        ev.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const { termes, resultats } = useMemo(() => {
    const filtre = (x: Indexe) => (!statut || x.e.statut === statut) && (!domaine || x.e.domaine === domaine);
    if (dq.trim()) {
      const r = chercher(index, dq);
      return { termes: r.termes, resultats: r.hits.filter(filtre).map((x) => x.e) };
    }
    return { termes: [] as string[], resultats: index.filter(filtre).map((x) => x.e) };
  }, [index, dq, statut, domaine]);

  const montrer = !!dq.trim() || !!statut || !!domaine || tout;
  const visibles = resultats.slice(0, limite);
  const disponibles = entrees.filter((e) => e.statut !== "preparation").length;

  const onKey = (ev: React.KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "Escape") {
      setQ("");
      setOuvert(null);
      setActif(-1);
    } else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      const n = visibles.length;
      if (!n) return;
      const i = ev.key === "ArrowDown" ? (actif + 1) % n : (actif - 1 + n) % n;
      setActif(i);
      liste.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (ev.key === "Enter" && actif >= 0 && visibles[actif]) {
      const e = visibles[actif];
      if (e.statut !== "preparation") setOuvert(ouvert === e.slug ? null : e.slug);
    }
  };

  const reinit = () => {
    setQ("");
    setStatut(null);
    setDomaine(null);
    setTout(false);
    setOuvert(null);
    setActif(-1);
  };

  return (
    <div className="mx-auto w-full max-w-[980px]">
      <div className="relative">
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#b45309]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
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
            setActif(-1);
            setLimite(40);
          }}
          onKeyDown={onKey}
          placeholder={`Nom, sigle, pathologie ou mot-clé — ex. « ${EXEMPLES[exemple]} »`}
          aria-label="Rechercher une échelle, un score ou un test"
          aria-controls="scores-resultats"
          autoComplete="off"
          className="sc-search py-4 pl-12 pr-14 text-[15px] text-ink"
        />
        <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-[#92400e]/20 bg-white px-1.5 font-mono text-[11px] text-ink-soft sm:block">
          /
        </kbd>
      </div>

      {/* filtres */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-xl bg-white/70 p-1 ring-1 ring-[#92400e]/10" role="group" aria-label="Mode de saisie">
          {STATUTS.map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={statut === o.v}
              onClick={() => setStatut(o.v)}
              className={`rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-colors ${statut === o.v ? "bg-[#3b1a05] text-white" : "text-ink-soft hover:bg-[#fef3c7]"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <select
          value={domaine ?? ""}
          onChange={(e) => setDomaine((e.target.value || null) as DomaineId | null)}
          aria-label="Thème"
          className="max-w-full rounded-xl border border-[#92400e]/15 bg-white/80 px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-[#d97706]"
        >
          <option value="">Tous les thèmes</option>
          {domaines.map((d) => (
            <option key={d.id} value={d.id}>
              {d.nom} ({entrees.filter((e) => e.domaine === d.id && e.statut !== "preparation").length})
            </option>
          ))}
        </select>
        {montrer && (
          <button type="button" onClick={reinit} className="text-[12px] font-medium text-ink-soft underline-offset-2 hover:text-[#3b1a05] hover:underline">
            Réinitialiser
          </button>
        )}
      </div>

      {!montrer && (
        <div className="mt-5 text-center">
          <p className="text-[13px] leading-relaxed text-ink-soft">
            {disponibles}{" "}instruments · recherche instantanée, sans accents ni majuscules, avec le vocabulaire du terrain
            (« AVC », « SEP », « LCA », « chute », « personne âgée »…).
          </p>
          <button
            type="button"
            onClick={() => setTout(true)}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/85 px-4 py-2.5 text-[13.5px] font-semibold text-[#78350f] ring-1 ring-[#b45309]/30 transition-colors hover:bg-[#fffbeb]"
          >
            Afficher tout le catalogue <span aria-hidden>▾</span>
          </button>
        </div>
      )}

      {montrer && (
        <div className="mt-4" aria-live="polite">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 px-1">
            <span className="text-xs font-semibold text-[#3b1a05]">{dq.trim() ? "Résultats" : "Catalogue"}</span>
            <span className="rounded-full bg-[#fef3c7] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#78350f]">
              {resultats.length} instrument{resultats.length > 1 ? "s" : ""}
            </span>
          </div>

          {resultats.length === 0 ? (
            <div className="sc-panel px-4 py-8 text-center text-sm text-ink-soft">
              Aucun instrument ne correspond. Essayez un sigle (« TUG »), une pathologie (« AVC ») ou un terme plus court.
            </div>
          ) : (
            <ul id="scores-resultats" ref={liste} className="sc-panel divide-y divide-[#92400e]/10 overflow-clip">
              {visibles.map((e, i) => {
                const open = ouvert === e.slug;
                const prep = e.statut === "preparation";
                return (
                  <li key={e.slug} data-i={i} className={i === actif ? "bg-[#fffbeb]/70" : ""}>
                    <div className="flex items-start gap-3 px-3.5 py-3">
                      <span
                        className={`mt-0.5 min-w-[3.25rem] shrink-0 rounded px-1.5 py-0.5 text-center font-mono text-[12px] font-semibold ${
                          prep ? "bg-black/[0.04] text-ink-soft" : "bg-[#fef3c7] text-[#78350f]"
                        }`}
                      >
                        {e.sigle ?? "—"}
                      </span>
                      <button
                        type="button"
                        disabled={prep}
                        onClick={() => setOuvert(open ? null : e.slug)}
                        aria-expanded={prep ? undefined : open}
                        className="min-w-0 flex-1 text-left disabled:cursor-default"
                      >
                        <span className={`block text-[14px] leading-snug ${prep ? "text-ink-soft" : "text-ink"}`}>
                          <Surligne texte={e.nom} termes={termes} />
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                          <span>{nomDomaine.get(e.domaine)}</span>
                          {e.statut === "complet" && <span className="rounded bg-[#78350f] px-1.5 py-0.5 font-semibold text-white">Items détaillés</span>}
                          {e.statut === "saisie" && <span className="rounded bg-[#fef3c7] px-1.5 py-0.5 font-semibold text-[#78350f]">Saisie des cotations</span>}
                          {prep && <span className="rounded bg-black/[0.05] px-1.5 py-0.5 font-semibold">En préparation</span>}
                          {e.duree && <span>· {e.duree}</span>}
                        </span>
                      </button>
                      {!prep && (
                        <span className="mt-0.5 shrink-0 text-[#92400e]/60" aria-hidden>
                          {open ? "▴" : "▾"}
                        </span>
                      )}
                    </div>
                    {open && (
                      <div className="border-t border-[#92400e]/10 bg-white/60 px-4 py-5 sm:px-5">
                        {e.resume && <p className="mb-4 max-w-[80ch] text-[13.5px] leading-relaxed text-ink-soft">{e.resume}</p>}
                        <Deplie e={e} />
                        <div className="mt-4 text-right">
                          <Link href={`/scores/${e.slug}`} className="text-[12.5px] font-semibold text-[#92400e] underline-offset-2 hover:underline">
                            Fiche complète : interprétation et références{" "}→
                          </Link>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {resultats.length > visibles.length && (
            <div className="mt-3 text-center">
              <button type="button" onClick={() => setLimite((l) => l + 60)} className="rounded-xl bg-white/85 px-4 py-2 text-[13px] font-semibold text-[#78350f] ring-1 ring-[#b45309]/30 hover:bg-[#fffbeb]">
                Afficher {Math.min(60, resultats.length - visibles.length)}{" "}instruments de plus
              </button>
            </div>
          )}
          <p className="mt-2 px-1 text-[11px] text-ink-soft/70">
            Cliquez un instrument pour le remplir ici même · ↑ ↓ Entrée au clavier.
          </p>
        </div>
      )}
    </div>
  );
}
