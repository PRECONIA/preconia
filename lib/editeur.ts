/* Identité de l'éditeur et des prestataires — source unique des mentions légales (LCEN, art. 1-1),
   de la page « Données personnelles » (RGPD, art. 13) et du pied de page. Toute évolution de
   l'hébergement, de la messagerie ou de la mesure d'audience se reporte ICI, puis dans
   docs/rgpd/registre-des-traitements.md, et la date MAJ_DONNEES_PERSONNELLES est avancée. */

/** Éditeur personne physique, à titre non professionnel : seuls son nom et le contact du projet
    sont publiés ; ses éléments d'identification personnelle sont communiqués à l'hébergeur
    (LCEN, art. 1-1, II). Ne pas ajouter d'adresse ni de téléphone sans son accord. */
export const EDITEUR = {
  civilite: "Dr",
  nom: "Thomas BREDEL",
  /** Adresse de contact publique du projet (n'est PAS l'adresse personnelle de l'éditeur). */
  email: "preconia@outlook.fr",
} as const;

export const NOM_EDITEUR = `${EDITEUR.civilite} ${EDITEUR.nom}`;

/** Hébergeur (LCEN, art. 1-1, I, 4°) — mentions légales publiées par OVH SAS. */
export const HEBERGEUR = {
  nom: "OVH SAS",
  forme: "SAS au capital de 50 000 000 €",
  rcs: "RCS Lille Métropole 424 761 419",
  adresse: "2 rue Kellermann, 59100 Roubaix, France",
  telephone: "1007 depuis la France ; +33 9 72 10 10 07 depuis l'étranger",
  site: "https://www.ovhcloud.com/fr/",
  centre: "Gravelines (Nord, France)",
} as const;

/** Messagerie qui reçoit les messages de contact (LCEN, art. 1-1, I, 5°). */
export const MESSAGERIE = {
  service: "Outlook.com",
  societe: "Microsoft Ireland Operations Limited",
  adresse: "One Microsoft Place, South County Business Park, Leopardstown, Dublin 18, Irlande",
  confidentialite: "https://privacy.microsoft.com/fr-fr/privacystatement",
} as const;

export const INSTAGRAM = { url: "https://www.instagram.com/preconiavph/", compte: "@preconiavph" } as const;
export const DEPOT_GITHUB = "https://github.com/PRECONIA/preconia";

/** Durées de conservation annoncées — à garder alignées sur la configuration du serveur
    (deploy/Caddyfile pour le journal d'accès, deploy/installer-serveur.sh pour les journaux système,
    deploy/umami-purge.* pour la mesure d'audience). */
export const CONSERVATION = {
  journaux: "14 jours",
  /** journaux système (SSH, pare-feu, erreurs TLS) : deploy/installer-serveur.sh */
  systeme: "5 semaines",
  audience: "25 mois",
  contact: "3 ans après notre dernier échange",
} as const;

/** Dernière mise à jour des pages « Mentions légales » et « Données personnelles » (AAAA-MM-JJ). */
export const MAJ_DONNEES_PERSONNELLES = "2026-12-05";
