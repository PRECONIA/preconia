"use client";

/* Démonstration vidéo de PRECONIA Aide au codage CSAR (motion design, 75 s, musique originale).
   - CsarDemo (monté par CsarHeader, sur toutes les pages CSAR) :
     · invitation en bas à droite ~1 s après l'arrivée ; elle ne part QUE par un clic sur la
       croix, et reste affichée d'une page CSAR à l'autre jusque-là (mémoire de page, aucun
       stockage : elle revient au prochain chargement complet du site) ;
     · l'invitation de contact de la mascotte (ContactToast) n'est proposée qu'une fois
       l'invitation fermée, pour que les deux ne se chevauchent pas (mobile) ;
     · lecteur en fenêtre (dialogue), ouvert par l'invitation ou par un BoutonDemo.
   - BoutonDemo : bouton d'ouverture à placer n'importe où (en-tête, hub). */

import { useCallback, useEffect, useRef, useState } from "react";
import { ContactToast } from "@/components/preconia/ContactToast";

export const DEMO_VIDEO = "/videos/preconia-csar-demo.mp4";
export const DEMO_AFFICHE = "/videos/preconia-csar-demo.jpg";
const EVENEMENT = "preconia:csar-demo";
const DELAI_INVITATION = 1_200;

let fermee = false; // l'utilisateur a cliqué sur la croix pendant cette visite
let dejaVue = false; // l'invitation est déjà apparue : pas de nouveau délai d'une page à l'autre

function Lecture({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" />
    </svg>
  );
}

export function BoutonDemo({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(EVENEMENT))} className={className}>
      {children ?? (
        <>
          <Lecture className="h-4 w-4" /> Voir la démo
        </>
      )}
    </button>
  );
}

export function CsarDemo() {
  const [invitation, setInvitation] = useState<"cachee" | "visible" | "sortie">("cachee");
  const [contact, setContact] = useState(fermee);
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
    if (fermee) return;
    const t = window.setTimeout(
      () => {
        dejaVue = true;
        setInvitation("visible");
      },
      dejaVue ? 0 : DELAI_INVITATION,
    );
    return () => window.clearTimeout(t);
  }, []);

  // ouverture depuis un BoutonDemo
  useEffect(() => {
    window.addEventListener(EVENEMENT, ouvrir);
    return () => window.removeEventListener(EVENEMENT, ouvrir);
  }, [ouvrir]);

  // lecteur : Échap pour fermer, défilement de la page bloqué, focus rendu à la fermeture
  useEffect(() => {
    if (!ouvert) return;
    fermer.current?.focus();
    // lecture avec le son (ouverture par un clic) ; si le navigateur la refuse, lecture en muet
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
      {contact && <ContactToast module="csar" />}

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
          <div className="overflow-hidden rounded-2xl border border-[#a855f7]/40 bg-white shadow-[0_24px_60px_-20px_rgba(46,16,101,0.55)]">
            <button type="button" onClick={ouvrir} className="group relative block w-full" aria-label="Lancer la démonstration vidéo (1 min 15)">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={DEMO_AFFICHE} alt="" width={1280} height={720} className="block aspect-video w-full object-cover" />
              <span className="absolute inset-0 grid place-items-center bg-[#2e1065]/20 transition-colors group-hover:bg-[#2e1065]/35">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-white/95 text-[#6d28d9] shadow-lg transition-transform group-hover:scale-110">
                  <Lecture className="ml-0.5 h-6 w-6" />
                </span>
              </span>
              <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">1:15</span>
            </button>
            <div className="relative px-4 pb-3.5 pt-3">
              <button
                type="button"
                onClick={() => {
                  fermee = true;
                  setInvitation("sortie");
                }}
                aria-label="Fermer la proposition de démonstration"
                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-[15px] text-ink-soft transition-colors hover:bg-[#f3e8ff] hover:text-ink"
              >
                ✕
              </button>
              <p className="pr-7 text-[14px] font-bold leading-snug text-[#2e1065]">Nouveau : le CSAR en 75 secondes</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-ink-soft">
                Rechercher, transcoder vos codes CSARR, composer le codage : la démo.
              </p>
              <button type="button" onClick={ouvrir} className="cs-btn mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white">
                <Lecture className="h-4 w-4" /> Voir la démonstration
              </button>
            </div>
          </div>
        </div>
      )}

      {ouvert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Démonstration de PRECONIA Aide au codage CSAR"
          className="fixed inset-0 z-[60] grid place-items-center bg-[#0d0420]/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={(e) => e.target === e.currentTarget && setOuvert(false)}
        >
          <div className="w-full max-w-[1100px]">
            <div className="mb-2 flex items-center justify-between gap-3 text-white">
              <p className="text-[14px] font-semibold sm:text-[15px]">PRECONIA Aide au codage CSAR · démonstration (1 min 15)</p>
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
              src={DEMO_VIDEO}
              poster={DEMO_AFFICHE}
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
