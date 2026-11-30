/* PRECONIA Scores — rachis : incapacité lombaire et cervicale. */

import { oui } from "@/lib/scores/dsl";
import type { Score } from "@/lib/scores/types";

export const RACHIS: Score[] = [
  {
    slug: "eifel-roland-morris",
    nom: "Échelle EIFEL (Roland-Morris)",
    sigle: "EIFEL",
    domaine: "rachis",
    resume:
      "Échelle d'incapacité fonctionnelle pour l'évaluation des lombalgies, version française validée du questionnaire de Roland-Morris : 24 affirmations cochées si elles décrivent l'état du jour ; score de 0 à 24.",
    population: "Adulte lombalgique.",
    passation: "Auto-questionnaire : le patient coche les phrases qui le décrivent aujourd'hui, en raison de son dos.",
    duree: "5 min",
    mode: "complet",
    licence: "Questionnaire de Roland et Morris (1983), libre d'utilisation. Traduction indicative : la version EIFEL validée (Coste 1993) fait foi pour la passation.",
    references: [
      { texte: "Roland M, Morris R. A study of the natural history of back pain. Part I: development of a reliable and sensitive measure of disability in low-back pain. Spine. 1983;8(2):141-4.", pmid: "6222486", doi: "10.1097/00007632-198303000-00004", role: "Publication princeps" },
      { texte: "Coste J, Le Parc JM, Berge E, Delecoeuillerie G, Paolaggi JB. Validation française d'une échelle d'incapacité fonctionnelle pour l'évaluation des lombalgies (EIFEL). Rev Rhum Ed Fr. 1993;60(5):335-41.", pmid: "8167640", role: "Validation française" },
    ],
    items: [
      "Je reste à la maison la plupart du temps",
      "Je change souvent de position pour soulager mon dos",
      "Je marche plus lentement que d'habitude",
      "Je ne fais plus aucune des tâches que j'avais l'habitude de faire à la maison",
      "Je me tiens à la rampe pour monter les escaliers",
      "Je m'allonge plus souvent pour me reposer",
      "Je dois me tenir à quelque chose pour me lever d'un fauteuil",
      "J'essaie d'obtenir que d'autres fassent les choses à ma place",
      "Je m'habille plus lentement que d'habitude",
      "Je ne reste debout que de courts moments",
      "J'essaie de ne pas me pencher ni m'agenouiller",
      "J'ai du mal à me lever d'une chaise",
      "J'ai mal au dos la plupart du temps",
      "J'ai du mal à me retourner dans mon lit",
      "J'ai moins d'appétit",
      "J'ai du mal à mettre mes chaussettes ou mes collants",
      "Je ne marche que sur de courtes distances",
      "Je dors moins bien",
      "Je m'habille avec l'aide de quelqu'un",
      "Je reste assis la plus grande partie de la journée",
      "J'évite les gros travaux à la maison",
      "Je suis plus irritable et de plus mauvaise humeur que d'habitude",
      "Je monte les escaliers plus lentement que d'habitude",
      "Je reste au lit la plupart du temps",
    ].map((l, i) => oui(`e${i + 1}`, `${i + 1}. ${l}`)),
    resultat: { agregat: { mode: "somme" }, sur: 24, sens: "0 = aucune incapacité ; 24 = incapacité maximale." },
    interpretation: ["Une variation de 2 à 3 points, ou de 30 % du score initial, est considérée comme cliniquement pertinente."],
    motsCles: ["EIFEL", "Roland-Morris", "lombalgie incapacité", "RMDQ"],
  },
];
