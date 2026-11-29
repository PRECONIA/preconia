/* PRECONIA Scores — modèle de données des échelles, scores et tests.
   Une définition est purement déclarative et sérialisable (aucune fonction) : la page serveur
   la transmet telle quelle au formulaire client, qui la calcule avec lib/scores/moteur.ts.
   Les rares calculs non réductibles à une somme, une moyenne ou un pourcentage sont nommés
   (`special`) et implémentés une seule fois dans lib/scores/speciaux.ts. */

export type DomaineId =
  | "douleur"
  | "effort"
  | "humeur"
  | "autonomie"
  | "qualite-vie"
  | "escarre"
  | "genou"
  | "hanche"
  | "pied"
  | "epaule-coude"
  | "main"
  | "rachis"
  | "neuro"
  | "cognition"
  | "medullaire"
  | "neurodegeneratif"
  | "equilibre"
  | "fragilite";

/** Niveau d'alerte d'une bande d'interprétation (couleur du résultat). */
export type Niveau = "normal" | "leger" | "modere" | "severe" | "info";

export type Option = { v: number; l: string };

export type Condition = { item: string; valeurs: number[] };

export type Item = {
  id: string;
  /** libellé court (thème de l'item ou consigne de cotation) */
  label: string;
  type: "choix" | "nombre" | "texte";
  /** précision affichée sous le libellé */
  aide?: string;
  /** regroupement visuel (sous-partie du questionnaire) */
  section?: string;
  options?: Option[];
  min?: number;
  max?: number;
  step?: number;
  unite?: string;
  /** item non compté dans la complétude (ex. question sur un deuxième côté) */
  facultatif?: boolean;
  /** affiché seulement si la condition est remplie (valeur de l'option choisie) */
  si?: Condition;
  /** présentation compacte en ligne de pastilles (échelles 0–10, Likert) */
  compact?: boolean;
  /** item numérique saisi au curseur (EVA), avec ancres gauche / droite */
  curseur?: boolean;
  ancres?: [string, string];
};

/** Mode d'agrégation d'un groupe d'items. */
export type Agregat =
  | { mode: "somme"; items?: string[] }
  | { mode: "moyenne"; items?: string[] }
  /** somme / somme des maxima des items répondus × 100 */
  | { mode: "pourcent"; items?: string[] }
  /** 100 − pourcentage (WORC : 0 = pire, 100 = aucune gêne) */
  | { mode: "pourcent-inverse"; items?: string[] }
  /** KOOS / HOOS : 100 − moyenne × 25 (0 = pire, 100 = aucun problème) */
  | { mode: "koos"; items: string[] }
  /** DASH / QuickDASH : (moyenne − 1) × 25 */
  | { mode: "dash"; items: string[] }
  /** valeur d'un item unique */
  | { mode: "valeur"; item: string }
  /** pas de total (cotation par muscle, profil…) */
  | { mode: "aucun" }
  /** calcul nommé (lib/scores/speciaux.ts) */
  | { mode: "special"; fn: string };

/** Bande d'interprétation : s'applique si valeur ≤ max (bandes triées par max croissant). */
export type Bande = { max: number; label: string; niveau: Niveau };

export type SousScore = {
  id: string;
  label: string;
  agregat: Agregat;
  /** borne haute affichée (« / 36 ») */
  sur?: number;
  unite?: string;
  decimales?: number;
  /** nombre minimal d'items répondus pour que le sous-score soit calculé */
  minReponses?: number;
  bandes?: Bande[];
};

export type Reference = {
  /** citation au format Vancouver abrégé */
  texte: string;
  pmid?: string;
  doi?: string;
  /** rôle de la référence (publication princeps, validation française, seuils…) */
  role?: string;
};

export type Score = {
  slug: string;
  nom: string;
  /** sigle usuel (affiché en monospace) */
  sigle?: string;
  domaine: DomaineId;
  /** une à deux phrases : ce que mesure l'instrument */
  resume: string;
  population: string;
  /** passation : hétéro-évaluation, auto-questionnaire, test chronométré… */
  passation: string;
  duree?: string;
  /**
   * complet : items et cotations détaillés (instrument libre ou du domaine public) ;
   * saisie : instrument protégé ou dont seule la version officielle fait foi — PRECONIA
   * ne reproduit pas le questionnaire et calcule à partir des cotations saisies.
   */
  mode: "complet" | "saisie";
  licence: string;
  lienOfficiel?: { label: string; url: string };
  references: Reference[];
  /** consignes générales de passation ou de cotation */
  consignes?: string[];
  items: Item[];
  /** résultat principal */
  resultat: {
    label?: string;
    agregat: Agregat;
    sur?: number;
    unite?: string;
    decimales?: number;
    /** nombre minimal d'items répondus pour un résultat (défaut : tous les items obligatoires) */
    minReponses?: number;
    bandes?: Bande[];
    /** sens de lecture, affiché sous le résultat */
    sens?: string;
  };
  sousScores?: SousScore[];
  /** repères d'interprétation complémentaires (texte) */
  interpretation?: string[];
  motsCles?: string[];
  /** paramètres d'un calcul spécial */
  params?: Record<string, number | string>;
};

export type Reponses = Record<string, number | string | undefined>;

export type LigneResultat = { label: string; texte: string; niveau?: Niveau };

export type Resultat = {
  complet: boolean;
  repondus: number;
  attendus: number;
  principal?: { valeur: number; texte: string };
  bande?: { label: string; niveau: Niveau };
  details: LigneResultat[];
  alertes: string[];
};

/** Entrée du catalogue (y compris les instruments en préparation). */
export type EntreeCatalogue = {
  slug: string;
  nom: string;
  sigle?: string;
  domaine: DomaineId;
  statut: "complet" | "saisie" | "preparation";
  /** texte indexé par le moteur (résumé, population, mots-clés) — absent si en préparation */
  resume?: string;
  population?: string;
  duree?: string;
  motsCles?: string[];
};

/** Valeur d'un agrégat ou d'un calcul spécial. */
export type ValeurAgregat = {
  valeur?: number;
  repondus: number;
  attendus: number;
  /** borne haute propre au calcul (remplace resultat.sur) */
  sur?: number;
  /** bande imposée par le calcul (seuils dépendant de l'âge, du sexe…) */
  bande?: { label: string; niveau: Niveau };
  details?: LigneResultat[];
  alertes?: string[];
  /** complétude imposée par le calcul (profils sans total) */
  complet?: boolean;
  /** texte du résultat principal imposé (profil EQ-5D « 11223 »…) */
  texte?: string;
};
