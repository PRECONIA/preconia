"use client";

/* Actions d'une fiche de code (CIM-10, CCAM, CSAR) : deux boutons bien visibles sous le titre,
   « Copier le code » et « Ajouter aux favoris » (même liste que l'étoile des moteurs, retrouvée
   dans le volet « Favoris » de la barre), plus un lien discret pour copier le code avec son
   libellé. Aux couleurs de la partie : bleu marine (Aide au codage) ou violet (CSAR). */

import { useState } from "react";
import { isFaved, toggleFav, useFavs, type FavCode } from "@/components/preconia/codageFavorites";

const THEMES = {
  navy: {
    principal: "cc-btn",
    contour: "text-[#0c2740] ring-[#1d4e7c]/30 hover:bg-[#e0f2fe]/70",
    actif: "bg-[#e0f2fe] text-[#0c4a6e] ring-[#0ea5e9]/60",
    etoile: "text-[#0ea5e9]",
    lien: "text-[#1d4e7c]",
  },
  violet: {
    principal: "cs-btn",
    contour: "text-[#2e1065] ring-[#7c3aed]/30 hover:bg-[#f3e8ff]/80",
    actif: "bg-[#f3e8ff] text-[#5b21b6] ring-[#a855f7]/60",
    etoile: "text-[#a855f7]",
    lien: "text-[#5b21b6]",
  },
} as const;

/** Copie dans le presse-papiers, avec repli pour les contextes sans API Clipboard. */
async function copier(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    try {
      const zone = document.createElement("textarea");
      zone.value = texte;
      zone.setAttribute("readonly", "");
      zone.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(zone);
      zone.select();
      const ok = document.execCommand("copy");
      zone.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function ActionsCode({
  base,
  code,
  label,
  theme = "navy",
  className = "",
}: {
  base: FavCode["base"];
  code: string;
  label: string;
  theme?: keyof typeof THEMES;
  className?: string;
}) {
  const t = THEMES[theme];
  const favs = useFavs();
  const favori = isFaved(favs, base, code);
  const [copie, setCopie] = useState<"" | "code" | "libelle" | "erreur">("");

  const copierTexte = async (texte: string, quoi: "code" | "libelle") => {
    const ok = await copier(texte);
    setCopie(ok ? quoi : "erreur");
    window.setTimeout(() => setCopie((c) => (c === quoi || c === "erreur" ? "" : c)), 1800);
  };

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <button
        type="button"
        onClick={() => copierTexte(code, "code")}
        className={`${t.principal} inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-[15px] font-semibold text-white`}
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {copie === "code" ? (
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          ) : (
            <>
              <rect x="8" y="8" width="12" height="13" rx="2" />
              <path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2" />
            </>
          )}
        </svg>
        {copie === "code" ? (
          "Code copié"
        ) : (
          <>
            Copier le code{" "}<span className="font-mono">{code}</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => toggleFav({ base, code, label })}
        aria-pressed={favori}
        className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-[14.5px] font-semibold ring-1 transition-colors ${favori ? t.actif : `bg-white/80 ${t.contour}`}`}
      >
        <span aria-hidden className={`text-[17px] leading-none ${t.etoile}`}>
          {favori ? "★" : "☆"}
        </span>
        {favori ? "Dans vos favoris" : "Ajouter aux favoris"}
      </button>

      <button
        type="button"
        onClick={() => copierTexte(`${code} ${label}`, "libelle")}
        className={`px-1 py-2 text-[12.5px] font-semibold underline-offset-2 hover:underline ${t.lien}`}
      >
        {copie === "libelle" ? "Code et libellé copiés ✓" : "Copier avec le libellé"}
      </button>

      <span aria-live="polite" className="sr-only">
        {copie === "code" ? `Code ${code} copié` : copie === "libelle" ? "Code et libellé copiés" : copie === "erreur" ? "Copie impossible" : ""}
      </span>
      {copie === "erreur" && <span className="text-[12px] text-red-700">Copie impossible : sélectionnez le code dans le titre.</span>}
    </div>
  );
}
