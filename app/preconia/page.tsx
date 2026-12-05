import type { Metadata } from "next";
import { WalkerProvider } from "@/lib/walker/WalkerProvider";
import { WalkerShell } from "@/components/preconia/WalkerShell";
import { WheelchairBackground } from "@/components/preconia/WheelchairBackground";
import { SeoContent } from "@/components/preconia/SeoContent";
import { SourcesVph } from "@/components/preconia/SourcesVph";

/* Titre centré sur « aide à la prescription » (l'outil) ; le guide /prescription-fauteuil-roulant
   vise « prescription fauteuil roulant » (l'information) : deux pages, deux intentions. */
const TITLE = "Aide à la prescription des fauteuils roulants (VPH) — outil gratuit | PRECONIA";
const DESCRIPTION =
  "Outil gratuit d'aide à la prescription des fauteuils roulants et VPH (nomenclature 2025) : catégorie LPPR, prescripteur habilité, codes LPP et tarifs, adjonctions, positionnement PAP, forfaits, location LCD/LLD, cumul et fiches officielles à remplir. Aide non opposable, conçue par un médecin MPR.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/preconia" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "https://preconia.fr/preconia", siteName: "PRECONIA", type: "website", locale: "fr_FR" },
};

export default function PreconiaPage() {
  return (
    <>
      <WalkerProvider>
        <WheelchairBackground />
        <WalkerShell />
      </WalkerProvider>
      {/* Contenu éditorial indexable (présentation + FAQ + JSON-LD) — rendu serveur.
          Masqué pendant le parcours (body[data-walker="on"], posé par WalkerShell). */}
      <div className="pc-hide-in-walk">
        <SeoContent />
        <SourcesVph />
      </div>
    </>
  );
}
