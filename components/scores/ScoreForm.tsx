"use client";

/* Formulaire dynamique d'un instrument PRECONIA Scores : rendu des items à partir de la
   définition (sérialisable, reçue de la page serveur), calcul en direct, copie du texte pour le
   logiciel métier et export PDF. État React uniquement : rien n'est enregistré. */

import { useMemo, useState } from "react";
import { sourceCourte } from "@/lib/scores/base";
import { evaluer, nomTest, texteACopier, texteReponse, valeur, visible } from "@/lib/scores/moteur";
import type { Item, Niveau, Reponses, Score } from "@/lib/scores/types";

const TEINTES: Record<Niveau, string> = {
  normal: "bg-emerald-50 text-emerald-900 ring-emerald-600/25",
  leger: "bg-lime-50 text-lime-900 ring-lime-600/25",
  modere: "bg-amber-50 text-amber-900 ring-amber-600/30",
  severe: "bg-rose-50 text-rose-900 ring-rose-600/25",
  info: "bg-sky-50 text-sky-900 ring-sky-600/25",
};

function ChampItem({ def, item, r, set }: { def: Score; item: Item; r: Reponses; set: (id: string, v: number | string | undefined) => void }) {
  const nom = `${def.slug}-${item.id}`;
  const brut = r[item.id];
  if (item.type === "choix") {
    const compact = item.compact || (item.options ?? []).every((o) => o.l.length <= 3);
    return (
      <div role="radiogroup" aria-label={item.label} className={compact ? "mt-2.5 flex flex-wrap gap-1.5" : "mt-2.5 grid gap-1.5"}>
        {(item.options ?? []).map((o, i) => (
          <label key={i} className="relative cursor-pointer">
            <input
              type="radio"
              name={nom}
              value={i}
              checked={brut !== undefined && Number(brut) === i}
              onChange={() => set(item.id, i)}
              className="peer sr-only"
            />
            <span
              className={`sc-choix flex items-center rounded-xl text-[13.5px] leading-snug ${
                compact ? "min-w-[2.75rem] justify-center px-3 py-2 font-semibold" : "gap-2.5 px-3.5 py-2.5"
              }`}
            >
              {o.l}
            </span>
          </label>
        ))}
      </div>
    );
  }
  if (item.type === "texte") {
    return (
      <input
        type="text"
        value={typeof brut === "string" ? brut : ""}
        onChange={(e) => set(item.id, e.target.value || undefined)}
        maxLength={80}
        autoComplete="off"
        placeholder="Intitulé court, sans donnée identifiante"
        className="sc-search mt-2.5 px-3.5 py-2.5 text-[14px]"
      />
    );
  }
  const v = valeur(item, r);
  const horsBornes = brut !== undefined && String(brut).trim() !== "" && v === undefined;
  if (item.curseur) {
    const n = typeof brut === "number" ? brut : brut !== undefined ? Number(String(brut).replace(",", ".")) : undefined;
    return (
      <div className="mt-3">
        <input
          type="range"
          min={item.min}
          max={item.max}
          step={item.step ?? 1}
          value={n ?? Math.round(((item.min ?? 0) + (item.max ?? 100)) / 2)}
          onChange={(e) => set(item.id, Number(e.target.value))}
          aria-label={item.label}
          className={`sc-curseur w-full ${n === undefined ? "opacity-50" : ""}`}
        />
        <div className="mt-1 flex justify-between gap-4 text-[11.5px] text-ink-soft">
          <span>{item.ancres?.[0]}</span>
          <span className="font-mono text-[13px] font-semibold text-[#3b1a05]">
            {n === undefined ? "non renseigné" : `${n}${item.unite ? ` ${item.unite}` : ""}`}
          </span>
          <span className="text-right">{item.ancres?.[1]}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="mt-2.5 flex items-center gap-2">
      <input
        type="text"
        inputMode="decimal"
        value={brut === undefined ? "" : String(brut)}
        onChange={(e) => set(item.id, e.target.value === "" ? undefined : e.target.value)}
        aria-label={item.label}
        aria-invalid={horsBornes || undefined}
        className={`sc-search !w-36 px-3.5 py-2.5 font-mono text-[15px] ${horsBornes ? "!border-rose-500" : ""}`}
      />
      {item.unite && <span className="text-[13px] text-ink-soft">{item.unite}</span>}
      {horsBornes && (
        <span className="text-[12px] text-rose-700">
          Valeur attendue entre {item.min} et {item.max}
        </span>
      )}
    </div>
  );
}

/** `integre` : rendu dans un résultat déplié du moteur (sans panneau autour des items). */
export function ScoreForm({ def, integre = false }: { def: Score; integre?: boolean }) {
  const [r, setR] = useState<Reponses>({});
  const [copie, setCopie] = useState<"" | "ok" | "erreur">("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const res = useMemo(() => evaluer(def, r), [def, r]);
  const texte = useMemo(() => texteACopier(def, r), [def, r]);
  const set = (id: string, v: number | string | undefined) => {
    setCopie("");
    setR((p) => {
      const n = { ...p };
      if (v === undefined) delete n[id];
      else n[id] = v;
      return n;
    });
  };

  const items = def.items.filter((it) => visible(it, r, def));
  const groupes: { section?: string; items: Item[] }[] = [];
  for (const it of items) {
    const g = groupes[groupes.length - 1];
    if (g && g.section === it.section) g.items.push(it);
    else groupes.push({ section: it.section, items: [it] });
  }

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie("ok");
    } catch {
      setCopie("erreur");
    }
  };

  const exporterPdf = async () => {
    // onglet ouvert dans le geste de clic (sinon bloqué comme fenêtre surgissante après l'await)
    const win = window.open("", "_blank");
    if (win) {
      win.document.title = nomTest(def);
      win.document.body.style.cssText = "margin:0;font-family:sans-serif;color:#4c5c68";
      win.document.body.innerHTML = '<p style="padding:24px">Génération du PDF…</p>';
    }
    setPdfBusy(true);
    try {
      const reponses = def.items
        .filter((it) => visible(it, r, def))
        .map((it) => ({ section: it.section, label: it.label, reponse: texteReponse(it, r) ?? "—" }));
      const { renderScorePdfUrl } = await import("@/components/scores/score-pdf");
      const url = await renderScorePdfUrl({
        titre: nomTest(def),
        sigle: def.sigle,
        source: sourceCourte(def),
        date: new Date().toLocaleDateString("fr-FR"),
        reponses,
        resultatLabel: def.resultat.label ?? "Résultat",
        resultat: res.principal?.texte,
        bande: res.bande,
        details: res.details,
        alertes: res.alertes,
        interpretation: def.interpretation ?? [],
        references: def.references.map((x) => x.texte),
        licence: def.licence,
        complet: res.complet,
      });
      if (win) win.location.href = url;
      else window.location.href = url;
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) {
      console.error("Export PDF échoué", e);
      win?.close();
    } finally {
      setPdfBusy(false);
    }
  };

  const progression = res.attendus ? Math.round((Math.min(res.repondus, res.attendus) / res.attendus) * 100) : 0;
  const pret = res.complet;
  // instrument sans total (profil, sous-échelles indépendantes, cotation par muscle)
  const profil = !res.principal && (def.resultat.agregat.mode === "aucun" || (pret && res.details.length > 0));

  return (
    <div className={`grid gap-5 lg:items-start ${integre ? "lg:grid-cols-[minmax(0,1fr)_320px]" : "lg:grid-cols-[minmax(0,1fr)_360px]"}`}>
      {/* items */}
      <div className={integre ? "" : "sc-panel overflow-clip"}>
        {!integre && <div className="h-[3px] bg-gradient-to-r from-[#3b1a05] via-[#92400e] to-[#d97706]" />}
        <div className={integre ? "" : "px-4 py-5 sm:px-6"}>
          {def.consignes?.length ? (
            <div className="mb-5 rounded-xl bg-[#fffbeb] px-4 py-3 text-[13px] leading-relaxed text-[#78350f] ring-1 ring-[#f59e0b]/25">
              {def.consignes.map((c, i) => (
                <p key={i} className={i ? "mt-1.5" : ""}>
                  {c}
                </p>
              ))}
            </div>
          ) : null}
          {groupes.map((g, gi) => (
            <fieldset key={gi} className={gi ? "mt-7" : ""}>
              {g.section && (
                <legend className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b45309]">{g.section}</legend>
              )}
              <div className="divide-y divide-[#78350f]/10">
                {g.items.map((it) => {
                  const repondu = it.type === "texte" ? !!r[it.id] : valeur(it, r) !== undefined;
                  return (
                    <div key={it.id} className="py-4 first:pt-2">
                      <div className="flex items-start gap-2.5">
                        <span
                          aria-hidden
                          className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${repondu ? "bg-[#b45309]" : it.facultatif ? "bg-[#78350f]/15" : "bg-[#78350f]/30"}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[14.5px] font-semibold leading-snug text-[#2a1404]">
                            {it.label}
                            {it.facultatif && it.type !== "texte" && <span className="ml-1.5 text-[11.5px] font-normal text-ink-soft">(facultatif)</span>}
                          </div>
                          {it.aide && <div className="mt-0.5 text-[12px] text-ink-soft">{it.aide}</div>}
                          <ChampItem def={def} item={it} r={r} set={set} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
          {/* résultat en cours, toujours visible sur écran étroit (le panneau complet est plus bas) */}
          <div className="sticky bottom-3 z-10 mt-4 lg:hidden">
            <a
              href={`#resultat-${def.slug}`}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#3b1a05]/95 px-4 py-2.5 text-white shadow-[0_12px_30px_-12px_rgba(59,26,5,0.8)] backdrop-blur"
            >
              <span className="min-w-0 truncate text-[13px]">
                {res.principal ? (
                  <>
                    <b className="font-mono">{res.principal.texte}</b>
                    {res.bande ? ` — ${res.bande.label}` : ""}
                  </>
                ) : profil ? (
                  "Résultats détaillés"
                ) : (
                  `${Math.min(res.repondus, res.attendus)} / ${res.attendus} réponses`
                )}
              </span>
              <span className="shrink-0 text-[12px] font-semibold text-[#fde68a]">Résultat ↓</span>
            </a>
          </div>
        </div>
      </div>

      {/* résultat */}
      <aside id={`resultat-${def.slug}`} aria-live="polite" className={`sc-panel scroll-mt-28 overflow-hidden lg:sticky ${integre ? "lg:top-24" : "lg:top-28"}`}>
        <div className="sc-band-hero px-5 py-4">
          <div className="relative font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#fde68a]">
            {profil ? "Résultats" : (def.resultat.label ?? "Résultat")}
          </div>
          {profil ? (
            <div className="relative mt-1.5 text-[15px] font-semibold leading-snug">
              {res.details.length ? "Détail ci-dessous" : "Renseignez les items pour obtenir les résultats"}
            </div>
          ) : (
            <div className="relative mt-1 font-mono text-[30px] font-bold leading-none tracking-tight">
              {res.principal ? res.principal.texte : pret ? "—" : "…"}
            </div>
          )}
          {!pret && !profil && res.attendus > 0 && (
            <div className="relative mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-[#fcd34d] transition-[width]" style={{ width: `${progression}%` }} />
              </div>
              <div className="mt-1.5 text-[11.5px] text-white/80">
                {Math.min(res.repondus, res.attendus)} / {res.attendus} réponses
                {def.resultat.minReponses && def.resultat.minReponses < res.attendus ? ` (minimum ${def.resultat.minReponses})` : ""}
              </div>
            </div>
          )}
        </div>
        <div className="px-5 py-4">
          {res.bande && <div className={`rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold ring-1 ${TEINTES[res.bande.niveau]}`}>{res.bande.label}</div>}
          {def.resultat.sens && pret && <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">{def.resultat.sens}</p>}
          {res.details.length > 0 && (
            <dl className="mt-3 divide-y divide-[#78350f]/10 text-[13px]">
              {res.details.map((d, i) => (
                <div key={i} className="flex items-baseline justify-between gap-3 py-2">
                  <dt className="text-ink-soft">{d.label}</dt>
                  <dd className={`text-right font-mono font-semibold ${d.niveau === "modere" || d.niveau === "severe" ? "text-[#9a3412]" : "text-[#3b1a05]"}`}>{d.texte}</dd>
                </div>
              ))}
            </dl>
          )}
          {res.alertes.map((a, i) => (
            <p key={i} className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-[12.5px] text-rose-900 ring-1 ring-rose-600/20">
              {a}
            </p>
          ))}
          <div className="mt-4 grid gap-2">
            <button type="button" onClick={copier} disabled={!pret && !res.details.length} className="sc-btn rounded-xl px-4 py-3 text-[14px] font-semibold text-white">
              {copie === "ok" ? "Copié ✓" : "Copier pour le dossier"}
            </button>
            <button
              type="button"
              onClick={exporterPdf}
              disabled={pdfBusy || (!pret && !res.details.length)}
              className="rounded-xl px-4 py-3 text-[14px] font-semibold text-[#78350f] ring-1 ring-[#b45309]/40 transition-colors hover:bg-[#fffbeb] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pdfBusy ? "Génération…" : "Exporter en PDF"}
            </button>
            {Object.keys(r).length > 0 && (
              <button type="button" onClick={() => setR({})} className="py-1.5 text-[12.5px] font-semibold text-ink-soft underline-offset-2 hover:underline">
                Effacer les réponses
              </button>
            )}
          </div>
          {copie === "erreur" && <p className="mt-2 text-[12px] text-rose-700">Copie impossible : sélectionnez le texte ci-dessous.</p>}
          <details className="mt-3 text-[12.5px]">
            <summary className="cursor-pointer font-semibold text-[#92400e]">Texte copié</summary>
            <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-[#fffbeb] p-3 font-mono text-[11.5px] leading-relaxed text-[#3b1a05] ring-1 ring-[#f59e0b]/20">
              {texte}
            </pre>
          </details>
        </div>
      </aside>
    </div>
  );
}
