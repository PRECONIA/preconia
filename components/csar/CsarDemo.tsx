"use client";

/* Démonstration vidéo du module CSAR : raccourcis vers le composant commun
   components/preconia/DemoVideo.tsx (invitation, lecteur, passage de relais à la mascotte). */

import { BoutonDemo as BoutonDemoModule, DemoVideo, DEMOS } from "@/components/preconia/DemoVideo";

export const DEMO_VIDEO = DEMOS.csar.video;
export const DEMO_AFFICHE = DEMOS.csar.affiche;

export function CsarDemo() {
  return <DemoVideo module="csar" />;
}

export function BoutonDemo({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <BoutonDemoModule module="csar" className={className}>
      {children}
    </BoutonDemoModule>
  );
}
