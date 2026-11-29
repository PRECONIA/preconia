"use client";

/* Démonstrations vidéo de PRECONIA (motion design, musique originale), une par module.
   - DemoVideo (monté une fois par l'en-tête du module) :
     · invitation en bas à droite ~1 s après l'arrivée ; elle ne part QUE par un clic sur la
       croix, et reste affichée d'une page du module à l'autre jusque-là (mémoire de page, aucun
       stockage : elle revient au prochain chargement complet du site). Compacte sur mobile ;
     · l'invitation de contact de la mascotte (ContactToast) n'est proposée qu'une fois
       l'invitation fermée, pour que les deux ne se chevauchent pas ;
     · lecteur en fenêtre (dialogue), ouvert par l'invitation ou par un BoutonDemo.
   - BoutonDemo : bouton d'ouverture à placer n'importe où dans le module.
   Sources et rendu des vidéos : media/ (video-csar, video-vph, outils). */

import { useCallback, useEffect, useRef, useState } from "react";
import { ContactToast } from "@/components/preconia/ContactToast";

export type ModuleDemo = "vph" | "csar";

export const DEMOS: Record<
  ModuleDemo,
  { video: string; affiche: string; duree: string; dureeLongue: string; titre: string; accroche: string; nom: string; bouton: string; bord: string; encre: string; lecture: string }
> = {
  csar: {
    video: "/videos/preconia-csar-demo.mp4",
    affiche: "/videos/preconia-csar-demo.jpg",
    duree: "1:15",
    dureeLongue: "1 min 15",
    titre: "Nouveau : le CSAR en 75 secondes",
    accroche: "Rechercher, transcoder vos codes CSARR, composer le codage : la démo.",
    nom: "PRECONIA Aide au codage CSAR",
    bouton: "cs-btn",
    bord: "border-[#a855f7]/40",
    encre: "text-[#2e1065]",
    lecture: "text-[#6d28d9]",
  },
  vph: {
    video: "/videos/preconia-vph-demo.mp4",
    affiche: "/videos/preconia-vph-demo.jpg",
    duree: "1:56",
    dureeLongue: "1 min 56",
    titre: "Découvrez PRECONIA en 2 minutes",
    accroche: "Le parcours guidé, les fiches officielles à remplir et les moteurs de recherche.",
    nom: "PRECONIA Prescription VPH",
    bouton: "pc-btn-primary",
    bord: "border-petrol/30",
    encre: "text-petrol-deep",
    lecture: "text-petrol",
  },
};

const evenement = (m: ModuleDemo) => `preconia:demo-${m}`;
const DELAI_INVITATION = 1_200;
const etat: Record<ModuleDemo, { fermee: boolean; dejaVue: boolean }> = {
  vph: { fermee: false, dejaVue: false },
  csar: { fermee: false, dejaVue: false },
};

function Lecture({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" />
    </svg>
  );
}

export function BoutonDemo({ module, className = "", children }: { module: ModuleDemo; className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(evenement(module)))} className={className}>
      {children ?? (
        <>
          <Lecture className="h-4 w-4" /> Voir la démo
        </>
      )}
    </button>
  );
}

export function DemoVideo({ module }: { module: ModuleDemo }) {
  const d = DEMOS[module];
  const [invitation, setInvitation] = useState<"cachee" | "visible" | "sortie">("cachee");
  const [contact, setContact] = useState(etat[module].fermee);
  const [ouvert, setOuvert] = useState(false);
  const declencheur = useRef<HTMLElement | null>(null);
  const fermer = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const ouvrir = useCallback(() => {
    declencheur.current = document.activeElement as HTMLElement | null;
    setOuvert(true);
  }, []);

  // invitation à l'arrivée (une seule apparition différée ; ensuite, présente sur chaque page)
  useEffect(() => {
    if (etat[module].fermee) return;
    const t = window.setTimeout(
      () => {
        etat[module].dejaVue = true;
        setInvitation("visible");
      },
      etat[module].dejaVue ? 0 : DELAI_INVITATION,
    );
    return () => window.clearTimeout(t);
  }, [module]);

  // ouverture depuis un BoutonDemo
  useEffect(() => {
    window.addEventListener(evenement(module), ouvrir);
    return () => window.removeEventListener(evenement(module), ouvrir);
  }, [module, ouvrir]);

  // lecteur : son au clic (muet si refusé), Échap pour fermer, défilement bloqué, focus rendu
  useEffect(() => {
    if (!ouvert) return;
    fermer.current?.focus();
    const v = video.current;
    v?.play().catch(() => {
      if (!v) return;
      v.muted = true;
      v.play().catch(() => {});
    });
    const touche = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    const debordement = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", touche);
    return () => {
      window.removeEventListener("keydown", touche);
      document.body.style.overflow = debordement;
      declencheur.current?.focus?.();
    };
  }, [ouvert]);

  return (
    <>
      {contact && <ContactToast module={module} />}

      {invitation !== "cachee" && (
        <div
          role="complementary"
          aria-label="Démonstration vidéo"
          onAnimationEnd={(e) => {
            if (e.animationName === "cs-demo-sortie") {
              setInvitation("cachee");
              setContact(true);
            }
          }}
          className={`fixed bottom-3 right-3 z-40 w-[min(21rem,calc(100vw-1.5rem))] ${
            invitation === "sortie" ? "cs-demo-sortie" : "cs-demo-entree"
          }`}
        >
          <div className={`overflow-hidden rounded-2xl border bg-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] ${d.bord}`}>
            {/* vignette : masquée sur mobile pour ne pas couvrir l'écran */}
            <button type="button" onClick={ouvrir} className="group relative hidden w-full sm:block" aria-label={`Lancer la démonstration vidéo (${d.dureeLongue})`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.affiche} alt="" width={1280} height={720} className="block aspect-video w-full object-cover" />
              <span className="absolute inset-0 grid place-items-center bg-black/10 transition-colors group-hover:bg-black/25">
                <span className={`grid h-14 w-14 place-items-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-110 ${d.lecture}`}>
                  <Lecture className="ml-0.5 h-6 w-6" />
                </span>
              </span>
              <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">{d.duree}</span>
            </button>
            <div className="relative px-4 pb-3.5 pt-3">
              <button
                type="button"
                onClick={() => {
                  etat[module].fermee = true;
                  setInvitation("sortie");
                }}
                aria-label="Fermer la proposition de démonstration"
                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-[15px] text-ink-soft transition-colors hover:bg-black/5 hover:text-ink"
              >
                ✕
              </button>
              <p className={`pr-7 text-[14px] font-bold leading-snug ${d.encre}`}>{d.titre}</p>
              <p className="mt-0.5 hidden text-[12.5px] leading-snug text-ink-soft sm:block">{d.accroche}</p>
              <button type="button" onClick={ouvrir} className={`${d.bouton} mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white`}>
                <Lecture className="h-4 w-4" /> Voir la démonstration ({d.dureeLongue})
              </button>
            </div>
          </div>
        </div>
      )}

      {ouvert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Démonstration de ${d.nom}`}
          className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={(e) => e.target === e.currentTarget && setOuvert(false)}
        >
          <div className="w-full max-w-[1100px]">
            <div className="mb-2 flex items-center justify-between gap-3 text-white">
              <p className="text-[14px] font-semibold sm:text-[15px]">
                {d.nom} · démonstration ({d.dureeLongue})
              </p>
              <button
                ref={fermer}
                type="button"
                onClick={() => setOuvert(false)}
                className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-[13px] font-semibold ring-1 ring-white/25 transition-colors hover:bg-white/20"
              >
                Fermer ✕
              </button>
            </div>
            <video
              ref={video}
              src={d.video}
              poster={d.affiche}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full rounded-2xl bg-black shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]"
            />
          </div>
        </div>
      )}
    </>
  );
}
