"use client";

/* Transcodeur CSARR → CSAR en lot : on colle une liste d'anciens codes (export de logiciel,
   tableau, texte libre), chaque code CSARR repéré est remplacé par l'acte CSAR proposé par
   la table d'aide au codage (annexe 4). Traitement local, rien n'est envoyé ni conservé. */

import Link from "next/link";
import { useMemo, useState } from "react";
import { transcoder } from "@/lib/csarSearch";
import { copier, useCsar } from "@/components/csar/useCsar";

const DEMO = "ALR+073, NKR+177, PEB+196, DKR+016, ZGT+136, ANQ+179";

export function CsarTranscodeur() {
  const { data } = useCsar();
  const [texte, setTexte] = useState("");
  const [copie, setCopie] = useState(false);
  const lignes = useMemo(() => (data ? transcoder(data.base, texte) : []), [data, texte]);
  const ok = lignes.filter((l) => l.statut === "ok");
  const csar = [...new Set(ok.map((l) => l.act!.code))];
  const tableau = lignes
    .map((l) => `${l.code}\t${l.act ? l.act.code + "\t" + l.act.label : l.statut === "sans-equivalent" ? "—\tSans équivalent CSAR" : "—\tCode CSARR inconnu"}`)
    .join("\n");

  return (
    <div>
      <label htmlFor="csarr-liste" className="text-[13px] font-semibold text-[#2e1065]">
        Collez vos codes CSARR
      </label>
      <textarea
        id="csarr-liste"
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        rows={4}
        placeholder={`Une liste, un export, un tableau… ex. ${DEMO}`}
        className="cs-search mt-2 block resize-y px-4 py-3 font-mono text-[13px] text-ink"
        spellCheck={false}
      />
      <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-ink-soft">
        {!texte && (
          <button type="button" onClick={() => setTexte(DEMO)} className="font-semibold text-[#5b21b6] underline-offset-2 hover:underline">
            Essayer avec un exemple
          </button>
        )}
        {lignes.length > 0 && (
          <>
            <span>
              {lignes.length} code{lignes.length > 1 ? "s" : ""} CSARR → {csar.length} acte{csar.length > 1 ? "s" : ""}{" "}CSAR
            </span>
            <button
              type="button"
              onClick={async () => {
                if (await copier(tableau)) {
                  setCopie(true);
                  window.setTimeout(() => setCopie(false), 1400);
                }
              }}
              className="cs-btn rounded-lg px-3 py-1.5 font-semibold text-white"
            >
              {copie ? "✓ Copié" : "Copier le tableau"}
            </button>
            <button type="button" onClick={() => setTexte("")} className="underline-offset-2 hover:underline">
              Effacer
            </button>
          </>
        )}
      </div>

      {lignes.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-0 text-left text-[13px]">
            <thead>
              <tr className="text-[11px] uppercase tracking-[0.12em] text-[#5b21b6]">
                <th className="border-b border-line-soft px-2 py-2 font-semibold">CSARR</th>
                <th className="border-b border-line-soft px-2 py-2 font-semibold">Libellé CSARR</th>
                <th className="border-b border-line-soft px-2 py-2 font-semibold">CSAR</th>
                <th className="border-b border-line-soft px-2 py-2 font-semibold">Libellé CSAR</th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((l) => (
                <tr key={l.code} className="align-top">
                  <td className="border-b border-line-soft px-2 py-2 font-mono font-semibold text-[#334155]">{l.code}</td>
                  <td className="border-b border-line-soft px-2 py-2 text-ink-soft">{l.label ?? "—"}</td>
                  <td className="border-b border-line-soft px-2 py-2">
                    {l.act ? (
                      <Link href={`/aide-codage-csar/${l.act.slug}`} className="rounded bg-[#ede9fe] px-1.5 py-0.5 font-mono font-semibold text-[#4c1d95] hover:bg-[#ddd6fe]">
                        {l.act.code}
                      </Link>
                    ) : (
                      <span className="rounded bg-amber-tint px-1.5 py-0.5 text-[11px] font-semibold text-amber">
                        {l.statut === "sans-equivalent" ? "aucun" : "inconnu"}
                      </span>
                    )}
                  </td>
                  <td className="border-b border-line-soft px-2 py-2 text-ink">
                    {l.act
                      ? l.act.label
                      : l.statut === "sans-equivalent"
                        ? "Sans équivalent : acte non retenu comme acte de réadaptation"
                        : "Absent de la table d'aide au codage (vérifier la saisie)"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-soft/80">
            Correspondance proposée par l&apos;ATIH (annexe 4) : pour certains actes, un autre code CSAR
            peut mieux décrire l&apos;acte réalisé — vérifiez le libellé et la description.
          </p>
        </div>
      )}
    </div>
  );
}
