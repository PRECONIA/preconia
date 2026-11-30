/* PRECONIA Scores — autonomie ; risque d'escarre. */

import { ch } from "@/lib/scores/dsl";
import type { Item, Score } from "@/lib/scores/types";

const BANDES_BARTHEL = [
  { max: 20, label: "Dépendance totale", niveau: "severe" as const },
  { max: 60, label: "Dépendance sévère", niveau: "severe" as const },
  { max: 90, label: "Dépendance modérée", niveau: "modere" as const },
  { max: 99, label: "Dépendance légère", niveau: "leger" as const },
  { max: 100, label: "Indépendance", niveau: "normal" as const },
];

/** Barthel modifié (Shah 1989) : cinq niveaux, valeurs propres à chaque item. */
const NIV_SHAH = ["Incapable d'effectuer l'activité", "Aide importante", "Aide modérée", "Aide minimale ou surveillance", "Indépendant"];
const shah = (id: string, label: string, valeurs: number[], extra: Partial<Item> = {}): Item =>
  ch(id, label, valeurs.map((v, i) => ({ v, l: `${NIV_SHAH[i]} (${v})` })), extra);

export const AUTONOMIE: Score[] = [
  {
    slug: "index-de-barthel",
    nom: "Index de Barthel",
    sigle: "IB",
    domaine: "autonomie",
    resume: "Autonomie dans 10 activités de la vie quotidienne, de 0 (dépendance totale) à 100 (indépendance), par pas de 5.",
    population: "Adulte, en particulier après AVC et en gériatrie.",
    passation: "Hétéro-évaluation par observation ou interrogatoire du patient et des soignants.",
    duree: "5 à 10 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique (Mahoney et Barthel, 1965).",
    references: [
      { texte: "Mahoney FI, Barthel DW. Functional evaluation: the Barthel Index. Md State Med J. 1965;14:61-5.", pmid: "14258950", role: "Publication princeps" },
      { texte: "Shah S, Vanclay F, Cooper B. Improving the sensitivity of the Barthel Index for stroke rehabilitation. J Clin Epidemiol. 1989;42(8):703-9.", pmid: "2760661", doi: "10.1016/0895-4356(89)90065-6", role: "Seuils d'interprétation" },
    ],
    consignes: ["Coter ce que le patient fait réellement, et non ce qu'il pourrait faire. Le recours à une aide technique n'empêche pas la cotation « indépendant »."],
    items: [
      ch("alim", "Alimentation", "10=Indépendant|5=Aide nécessaire (couper, beurrer…)|0=Dépendant"),
      ch("bain", "Bain ou douche", "5=Indépendant|0=Dépendant"),
      ch("toil", "Toilette personnelle (visage, cheveux, dents, rasage)", "5=Indépendant|0=Aide nécessaire"),
      ch("hab", "Habillage", "10=Indépendant (boutons, fermetures, lacets)|5=Aide nécessaire, fait au moins la moitié seul|0=Dépendant"),
      ch("int", "Contrôle intestinal", "10=Continent|5=Accidents occasionnels|0=Incontinent"),
      ch("ves", "Contrôle vésical", "10=Continent|5=Accidents occasionnels|0=Incontinent, ou sondé et incapable de gérer la sonde"),
      ch("wc", "Utilisation des toilettes", "10=Indépendant|5=Aide partielle|0=Dépendant"),
      ch("transf", "Transferts lit – fauteuil", "15=Indépendant|10=Aide minime ou surveillance|5=Aide importante (une ou deux personnes), peut s'asseoir|0=Incapable, pas d'équilibre assis"),
      ch("depl", "Déplacements", "15=Marche indépendante sur 50 m (aide technique possible, sauf déambulateur à roulettes)|10=Marche avec l'aide d'une personne sur 50 m|5=Indépendant en fauteuil roulant sur 50 m|0=Immobile ou moins de 50 m"),
      ch("esc", "Escaliers", "10=Indépendant|5=Aide ou surveillance|0=Incapable"),
    ],
    resultat: { agregat: { mode: "somme" }, sur: 100, bandes: BANDES_BARTHEL },
    interpretation: ["Repères (Shah 1989) : 0–20 dépendance totale, 21–60 sévère, 61–90 modérée, 91–99 légère, 100 indépendance."],
    motsCles: ["Barthel", "index de Barthel", "autonomie AVQ", "score de Barthel"],
  },
  {
    slug: "barthel-modifie-shah",
    nom: "Index de Barthel modifié (Shah)",
    sigle: "MBI",
    domaine: "autonomie",
    resume:
      "Version de Shah (1989) : chaque activité est cotée en cinq niveaux, de « incapable » à « indépendant », ce qui rend l'index plus sensible au changement. Total sur 100.",
    population: "Adulte en réadaptation, notamment après AVC.",
    passation: "Hétéro-évaluation par observation.",
    duree: "10 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique.",
    references: [
      { texte: "Shah S, Vanclay F, Cooper B. Improving the sensitivity of the Barthel Index for stroke rehabilitation. J Clin Epidemiol. 1989;42(8):703-9.", pmid: "2760661", doi: "10.1016/0895-4356(89)90065-6", role: "Publication princeps" },
    ],
    consignes: ["L'item « fauteuil roulant » n'est coté que si le patient ne marche pas (déambulation cotée 0)."],
    items: [
      shah("hyg", "Hygiène personnelle", [0, 1, 3, 4, 5]),
      shah("bain", "Bain ou douche", [0, 1, 3, 4, 5]),
      shah("alim", "Alimentation", [0, 2, 5, 8, 10]),
      shah("wc", "Utilisation des toilettes", [0, 2, 5, 8, 10]),
      shah("esc", "Escaliers", [0, 2, 5, 8, 10]),
      shah("hab", "Habillage", [0, 2, 5, 8, 10]),
      shah("int", "Contrôle intestinal", [0, 2, 5, 8, 10]),
      shah("ves", "Contrôle vésical", [0, 2, 5, 8, 10]),
      shah("marche", "Déambulation", [0, 3, 8, 12, 15]),
      shah("fr", "Fauteuil roulant (si incapable de marcher)", [0, 1, 3, 4, 5], { si: { item: "marche", valeurs: [0] } }),
      shah("transf", "Transferts lit – fauteuil", [0, 3, 8, 12, 15]),
    ],
    resultat: { agregat: { mode: "somme" }, sur: 100, bandes: BANDES_BARTHEL },
    interpretation: ["Mêmes repères que l'index original (Shah 1989) : 0–20 dépendance totale, 21–60 sévère, 61–90 modérée, 91–99 légère, 100 indépendance."],
    motsCles: ["Barthel modifié", "MBI", "Shah"],
  },
  {
    slug: "iadl-lawton-activites-instrumentales",
    nom: "Échelle des activités instrumentales de la vie quotidienne de Lawton",
    sigle: "IADL",
    domaine: "autonomie",
    resume:
      "Huit activités instrumentales (téléphone, courses, repas, ménage, linge, transports, médicaments, finances), cotées 1 (autonome) ou 0. Le sous-score à quatre items (AIVQ simplifiée) est un outil de repérage cognitif.",
    population: "Personne âgée vivant à domicile.",
    passation: "Hétéro-évaluation auprès du patient et d'un proche.",
    duree: "5 à 10 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique.",
    references: [
      { texte: "Lawton MP, Brody EM. Assessment of older people: self-maintaining and instrumental activities of daily living. Gerontologist. 1969;9(3):179-86.", pmid: "5349366", role: "Publication princeps" },
      { texte: "Barberger-Gateau P, Commenges D, Gagnon M, Letenneur L, Sauvel C, Dartigues JF. Instrumental activities of daily living as a screening tool for cognitive impairment and dementia in elderly community dwellers. J Am Geriatr Soc. 1992;40(11):1129-34.", pmid: "1401698", doi: "10.1111/j.1532-5415.1992.tb01802.x", role: "Version à quatre items (PAQUID)" },
    ],
    items: [
      ch("tel", "Utiliser le téléphone", "1=Se sert du téléphone de sa propre initiative, cherche et compose les numéros|1=Compose quelques numéros bien connus|1=Répond au téléphone mais n'appelle pas|0=N'utilise pas du tout le téléphone"),
      ch("courses", "Faire les courses", "1=Fait toutes ses courses seul|0=Fait seul de petits achats|0=Doit être accompagné pour toute course|0=Incapable de faire les courses"),
      ch("repas", "Préparer les repas", "1=Prévoit, prépare et sert seul des repas adéquats|0=Prépare des repas adéquats si les ingrédients sont fournis|0=Réchauffe des plats ou prépare des repas sans régime adéquat|0=A besoin que les repas soient préparés et servis"),
      ch("menage", "Entretenir la maison", "1=Entretient la maison seul ou avec une aide occasionnelle pour les gros travaux|1=Effectue des tâches légères (vaisselle, lit)|1=Effectue des tâches légères sans maintenir une propreté acceptable|1=A besoin d'aide pour tous les travaux|0=Ne participe à aucune tâche ménagère"),
      ch("linge", "Faire la lessive", "1=Fait toute sa lessive|1=Lave les petites affaires|0=Toute la lessive est faite par d'autres"),
      ch("transp", "Utiliser les moyens de transport", "1=Voyage seul en transports en commun ou conduit sa voiture|1=Organise ses déplacements en taxi, sans transports en commun|1=Utilise les transports en commun accompagné|0=Déplacements limités en taxi ou en voiture, accompagné|0=Ne se déplace pas du tout"),
      ch("medic", "Prendre ses médicaments", "1=Prend seul ses médicaments, à la bonne dose et à l'heure|0=Prend ses médicaments s'ils sont préparés à l'avance en doses séparées|0=Incapable de prendre seul ses médicaments"),
      ch("fin", "Gérer son budget", "1=Gère seul ses finances (budget, chèques, factures, banque)|1=Gère les dépenses courantes, aide pour la banque et les gros achats|0=Incapable de gérer l'argent"),
    ],
    resultat: { agregat: { mode: "somme" }, sur: 8, sens: "De 0 (dépendance) à 8 (autonomie pour les huit activités)." },
    sousScores: [
      {
        id: "aivq4",
        label: "AIVQ simplifiée (téléphone, transports, médicaments, budget)",
        agregat: { mode: "somme", items: ["tel", "transp", "medic", "fin"] },
        sur: 4,
        bandes: [
          { max: 3, label: "Au moins une dépendance : rechercher un trouble cognitif", niveau: "modere" },
          { max: 4, label: "Autonome pour les quatre activités", niveau: "normal" },
        ],
      },
    ],
    interpretation: ["Toute perte d'autonomie récente pour une activité instrumentale doit faire rechercher une cause (troubles cognitifs, dépression, affection somatique)."],
    motsCles: ["IADL", "Lawton", "AIVQ", "activités instrumentales"],
  },
  {
    slug: "norton-risque-escarre",
    nom: "Échelle de Norton",
    sigle: "Norton",
    domaine: "escarre",
    resume: "Évaluation du risque d'escarre en cinq critères cotés de 1 à 4 ; un total de 14 ou moins signale un risque.",
    population: "Personne âgée hospitalisée ou en établissement.",
    passation: "Hétéro-évaluation infirmière.",
    duree: "2 min",
    mode: "complet",
    licence: "Domaine public.",
    references: [
      { texte: "Norton D, McLaren R, Exton-Smith AN. An investigation of geriatric nursing problems in hospital. London: National Corporation for the Care of Old People; 1962.", role: "Publication princeps" },
    ],
    items: [
      ch("phy", "État physique général", "4=Bon|3=Moyen|2=Médiocre|1=Très mauvais"),
      ch("men", "État mental", "4=Alerte|3=Apathique|2=Confus|1=Stuporeux"),
      ch("act", "Activité", "4=Ambulant|3=Marche avec aide|2=Assis au fauteuil|1=Alité"),
      ch("mob", "Mobilité", "4=Totale|3=Légèrement limitée|2=Très limitée|1=Immobile"),
      ch("inc", "Incontinence", "4=Aucune|3=Occasionnelle|2=Urinaire habituelle|1=Urinaire et fécale"),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 20,
      bandes: [
        { max: 12, label: "Risque élevé (≤ 12)", niveau: "severe" },
        { max: 14, label: "Risque (13–14)", niveau: "modere" },
        { max: 20, label: "Risque faible (> 14)", niveau: "normal" },
      ],
      sens: "Plus le score est bas, plus le risque est élevé.",
    },
    motsCles: ["Norton", "risque d'escarre", "échelle de Norton"],
  },
];

