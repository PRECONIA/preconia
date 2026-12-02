"use client";

/* Aide au codage LPP — recherche dans la Liste des produits et prestations remboursables
   (dispositifs médicaux). Base public/lpp.json (codes en vigueur, régénérée par
   scripts/extraire-lpp.py depuis les tables officielles de l'Assurance maladie) chargée à la
   demande puis indexée par tranches. Recherche multi-termes classée, frappe non bloquante,
   copie du code au clic, tarif de responsabilité, accord préalable, lien vers la page qui
   présente le code (fiche du Titre IV, page de famille ou de titre). */

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { FavStar, isFaved, toggleFav, useFavs } from "@/components/preconia/codageFavorites";
import { parTranches, useChargementDiffere } from "@/components/preconia/useChargementDiffere";
import { CHIFFRES_ROMAINS, construireArbre, hrefCode, tarifTexte, type ArbreLpp, type CodeLpp, type LppFile } from "@/lib/lppArbre";

const MAX_RESULTS = 60;

interface Prod {
  c: CodeLpp;
  famille: string;
  href: string;
  norm: string;
  /** synonymes VPH normalisés (Titre IV), pour favoriser une expression exacte */
  alias: string;
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae");
}

/** Synonymes des sigles de la nomenclature VPH (Titre IV), absents des désignations officielles :
 *  « VPH, ACHAT NEUF, FRM, MODULAIRE… » doit répondre à « fauteuil roulant manuel ». */
const ALIAS_VPH: [RegExp, string][] = [
  [/\bV[PH]{2}\b/, "fauteuil roulant vehicule handicape"],
  [/\bFMP\b/, "fauteuil roulant manuel pliant non modulaire"],
  [/\bFMPR\b/, "fauteuil roulant manuel pliant assise rigide non modulaire"],
  [/\bFRM\b/, "fauteuil roulant manuel modulaire"],
  [/\bFRMA\b/, "fauteuil roulant manuel actif modulaire"],
  [/\bFRMC\b/, "fauteuil roulant manuel multiconfigurable modulaire"],
  [/\bFRMP\b/, "fauteuil roulant manuel positionnement multiposition modulaire"],
  [/\bFRMS\b/, "fauteuil roulant manuel sport modulaire"],
  [/\bFRMV\b/, "fauteuil roulant manuel verticalisateur modulaire"],
  [/\bFRE\b/, "fauteuil roulant electrique modulaire"],
  [/\bFREP\b/, "fauteuil roulant electrique positionnement multiposition modulaire"],
  [/\bFREV\b/, "fauteuil roulant electrique verticalisateur modulaire"],
  [/\bPOU_S\b/, "poussette standard"],
  [/\bPOU_MRE\b/, "poussette modulaire multireglable evolutive"],
  [/\bSCO\b/, "scooter"],
  [/\bCYC\b/, "cycle tricycle"],
  [/\bLLD\b/, "location longue duree"],
  [/\bRBEU\b/, "remis en bon etat d usage reconditionne occasion"],
  [/\bMAD[12]\b/, "mise a disposition livraison"],
  [/\bSAV\d\b/, "reparation service apres vente"],
  [/\bPAP\b/, "produit aide au positionnement"],
  [/\bAAP\b/, "aide a la propulsion"],
];

function aliasVph(label: string): string {
  if (!/V[PH]{2}|ADJONCTION/.test(label)) return "";
  return ALIAS_VPH.filter(([re]) => re.test(label))
    .map(([, a]) => a)
    .join(" ");
}

function runSearch(index: Prod[], q: string): { list: Prod[]; total: number } {
  const nq = norm(q).trim();
  if (nq.length < 2) return { list: [], total: 0 };
  const tokens = nq.split(/\s+/).filter(Boolean);
  const first = tokens[0];
  const debutMot = new RegExp("\\b" + first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const matches: { a: Prod; score: number }[] = [];

  for (let i = 0; i < index.length; i++) {
    const a = index[i];
    const h = a.norm;
    let ok = true;
    for (let t = 0; t < tokens.length; t++) {
      if (h.indexOf(tokens[t]) === -1) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    let score = 0;
    const codeN = a.c.code;
    if (codeN === nq) score += 10000;
    else if (codeN.startsWith(first)) score += 4000;
    const labelN = h.slice(codeN.length + 1);
    if (labelN.startsWith(first)) score += 300;
    else if (debutMot.test(labelN)) score += 120;
    const pos = labelN.indexOf(first);
    if (pos >= 0) score += Math.max(0, 40 - pos);
    score += Math.max(0, 30 - a.c.label.length / 8);
    if (!a.c.gen) score += 25; // codes de référence avant leurs déclinaisons par fabricant
    if (a.alias && a.alias.includes(nq)) {
      score += 350; // « fauteuil roulant manuel modulaire » → catégorie FRM
      if (h.includes("achat neuf")) score += 60; // le code d'achat avant forfaits et adjonctions
    }
    matches.push({ a, score });
  }
  matches.sort((x, y) => y.score - x.score || x.a.c.code.localeCompare(y.a.c.code));
  return { list: matches.slice(0, MAX_RESULTS).map((m) => m.a), total: matches.length };
}

export function CodageLpp({ differe = false }: { differe?: boolean } = {}) {
  const { pret, demarrer } = useChargementDiffere(differe);
  const [index, setIndex] = useState<Prod[] | null>(null);
  const [base, setBase] = useState<ArbreLpp | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const deferredQ = useDeferredValue(q);
  const favs = useFavs();

  useEffect(() => {
    if (!pret) return;
    let alive = true;
    fetch("/lpp.json")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<LppFile>;
      })
      .then(async (data) => {
        if (!alive) return;
        const arbre = construireArbre(data);
        const items = await parTranches(
          arbre.codes,
          (c) => {
            const fam = arbre.familles.get(c.fam);
            return {
              c,
              famille: `Titre ${CHIFFRES_ROMAINS[c.titre]}${fam && fam.depth > 1 ? ` · ${fam.titre}` : ""}`,
              href: hrefCode(arbre, c),
              norm: norm(c.code + " " + c.label + (c.titre === 4 ? " " + aliasVph(c.label) : "")),
              alias: c.titre === 4 ? norm(aliasVph(c.label)) : "",
            };
          },
          () => alive,
        );
        if (items && alive) {
          setBase(arbre);
          setIndex(items);
        }
      })
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [pret]);

  const { list, total } = useMemo(
    () => (index ? runSearch(index, deferredQ) : { list: [], total: 0 }),
    [index, deferredQ],
  );
  const showResults = deferredQ.trim().length >= 2;
  const loading = !index && !loadError;

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      window.setTimeout(() => setCopied((c) => (c === code ? null : c)), 1400);
    } catch {
      /* presse-papiers indisponible */
    }
  };

  return (
    <div className="mx-auto w-full max-w-[760px]">
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0ea5e9]"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={loading && pret ? "Chargement de la base LPP…" : "Rechercher un dispositif, un code, une marque…"}
          aria-label="Recherche d'un produit ou prestation LPP"
          onFocus={demarrer}
          className="cc-search py-4 pl-12 pr-4 text-[15px] text-ink disabled:opacity-70"
        />
      </div>

      {!showResults && !loadError && (
        <p className="mt-4 text-center text-[13px] text-ink-soft">
          {index
            ? `${index.length.toLocaleString("fr-FR")} codes LPP en vigueur indexés — tapez un code, un dispositif ou une marque.`
            : "Préparation de la base…"}
        </p>
      )}

      {loadError && (
        <p className="cc-panel mt-4 px-4 py-6 text-center text-sm text-ink-soft">
          La base LPP n&apos;a pas pu être chargée. Réessayez en rechargeant la page.
        </p>
      )}

      {showResults && index && (
        <div className="mt-4">
          <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
            <span className="text-xs font-semibold text-[#0c2740]">Résultats</span>
            <span className="rounded-full bg-[#e0f2fe] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0c4a6e]">
              {total.toLocaleString("fr-FR")} code{total > 1 ? "s" : ""}
              {total > MAX_RESULTS ? ` · ${MAX_RESULTS} affichés` : ""}
            </span>
          </div>

          {list.length === 0 ? (
            <div className="cc-panel px-4 py-8 text-center text-sm text-ink-soft">
              Aucun produit ou prestation ne correspond à cette recherche.
            </div>
          ) : (
            <ul className="cc-panel divide-y divide-line-soft overflow-hidden">
              {list.map(({ c, famille, href }) => (
                <li key={c.code} className="flex items-stretch">
                  <button
                    type="button"
                    onClick={() => copy(c.code)}
                    title="Copier le code"
                    className="flex min-w-0 flex-1 items-start gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[#e0f2fe]/50"
                  >
                    <span
                      className={`mt-0.5 inline-flex shrink-0 items-center rounded px-1.5 py-0.5 font-mono text-[12px] font-semibold ${
                        copied === c.code ? "bg-[#0c2740] text-white" : "bg-[#e0f2fe] text-[#0c4a6e]"
                      }`}
                    >
                      {copied === c.code ? "✓ copié" : c.code}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-snug text-ink">{c.label}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-ink-soft">
                        <span className="min-w-0 truncate">{famille}</span>
                        {c.gen && (
                          <span className="rounded bg-[#f0f9ff] px-1.5 py-px font-medium text-[#1d4e7c]">
                            code fabricant · générique <span className="font-mono">{c.gen}</span>
                          </span>
                        )}
                        {c.ap && (
                          <span className="rounded bg-amber-tint px-1.5 py-px font-semibold text-amber">Accord préalable</span>
                        )}
                      </span>
                    </span>
                    <span
                      className={`mt-0.5 shrink-0 text-right font-mono text-[13px] font-semibold ${
                        c.devis ? "text-ink-soft" : "text-[#0c2740]"
                      }`}
                    >
                      {tarifTexte(c)}
                    </span>
                  </button>
                  <Link
                    href={href}
                    title={href.includes("/famille/") || href.includes("/titre/") ? "Voir le code dans sa famille" : "Fiche du code"}
                    aria-label={`Page du code ${c.code}`}
                    className="flex shrink-0 items-center px-2 text-[12px] font-semibold text-[#1d4e7c] transition-colors hover:bg-[#e0f2fe]/60 hover:text-[#0c2740]"
                  >
                    {href.includes("/famille/") || href.includes("/titre/") ? "Famille ↗" : "Fiche ↗"}
                  </Link>
                  <FavStar
                    on={isFaved(favs, "lpp", c.code)}
                    onToggle={() => toggleFav({ base: "lpp", code: c.code, label: c.label })}
                  />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 px-1 text-[11px] text-ink-soft/70">
            {base ? base.version.replace("LPP — base ", "LPP ") : "LPP"} — désignations officielles et tarifs de responsabilité à titre
            indicatif (la base de l&apos;Assurance maladie fait foi) ; cliquez pour copier le code, l&apos;étoile l&apos;épingle dans
            vos favoris.
          </p>
        </div>
      )}
    </div>
  );
}
