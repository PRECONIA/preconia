/* Contenus éditoriaux du hub CSAR (FAQ synchronisée avec le JSON-LD, métiers, intentions de
   recherche). Formulations tirées du guide de codage ATIH — version n°1 2026. */

export const CSAR_FAQ: { q: string; a: string }[] = [
  {
    q: "Qu'est-ce que le CSAR ?",
    a: "Le CSAR (Catalogue spécifique des actes de réadaptation) est la nomenclature de l'ATIH qui décrit les actes de réadaptation réalisés par les professionnels des établissements de soins médicaux et de réadaptation (SMR), pour le recueil PMSI. Issu de la simplification du CSARR, il regroupe 512 anciens actes en 146 actes, répartis en 11 chapitres.",
  },
  {
    q: "Quand le CSAR remplace-t-il le CSARR ?",
    a: "Le CSAR est destiné à remplacer le CSARR pour le codage des actes à partir du 1er janvier 2027. Depuis mars 2025, les établissements peuvent coder avec l'une ou l'autre des deux nomenclatures.",
  },
  {
    q: "Comment trouver l'équivalent CSAR d'un ancien code CSARR ?",
    a: "Tapez l'ancien code (par exemple ALR+073) dans le moteur : il affiche l'acte CSAR proposé par la table d'aide au codage de l'ATIH (annexe 4 du guide). Pour une liste de codes, collez-la dans le transcodeur CSARR → CSAR. Trois actes CSARR n'ont pas d'équivalent (ANQ+179, EQQ+206, HSM+297) et neuf actes CSAR sont nouveaux.",
  },
  {
    q: "Comment se lit un code CSAR ?",
    a: "Un code CSAR compte 5 caractères : 2 chiffres pour le chapitre (01 fonctions cérébrales … 11 activités et participation), une lettre pour l'objectif (E évaluation, S séance, M mise à disposition d'appareillage, P préparation ou suivi de dossier) et 2 chiffres de compteur. Exemple : 07S07, séance de réadaptation des fonctions de la marche.",
  },
  {
    q: "Quels sont les modulateurs du CSAR ?",
    a: "Modulateurs de temps T0 à T4 (pour 32 actes), de lieu L1 (hors établissement), L2 (lieu d'activité du patient) et L3 (autre établissement), de technicité sur plateau technique spécialisé QM (balnéothérapie), QI (isocinétisme), QF (rééducation intensive des membres inférieurs), QS (membre supérieur), QQ (analyse quantifiée de la marche) et QC (retour à la conduite), avec un niveau ou module 1 ou 2 pour QS, QQ et QC. S'y ajoutent les modalités collective et pluriprofessionnelle. Chaque acte n'autorise que certaines combinaisons (annexe 3).",
  },
  {
    q: "Les rééducateurs libéraux codent-ils en CSAR ?",
    a: "Oui lorsqu'ils interviennent pour un établissement SMR : tous les actes de réadaptation réalisés par un professionnel externe à l'établissement, quel que soit son mode de rémunération, doivent être décrits par un acte CSAR. En cabinet ou à domicile hors SMR, les actes des auxiliaires médicaux relèvent de la NGAP (lettres clés AMK, AMO, AMY…).",
  },
  {
    q: "Combien de séances CSAR peut-on coder par jour ?",
    a: "Une séance réalisée dans sa totalité peut être codée deux fois par jour calendaire pour un même type d'intervenant et un même plateau technique (une le matin, une l'après-midi). Plus de deux séances quotidiennes sont admises pour l'éducation thérapeutique et pour les séances de posture, d'étirement et/ou de compression cutanée.",
  },
  {
    q: "L'aide au codage PRECONIA est-elle opposable ?",
    a: "Non. C'est une aide à la recherche, indicative et gratuite, construite à partir du guide officiel de l'ATIH. Seul le guide de codage CSAR publié par l'ATIH fait foi. Aucune donnée patient n'est saisie ni conservée.",
  },
];

/** Métiers de la réadaptation : code intervenant (tableau 3 du guide) et actes les plus courants. */
export const CSAR_METIERS: { metier: string; code: string; actes: string[]; texte: string }[] = [
  {
    metier: "Masseurs-kinésithérapeutes",
    code: "22",
    actes: ["07E03", "07S03", "07S06", "07S07", "07S10", "04S08", "04S03"],
    texte: "fonctions ostéoarticulaires et neuro-sensitivo-motrices, marche, équilibre, désencombrement, drainage lymphatique, réentrainement à l'effort",
  },
  {
    metier: "Ergothérapeutes",
    code: "27",
    actes: ["11E01", "11S01", "11E09", "09E07", "09E08", "09S05", "01S04"],
    texte: "activités de la vie quotidienne, lieu de vie, évaluation et apprentissage des fauteuils roulants, orthèses et aides techniques, conduite automobile",
  },
  {
    metier: "Orthophonistes",
    code: "24",
    actes: ["01E04", "01S07", "05E01", "05S01", "03S01", "03S02", "01S08"],
    texte: "langage et cognition mathématique, déglutition et oralité, voix, articulation et parole, communication du patient non communiquant",
  },
  {
    metier: "Psychomotriciens",
    code: "28",
    actes: ["01E03", "01S06", "01S10", "01S12"],
    texte: "fonctions psychomotrices, conscience corporelle, thérapie psychocorporelle",
  },
  {
    metier: "Neuropsychologues et psychologues",
    code: "33 / 30",
    actes: ["01E01", "01E02", "01S01", "01S02", "01E06", "01S09"],
    texte: "évaluation analytique ou globale des fonctions cognitives, mémoire, attention et fonctions exécutives, évaluation psychologique, psychothérapie",
  },
  {
    metier: "Enseignants en activité physique adaptée",
    code: "70",
    actes: ["04E01", "04S01", "04S02", "07S08", "07S15", "11S09"],
    texte: "adaptation et réentrainement à l'effort, renforcement musculaire, activités physiques sportives et non sportives",
  },
  {
    metier: "Diététiciens",
    code: "26",
    actes: ["05E03", "05E04", "05E05", "05S03", "05E06"],
    texte: "évaluations diététiques, stratégie nutritionnelle simple ou complexe, nutrition artificielle",
  },
  {
    metier: "Orthoptistes",
    code: "25",
    actes: ["02E01", "02S01", "02S02"],
    texte: "fonctions visuelles du patient déficient visuel, basse vision, réadaptation oculomotrice",
  },
  {
    metier: "Assistants de service social",
    code: "62",
    actes: ["11E08", "11S12", "11P02", "11P03", "11P04"],
    texte: "situation sociale, suivi social, dossiers de prestation, de protection et de relogement",
  },
  {
    metier: "Orthoprothésistes et podo-orthésistes",
    code: "31 / 32",
    actes: ["09E02", "09M02", "09E05", "09M05", "09S04"],
    texte: "évaluation préalable, mise à disposition et apprentissage des orthèses et prothèses",
  },
];

export const CSAR_KEYWORDS = [
  "CSAR",
  "codage CSAR",
  "catalogue spécifique des actes de réadaptation",
  "CSAR 2026",
  "CSAR 2027",
  "CSARR",
  "CSARR CSAR",
  "passage CSARR CSAR",
  "table de correspondance CSARR CSAR",
  "transcodage CSARR CSAR",
  "codes CSAR",
  "liste des actes CSAR",
  "modulateurs CSAR",
  "guide de codage CSAR ATIH",
  "PMSI SMR",
  "codage SMR",
  "actes de réadaptation",
  "codage kinésithérapeute SMR",
  "codage ergothérapeute",
  "codage orthophoniste SMR",
  "codage APA SMR",
  "code intervenant CSAR",
];
