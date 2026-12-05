"use client";

/* Opposition à la mesure d'audience (RGPD, art. 21 ; information et opposition recommandées par la
   CNIL). Le script Umami lit la clé « umami.disabled » du stockage local avant CHAQUE envoi : le
   choix s'applique immédiatement, sur ce navigateur, sans rechargement. Cette clé ne contient que le
   choix exprimé ; elle n'est jamais transmise (traceur exempté de consentement, car il conserve le
   choix de l'utilisateur). « Do Not Track », s'il est activé, produit le même effet. */

import { useSyncExternalStore } from "react";

const CLE = "umami.disabled";

type Etat = "inconnu" | "mesure" | "refus" | "indisponible";

function lireEtat(): Etat {
  try {
    return window.localStorage.getItem(CLE) ? "refus" : "mesure";
  } catch {
    return "indisponible";
  }
}

/* Le stockage local est un état externe : lu par useSyncExternalStore (« inconnu » au rendu
   serveur), relu à chaque choix et quand un autre onglet le modifie (événement « storage »). */
const auditeurs = new Set<() => void>();
function abonner(rappel: () => void) {
  auditeurs.add(rappel);
  window.addEventListener("storage", rappel);
  return () => {
    auditeurs.delete(rappel);
    window.removeEventListener("storage", rappel);
  };
}
const sansAbonnement = () => () => {};

function doNotTrack(): boolean {
  const n = navigator as Navigator & { msDoNotTrack?: string };
  const w = window as Window & { doNotTrack?: string };
  return [n.doNotTrack, n.msDoNotTrack, w.doNotTrack].some((v) => v === "1" || v === "yes");
}

export function OppositionMesure() {
  const etat = useSyncExternalStore<Etat>(abonner, lireEtat, () => "inconnu");
  const dnt = useSyncExternalStore(sansAbonnement, doNotTrack, () => false);

  const choisir = (refus: boolean) => {
    try {
      if (refus) window.localStorage.setItem(CLE, "1");
      else window.localStorage.removeItem(CLE);
    } catch {
      /* stockage local bloqué : l'état relu (« indisponible ») le signale */
    }
    auditeurs.forEach((rappel) => rappel());
  };

  const refuse = etat === "refus" || dnt;

  return (
    <div className="mt-4 rounded-xl border border-petrol/25 bg-petrol-tint/50 px-4 py-4 sm:px-5">
      <p className="text-sm font-semibold text-petrol-deep" aria-live="polite">
        {etat === "inconnu"
          ? "Vérification de votre choix…"
          : etat === "indisponible"
            ? "Votre navigateur bloque le stockage local : votre choix ne peut pas être enregistré ici."
            : refuse
              ? "Vos visites ne sont pas mesurées sur ce navigateur."
              : "Vos visites sont actuellement comptées, de façon anonyme, dans la mesure d'audience."}
      </p>
      {dnt && (
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          Votre navigateur envoie le signal « Do Not Track » : il est respecté, aucune visite
          n&apos;est mesurée, quel que soit le réglage ci-dessous.
        </p>
      )}
      {etat !== "inconnu" && etat !== "indisponible" && (
        <button
          type="button"
          onClick={() => choisir(etat !== "refus")}
          className="mt-3 inline-flex items-center rounded-lg border border-petrol bg-white px-4 py-2 text-sm font-semibold text-petrol-deep transition-colors hover:bg-petrol hover:text-white"
        >
          {etat === "refus" ? "Accepter de nouveau la mesure d'audience" : "Refuser la mesure d'audience sur ce navigateur"}
        </button>
      )}
      <p className="mt-2 text-xs leading-relaxed text-ink-soft">
        Le choix vaut pour ce navigateur et cet appareil ; il disparaît si vous effacez les données
        du site. Il ne modifie en rien le fonctionnement de PRECONIA.
      </p>
    </div>
  );
}
