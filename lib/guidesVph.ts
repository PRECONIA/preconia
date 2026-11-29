/* Contenu partagé des guides VPH (guide de prescription et pages des documents officiels) :
   date de mise à jour, auteur, documents du parcours. Les règles par catégorie (palier de
   prescripteur, fiches, accord préalable, modes) sont lues dans data/devices.json : une seule
   source, la même que le parcours guidé. */

import { devices } from "@/lib/data";

/** Dernière mise à jour éditoriale des guides VPH (sitemap + date affichée). */
export const MAJ_GUIDES_VPH = "2026-11-29";
export const MAJ_GUIDES_VPH_FR = "29 novembre 2026";

export const AUTEUR_VPH = {
  nom: "Dr Thomas Bredel",
  qualite: "Médecin spécialiste en médecine physique et de réadaptation (MPR), Rouen",
};

/** Libellé court du palier de prescripteur (le libellé complet est dans devices.json). */
export const PALIER_COURT: Record<string, string> = {
  large: "Tout médecin ou ergothérapeute",
  spe: "Prescripteur compétent",
  pluri: "Équipe pluridisciplinaire",
};

/** Catégories soumises au parcours (fiche d'évaluation des besoins + fiche de préconisation). */
export const AVEC_FICHES = devices.filter((d) => d.fiche);
/** Catégories de prescription simple, sans fiche. */
export const SANS_FICHE = devices.filter((d) => !d.fiche);

export type DocumentVph = {
  slug: string;
  pdf: string;
  etape: string;
  court: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  role: string[];
  contenu: string[];
  faq: { q: string; a: string }[];
};

const codes = (l: { code: string }[]) => l.map((d) => d.code).join(", ");

export const DOCUMENTS_VPH: DocumentVph[] = [
  {
    slug: "fiche-evaluation-des-besoins-vph",
    pdf: "/docs/Fiche-evaluation-des-besoins-VPH.pdf",
    etape: "Étape 1",
    court: "Fiche d'évaluation des besoins",
    title: "Fiche d'évaluation des besoins VPH : modèle officiel à remplir en ligne",
    h1: "Fiche d'évaluation des besoins VPH, à remplir en ligne",
    description:
      "Le modèle officiel de la fiche d'évaluation des besoins VPH (étape 1 de la prescription d'un fauteuil roulant), à remplir dans le navigateur puis à imprimer : catégories concernées, qui la remplit, contenu, mode d'emploi.",
    intro:
      "La fiche d'évaluation des besoins est la première pièce du parcours de prescription des fauteuils roulants modulaires et électriques, des poussettes évolutives, des cycles et des scooters (nomenclature VPH 2025). Elle formalise l'évaluation du patient selon quatre critères, avec la prise de mesures. Le modèle officiel proposé ici est inchangé : seuls des champs de saisie ont été ajoutés pour le compléter dans le navigateur.",
    role: [
      "Elle documente l'évaluation des besoins du patient selon les quatre critères de la nomenclature : facteurs personnels, usage et activités, facteurs environnementaux, situation de santé (pathologie, caractère évolutif, comorbidités).",
      "Elle aboutit à une synthèse de la demande et à la catégorie de VPH envisagée, puis à l'attestation de l'évaluateur, qui déclare n'exercer ni comme consultant ni comme salarié d'un fabricant, d'un distributeur ou d'un prestataire.",
      "La fiche de préconisation est rédigée sur la base de cette évaluation ; les deux fiches font partie des pièces qui conditionnent le remboursement.",
    ],
    contenu: [
      "Identification du bénéficiaire et, le cas échéant, de l'assuré (à compléter à la main)",
      "1 — Facteurs personnels",
      "2 — Usage et activités",
      "3 — Facteurs environnementaux",
      "4 — Situation de santé : pathologie, anamnèse, caractère évolutif, comorbidités, problématique respiratoire",
      "Synthèse de la demande",
      "Catégorie de VPH envisagée, avec le rappel des indications de chaque catégorie",
      "Attestation et signature de l'évaluateur (à compléter à la main)",
    ],
    faq: [
      {
        q: "La fiche d'évaluation des besoins est-elle obligatoire ?",
        a: `Oui pour les catégories ${codes(AVEC_FICHES)}, à l'achat comme en location longue durée : elle fait partie des pièces qui conditionnent le remboursement. Elle n'est pas requise pour les catégories de prescription simple (${codes(SANS_FICHE)}), ni en location courte durée, dont le parcours est allégé.`,
      },
      {
        q: "Peut-on remplir la fiche d'évaluation sur ordinateur ?",
        a: "Oui : le PDF proposé ici s'ouvre dans le navigateur (Chrome, Edge, Firefox, Safari) ou dans un lecteur PDF. Cochez les cases et complétez les champs, puis enregistrez ou imprimez. Par précaution, l'identité du patient et du prescripteur, la date et la signature ne sont pas remplissables : elles se complètent à la main après impression.",
      },
      {
        q: "Le document a-t-il été modifié ?",
        a: "Non. Il s'agit du modèle officiel publié par le ministère chargé des personnes handicapées, avec sa mise en page d'origine ; seuls des champs de formulaire ont été posés par-dessus pour permettre la saisie.",
      },
    ],
  },
  {
    slug: "fiche-de-preconisation-vph",
    pdf: "/docs/Fiche-de-preconisation-VPH.pdf",
    etape: "Étape 2",
    court: "Fiche de préconisation",
    title: "Fiche de préconisation VPH : modèle officiel à remplir en ligne",
    h1: "Fiche de préconisation VPH, à remplir en ligne",
    description:
      "Le modèle officiel de la fiche de préconisation VPH (étape 2 de la prescription d'un fauteuil roulant), à remplir dans le navigateur : catégorie retenue, caractéristiques, mesures, adjonctions, PAP et devis. Mode d'emploi.",
    intro:
      "La fiche de préconisation est la deuxième étape du parcours de prescription d'un fauteuil roulant. Rédigée sur la base de la fiche d'évaluation des besoins, elle est transmise au distributeur pour le choix du fauteuil qui fera l'objet d'un essai par le patient. Le modèle officiel proposé ici est inchangé : seuls des champs de saisie ont été ajoutés pour le compléter dans le navigateur.",
    role: [
      "Elle fixe la catégorie de VPH retenue par le prescripteur ou l'équipe pluridisciplinaire avec le patient, et les caractéristiques attendues du fauteuil.",
      "Elle est transmise au distributeur, qui propose quatre modèles conformes ; le patient en essaie au moins deux, puis, pour les catégories modulaires, le fauteuil pré-choisi en conditions réelles d'utilisation.",
      "Elle fait partie des pièces qui conditionnent le remboursement, avec la fiche d'évaluation, le certificat de validation d'essai, le devis et la prescription définitive.",
    ],
    contenu: [
      "Identification du bénéficiaire et, le cas échéant, de l'assuré (à compléter à la main)",
      `Catégorie du VPH choisie (${codes(AVEC_FICHES)})`,
      "Caractéristiques du fauteuil : mode de propulsion, châssis, dossier, repose-pieds, accoudoirs, siège, roues, système de conduite",
      "Mesures anthropométriques du patient (schéma coté)",
      "Produits d'aide à la posture (PAP) : dossier et membres supérieurs (forfait PAP A), siège et membres inférieurs (forfait PAP B)",
      "Adjonctions facturables, avec leur code LPP",
      "Options ou adjonctions sur devis, en l'absence d'équivalent inscrit, avec la justification du besoin ; FRMS sur devis",
      "Attestation et signature du prescripteur (à compléter à la main)",
    ],
    faq: [
      {
        q: "Qui rédige la fiche de préconisation ?",
        a: "L'évaluateur qui a réalisé l'évaluation des besoins : le prescripteur compétent pour les FRM, FRMC, FRMA et FRMP, l'équipe pluridisciplinaire pour les FRMS, FRMV, FRE, FREP, FREV, POU_MRE, cycles et scooters. Elle est rédigée sur la base de la fiche d'évaluation des besoins.",
      },
      {
        q: "La fiche de préconisation est-elle requise en location courte durée ?",
        a: "Non. En location courte durée, le parcours est allégé : essai comparatif sans fiche d'évaluation ni fiche de préconisation. Les adjonctions n'y sont pas facturées en sus : elles sont incluses dans le forfait hebdomadaire de location.",
      },
      {
        q: "PRECONIA aide-t-il à remplir la fiche de préconisation ?",
        a: "Le parcours guidé de PRECONIA mène du profil fonctionnel à la catégorie, aux adjonctions facturables avec leurs codes LPP et aux forfaits de positionnement (PAP) : autant d'éléments à reporter sur la fiche. C'est une aide non opposable, qui ne remplace ni l'évaluation ni l'essai.",
      },
    ],
  },
  {
    slug: "certificat-validation-essai-vph",
    pdf: "/docs/Certificat-essai-conditions-reelles-VPH.pdf",
    etape: "Après l'essai",
    court: "Certificat de validation d'essai",
    title: "Certificat de validation d'essai VPH : modèle à remplir en ligne",
    h1: "Certificat de validation d'essai VPH, à remplir en ligne",
    description:
      "Le certificat de validation d'essai pour tout type de VPH (sauf FMP et FMPR), à remplir dans le navigateur : essai de 7 jours (48 h minimum), réglage adapté, conditions réelles, essai concluant. Mode d'emploi.",
    intro:
      "Le certificat de validation d'essai atteste que l'essai du fauteuil pré-choisi s'est déroulé dans les conditions prévues par la nomenclature VPH 2025. Il concerne tout type de VPH à l'exception des FMP et FMPR et fait partie des pièces qui conditionnent le remboursement. Le modèle officiel proposé ici est inchangé : seuls des champs de saisie ont été ajoutés.",
    role: [
      "La prescription définitive est établie lors d'une consultation post-évaluation, après une phase d'essai de 7 jours à compter de la livraison du fauteuil pré-choisi. À la demande expresse de l'usager, l'essai peut être raccourci, sans descendre sous 48 heures en conditions réelles d'utilisation.",
      "Le certificat consigne la catégorie et le modèle essayés, la date de livraison, la durée de l'essai et, le cas échéant, le motif d'une durée réduite.",
      "Il atteste que l'essai a été réalisé avec un réglage adapté, dans les conditions réelles d'utilisation, et qu'il est concluant. Il porte le cachet du distributeur et la signature de l'assuré.",
    ],
    contenu: [
      "Identification de l'assuré et, le cas échéant, du bénéficiaire (à compléter à la main)",
      "Catégorie (FRM, FRE…) et modèle du fauteuil essayé",
      "Date de livraison et durée de l'essai",
      "Motif d'une durée inférieure à 7 jours, à la demande expresse de l'assuré (48 heures minimum)",
      "Trois attestations OUI / NON : réglage adapté, conditions réelles d'utilisation, essai concluant",
      "Date, cachet du distributeur et signatures de l'assuré (à compléter à la main)",
    ],
    faq: [
      {
        q: "Combien de temps dure l'essai d'un fauteuil roulant ?",
        a: "Sept jours à compter de la livraison du fauteuil pré-choisi. À la demande expresse de l'usager, la durée peut être réduite, mais l'essai doit durer au moins 48 heures dans les conditions réelles d'utilisation ; le motif est alors indiqué sur le certificat.",
      },
      {
        q: "Le fauteuil peut-il être facturé avant la fin de l'essai ?",
        a: "Non : pour les catégories modulaires, aucune facturation du fauteuil ne peut intervenir avant la fin de l'essai en conditions réelles d'utilisation.",
      },
      {
        q: "Est-ce le même document que le certificat d'aptitude à la conduite ?",
        a: "Non. Le certificat d'aptitude à la conduite concerne les fauteuils électriques et les scooters : il atteste, après un essai préalable en présence d'une équipe pluridisciplinaire, que le patient maîtrise la conduite. Le certificat de validation d'essai, lui, clôt l'essai du fauteuil pré-choisi, pour toutes les catégories sauf les FMP et FMPR.",
      },
    ],
  },
];

export const documentVph = (slug: string) => DOCUMENTS_VPH.find((d) => d.slug === slug)!;
