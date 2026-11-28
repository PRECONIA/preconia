"use client";

/* Compositeur de codage : à partir d'un acte, ne propose que les modulateurs et modalités
   autorisés par l'annexe 3 du guide, puis produit un récapitulatif à copier. Le niveau /
   module de technicité n'apparaît qu'avec QS, QQ ou QC (§ 1.5). Aucune donnée n'est conservée. */

import { useMemo, useState } from "react";
import type { CsarAct } from "@/lib/csar";
import { copier } from "@/components/csar/useCsar";

type Mod = { code: string; type: string; label: string };

function Choix({
  titre,
  options,
  valeur,
  onChange,
}: {
  titre: string;
  options: { code: string; label: string }[];
  valeur: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-[11px] font-semibold text-ink-soft">{titre}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.code}
            type="button"
            title={o.label}
            aria-pressed={valeur === o.code}
            onClick={() => onChange(valeur === o.code ? null : o.code)}
            className={`rounded-lg border px-2 py-1 font-mono text-[12px] font-semibold transition-colors ${
              valeur === o.code
                ? "border-[#2e1065] bg-[#2e1065] text-white"
                : "border-[#5b21b6]/25 bg-white text-[#2e1065] hover:border-[#a855f7]"
            }`}
          >
            {o.code}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function CsarComposer({ act, modulateurs }: { act: CsarAct; modulateurs: Mod[] }) {
  const autorises = useMemo(() => modulateurs.filter((m) => act.modulateurs.includes(m.code)), [act, modulateurs]);
  const parType = (t: string) => autorises.filter((m) => m.type === t);
  const [temps, setTemps] = useState<string | null>(null);
  const [lieu, setLieu] = useState<string | null>(null);
  const [tech, setTech] = useState<string | null>(null);
  const [niveau, setNiveau] = useState<string | null>(null);
  const [collectif, setCollectif] = useState(false);
  const [pluri, setPluri] = useState(false);
  const [copie, setCopie] = useState(false);

  const niveauPossible = act.modulateurs.includes("Niv") && !!tech && ["QS", "QQ", "QC"].includes(tech);
  const codes = [temps, lieu, tech].filter(Boolean) as string[];
  const recap =
    `${act.code} — ${act.label}` +
    (codes.length ? ` · Modulateurs : ${codes.join(", ")}` : "") +
    (niveauPossible && niveau ? ` · Niveau/module de technicité : ${niveau}` : "") +
    ` · Modalité collective : ${collectif ? 1 : 0} · Modalité pluriprofessionnelle : ${pluri ? 1 : 0}`;

  return (
    <div className="rounded-xl border border-[#7c3aed]/25 bg-[#faf5ff]/70 p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-semibold text-[#4c1d95]">Composer le codage</h3>
        <span className="text-[11px] text-ink-soft">seules les combinaisons autorisées sont proposées</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {parType("Temps").length > 0 && <Choix titre="Temps" options={parType("Temps")} valeur={temps} onChange={setTemps} />}
        {parType("Lieu").length > 0 && <Choix titre="Lieu" options={parType("Lieu")} valeur={lieu} onChange={setLieu} />}
        {parType("Technicité").length > 0 && (
          <Choix
            titre="Technicité (PTS)"
            options={parType("Technicité")}
            valeur={tech}
            onChange={(v) => {
              setTech(v);
              setNiveau(null);
            }}
          />
        )}
        {niveauPossible && (
          <Choix
            titre="Niveau / module"
            options={[
              { code: "1", label: tech === "QS" ? "Assistance robotisée" : tech === "QQ" ? "Analyse quantifiée simple" : "Simulateur de conduite" },
              {
                code: "2",
                label:
                  tech === "QS"
                    ? "Assistance non robotisée avec travail de l'intention du mouvement"
                    : tech === "QQ"
                      ? "Analyse combinée et synchronisée"
                      : "Véhicule adapté",
              },
            ]}
            valeur={niveau}
            onChange={setNiveau}
          />
        )}
        <fieldset>
          <legend className="mb-1 text-[11px] font-semibold text-ink-soft">Modalités</legend>
          <div className="flex flex-wrap gap-3 text-[12.5px] text-ink">
            <label className={`inline-flex items-center gap-1.5 ${act.collective ? "" : "opacity-45"}`}>
              <input
                type="checkbox"
                checked={collectif}
                disabled={!act.collective}
                onChange={(e) => setCollectif(e.target.checked)}
                className="accent-[#7c3aed]"
              />
              Collective{act.collective ? "" : " (non éligible)"}
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={pluri} onChange={(e) => setPluri(e.target.checked)} className="accent-[#7c3aed]" />
              Pluriprofessionnelle
            </label>
          </div>
        </fieldset>
      </div>
      {tech && lieu !== "L3" && act.modulateurs.includes("L3") && (
        <p className="mt-3 text-[11.5px] leading-relaxed text-ink-soft">
          Si l&apos;acte est réalisé sur le plateau technique d&apos;un autre établissement (prestation
          externalisée), associez aussi le modulateur de lieu L3.
        </p>
      )}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <code className="min-w-0 flex-1 rounded-lg bg-white px-3 py-2 font-mono text-[12px] leading-snug text-[#2e1065] ring-1 ring-[#5b21b6]/15">
          {recap}
        </code>
        <button
          type="button"
          onClick={async () => {
            if (await copier(recap)) {
              setCopie(true);
              window.setTimeout(() => setCopie(false), 1400);
            }
          }}
          className="cs-btn shrink-0 rounded-lg px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          {copie ? "✓ Copié" : "Copier"}
        </button>
      </div>
    </div>
  );
}
