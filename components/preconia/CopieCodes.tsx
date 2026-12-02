"use client";

/* Copie au clic des codes d'une longue liste rendue côté serveur (pages LPP) : un seul
   gestionnaire délégué sur le conteneur — chaque bouton porte `data-copier="<code>"`, et reçoit
   `data-copie` pendant 1,4 s après la copie (retour visuel en CSS, sans état React par ligne). */

import type { ReactNode } from "react";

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

export function CopieCodes({ children, className = "" }: { children: ReactNode; className?: string }) {
  const onClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    const bouton = (e.target as HTMLElement).closest<HTMLElement>("[data-copier]");
    if (!bouton) return;
    e.preventDefault();
    if (await copier(bouton.dataset.copier ?? "")) {
      bouton.dataset.copie = "";
      window.setTimeout(() => delete bouton.dataset.copie, 1400);
    }
  };
  return (
    <div onClick={onClick} className={className}>
      {children}
    </div>
  );
}
