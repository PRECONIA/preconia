"use client";

/* Invitation à nous écrire, portée par la mascotte PRECONIA (petite roue du logo) : 10 s après
   l'arrivée, elle entre en roulant en bas à gauche, salue, et propose le formulaire de contact
   dans une bulle façon bande dessinée. Visible 30 s, ou jusqu'au clic sur ×, puis s'éclipse.
   Animations coupées si l'utilisateur réduit les animations ; aucun stockage. */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mascotte } from "@/components/preconia/Mascotte";

const DELAI_APPARITION = 10_000; // 10 s après le chargement
const DUREE_AFFICHAGE = 30_000; // visible 30 s

type Phase = "cachee" | "visible" | "sortie";

export function ContactToast() {
  const [phase, setPhase] = useState<Phase>("cachee");

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase("visible"), DELAI_APPARITION);
    const t2 = window.setTimeout(
      () => setPhase((p) => (p === "visible" ? "sortie" : p)),
      DELAI_APPARITION + DUREE_AFFICHAGE,
    );
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (phase === "cachee") return null;

  return (
    <div
      role="complementary"
      aria-label="Nous contacter"
      onAnimationEnd={(e) => {
        if (e.animationName === "pc-masc-sortie") setPhase("cachee");
      }}
      className={`fixed bottom-3 left-3 z-40 flex items-end gap-1 ${phase === "sortie" ? "pc-masc-sortie" : ""}`}
    >
      <Mascotte className="pc-masc-respire h-[76px] w-[76px] shrink-0" />

      {/* bulle façon BD : contour encré, ombre décalée, queue vers la mascotte */}
      <div className="pc-bulle relative mb-12 w-[min(16.5rem,calc(100vw-7.5rem))] rounded-2xl border-2 border-[#0b1623] bg-white px-4 py-3 shadow-[4px_4px_0_#0b1623]">
        <span
          aria-hidden
          className="absolute -left-[9px] bottom-3 h-4 w-4 rotate-45 border-b-2 border-l-2 border-[#0b1623] bg-white"
        />
        <button
          type="button"
          onClick={() => setPhase("sortie")}
          aria-label="Fermer"
          className="absolute right-2 top-1.5 text-sm text-ink-soft transition-colors hover:text-ink"
        >
          ✕
        </button>
        <p className="relative pr-4 text-[14px] font-bold leading-snug text-ink">
          Bonjour&nbsp;! Une question, une suggestion&nbsp;?
        </p>
        <p className="relative mt-0.5 text-[12.5px] leading-snug text-ink-soft">
          Écrivez-nous, nous vous répondrons.
        </p>
        <Link
          href="/contact"
          className="pc-btn-accent relative mt-2.5 inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-white"
        >
          Écrivez-nous
        </Link>
      </div>
    </div>
  );
}
