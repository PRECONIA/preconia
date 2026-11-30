/* PRECONIA Scores — douleur : intensité, douleur neuropathique, hétéro-évaluation chez la
   personne non communicante, croyances et dimension psychologique. */

import { batterie, ch, ids, nb, oui, plage } from "@/lib/scores/dsl";
import type { Score } from "@/lib/scores/types";

const LIBRE = "Libre d'utilisation en pratique clinique, sous réserve de citer la publication d'origine.";
const DP = "Domaine public.";

const BANDES_EN = [
  { max: 0, label: "Absence de douleur", niveau: "normal" as const },
  { max: 3, label: "Douleur faible", niveau: "leger" as const },
  { max: 6, label: "Douleur modérée", niveau: "modere" as const },
  { max: 10, label: "Douleur intense", niveau: "severe" as const },
];
const REPERES_INTENSITE =
  "Repères usuels, indicatifs : faible de 1 à 3, modérée de 4 à 6, intense à partir de 7 (sur 10). Le suivi de l'évolution chez un même patient importe davantage que la valeur isolée.";

export const DOULEUR: Score[] = [
  {
    slug: "eva-echelle-visuelle-analogique",
    nom: "Échelle visuelle analogique de la douleur",
    sigle: "EVA",
    domaine: "douleur",
    resume:
      "Auto-évaluation de l'intensité douloureuse sur une ligne de 100 mm entre « pas de douleur » et « douleur maximale imaginable ».",
    population: "Adulte et enfant à partir de 6 ans, capable de comprendre la consigne.",
    passation: "Auto-évaluation, réglette ou ligne de 100 mm.",
    duree: "< 1 min",
    mode: "complet",
    licence: DP,
    references: [
      { texte: "Huskisson EC. Measurement of pain. Lancet. 1974;2(7889):1127-31.", pmid: "4139420", doi: "10.1016/s0140-6736(74)90884-8", role: "Publication princeps" },
    ],
    consignes: [
      "Le patient place le curseur à l'endroit qui correspond à sa douleur ; le soignant lit la distance en millimètres depuis l'extrémité « pas de douleur ».",
      "Préciser le moment évalué (douleur actuelle, moyenne ou maximale des dernières 24 heures).",
    ],
    items: [
      nb("eva", "Intensité de la douleur", 0, 100, { unite: "mm", curseur: true, ancres: ["Pas de douleur", "Douleur maximale imaginable"] }),
      ch("moment", "Douleur évaluée", "0=Actuelle|1=Moyenne des dernières 24 heures|2=Maximale des dernières 24 heures", { facultatif: true }),
    ],
    resultat: {
      agregat: { mode: "valeur", item: "eva" },
      sur: 100,
      unite: "mm",
      bandes: [
        { max: 0, label: "Absence de douleur", niveau: "normal" },
        { max: 39, label: "Douleur faible", niveau: "leger" },
        { max: 69, label: "Douleur modérée", niveau: "modere" },
        { max: 100, label: "Douleur intense", niveau: "severe" },
      ],
      sens: "Plus la valeur est élevée, plus la douleur est intense.",
    },
    interpretation: [
      "Repères usuels, indicatifs : faible en dessous de 40 mm, modérée de 40 à 69 mm, intense à partir de 70 mm.",
      "L'évolution chez un même patient est plus informative que la valeur isolée.",
    ],
    motsCles: ["EVA douleur", "échelle visuelle analogique", "réglette EVA", "évaluation de la douleur"],
  },
  {
    slug: "en-echelle-numerique-douleur",
    nom: "Échelle numérique de la douleur",
    sigle: "EN",
    domaine: "douleur",
    resume: "Le patient donne une note de 0 (pas de douleur) à 10 (douleur maximale imaginable).",
    population: "Adulte et enfant à partir de 8 à 10 ans ; utilisable oralement.",
    passation: "Auto-évaluation, orale ou écrite.",
    duree: "< 1 min",
    mode: "complet",
    licence: DP,
    references: [
      { texte: "Downie WW, Leatham PA, Rhind VM, Wright V, Branco JA, Anderson JA. Studies with pain rating scales. Ann Rheum Dis. 1978;37(4):378-81.", pmid: "686873", doi: "10.1136/ard.37.4.378", role: "Validation de l'échelle numérique en 11 points" },
    ],
    items: [ch("en", "Intensité de la douleur", plage(0, 10, { 0: "pas de douleur", 10: "douleur maximale imaginable" }), { compact: true })],
    resultat: { agregat: { mode: "valeur", item: "en" }, sur: 10, bandes: BANDES_EN, sens: "Plus la note est élevée, plus la douleur est intense." },
    interpretation: [REPERES_INTENSITE],
    motsCles: ["échelle numérique douleur", "EN douleur", "note de 0 à 10"],
  },
  {
    slug: "evs-echelle-verbale-simple",
    nom: "Échelle verbale simple de la douleur",
    sigle: "EVS",
    domaine: "douleur",
    resume: "Le patient choisit le qualificatif qui décrit le mieux sa douleur, parmi cinq niveaux.",
    population: "Adulte, notamment âgé ou ayant des difficultés avec l'EVA ou l'EN.",
    passation: "Auto-évaluation orale.",
    duree: "< 1 min",
    mode: "complet",
    licence: DP,
    references: [
      { texte: "Keele KD. The pain chart. Lancet. 1948;2(6514):6-8.", role: "Publication princeps de l'échelle verbale" },
      { texte: "Downie WW, Leatham PA, Rhind VM, Wright V, Branco JA, Anderson JA. Studies with pain rating scales. Ann Rheum Dis. 1978;37(4):378-81.", pmid: "686873", doi: "10.1136/ard.37.4.378", role: "Comparaison des échelles d'intensité" },
    ],
    items: [ch("evs", "La douleur est", "0=Absente|1=Faible|2=Modérée|3=Intense|4=Extrêmement intense")],
    resultat: {
      agregat: { mode: "valeur", item: "evs" },
      sur: 4,
      bandes: [
        { max: 0, label: "Absence de douleur", niveau: "normal" },
        { max: 1, label: "Douleur faible", niveau: "leger" },
        { max: 2, label: "Douleur modérée", niveau: "modere" },
        { max: 4, label: "Douleur intense", niveau: "severe" },
      ],
    },
    motsCles: ["échelle verbale simple", "EVS douleur"],
  },
  {
    slug: "dn4-douleur-neuropathique",
    nom: "Questionnaire DN4",
    sigle: "DN4",
    domaine: "douleur",
    resume:
      "Outil de dépistage de la douleur neuropathique : 7 items d'interrogatoire et 3 items d'examen clinique. Un score d'au moins 4 sur 10 est en faveur d'une douleur neuropathique.",
    population: "Adulte douloureux, quelle que soit l'étiologie suspectée.",
    passation: "Hétéro-évaluation par le clinicien (interrogatoire et examen).",
    duree: "2 à 5 min",
    mode: "complet",
    licence: "Questionnaire élaboré par le Groupe d'étude des douleurs neuropathiques (Bouhassira et al.) ; libre d'utilisation en pratique clinique.",
    references: [
      {
        texte:
          "Bouhassira D, Attal N, Alchaar H, et al. Comparison of pain syndromes associated with nervous or somatic lesions and development of a new neuropathic pain diagnostic questionnaire (DN4). Pain. 2005;114(1-2):29-36.",
        pmid: "15733628",
        doi: "10.1016/j.pain.2004.12.010",
        role: "Publication princeps et seuil de 4/10",
      },
    ],
    items: [
      oui("q1", "Brûlure", 1, 0, { section: "Question 1 — La douleur présente-t-elle une ou plusieurs des caractéristiques suivantes ?" }),
      oui("q2", "Sensation de froid douloureux", 1, 0, { section: "Question 1 — La douleur présente-t-elle une ou plusieurs des caractéristiques suivantes ?" }),
      oui("q3", "Décharges électriques", 1, 0, { section: "Question 1 — La douleur présente-t-elle une ou plusieurs des caractéristiques suivantes ?" }),
      oui("q4", "Fourmillements", 1, 0, { section: "Question 2 — La douleur est-elle associée, dans la même région, à un ou plusieurs des symptômes suivants ?" }),
      oui("q5", "Picotements", 1, 0, { section: "Question 2 — La douleur est-elle associée, dans la même région, à un ou plusieurs des symptômes suivants ?" }),
      oui("q6", "Engourdissements", 1, 0, { section: "Question 2 — La douleur est-elle associée, dans la même région, à un ou plusieurs des symptômes suivants ?" }),
      oui("q7", "Démangeaisons", 1, 0, { section: "Question 2 — La douleur est-elle associée, dans la même région, à un ou plusieurs des symptômes suivants ?" }),
      oui("q8", "Hypoesthésie au tact", 1, 0, { section: "Question 3 — La douleur est-elle localisée dans un territoire où l'examen met en évidence :" }),
      oui("q9", "Hypoesthésie à la piqûre", 1, 0, { section: "Question 3 — La douleur est-elle localisée dans un territoire où l'examen met en évidence :" }),
      oui("q10", "Le frottement", 1, 0, { section: "Question 4 — La douleur est-elle provoquée ou augmentée par :" }),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 10,
      bandes: [
        { max: 3, label: "Douleur neuropathique peu probable (score < 4)", niveau: "normal" },
        { max: 10, label: "En faveur d'une douleur neuropathique (score ≥ 4)", niveau: "modere" },
      ],
    },
    sousScores: [{ id: "interro", label: "Interrogatoire (items 1 à 7)", agregat: { mode: "somme", items: ids("q", 7) }, sur: 7 }],
    interpretation: [
      "Seuil diagnostique : 4 sur 10 (sensibilité 83 %, spécificité 90 % dans l'étude princeps).",
      "Le DN4 oriente le diagnostic ; il ne remplace pas l'examen neurologique.",
    ],
    motsCles: ["DN4", "douleur neuropathique", "questionnaire DN4", "Bouhassira"],
  },
  {
    slug: "qdsa-questionnaire-douleur-saint-antoine",
    nom: "Questionnaire douleur de Saint-Antoine",
    sigle: "QDSA",
    domaine: "douleur",
    resume:
      "Adaptation française du McGill Pain Questionnaire : 16 classes de qualificatifs cotées de 0 à 4, qui décrivent la composante sensorielle (classes A à I) et affective (classes J à P) de la douleur.",
    population: "Adulte douloureux chronique, maîtrisant le français.",
    passation: "Auto-questionnaire ; dans chaque classe, le patient retient le mot le plus juste et cote son intensité.",
    duree: "5 à 10 min",
    mode: "complet",
    licence: LIBRE,
    references: [
      {
        texte:
          "Boureau F, Luu M, Doubrère JF, Gay C. Élaboration d'un questionnaire d'auto-évaluation de la douleur par liste de qualificatifs. Comparaison avec le McGill Pain Questionnaire de Melzack. Thérapie. 1984;39:119-29.",
        role: "Publication princeps (version française)",
      },
    ],
    consignes: [
      "Dans chaque classe, le patient entoure le qualificatif qui décrit le mieux sa douleur, puis en cote l'intensité ; une classe sans qualificatif retenu est cotée 0.",
    ],
    items: batterie(
      "c",
      [
        "A — Battements, pulsations, élancements, en éclairs, décharges électriques, coups de marteau",
        "B — Rayonnante, irradiante",
        "C — Piqûre, coupure, pénétrante, transperçante, coups de poignard",
        "D — Pincement, serrement, compression, écrasement, en étau, broiement",
        "E — Tiraillement, étirement, distension, déchirure, torsion, arrachement",
        "F — Chaleur, brûlure",
        "G — Froid, glace",
        "H — Picotements, fourmillements, démangeaisons",
        "I — Engourdissement, lourdeur, sourde",
        "J — Fatigante, épuisante, éreintante",
        "K — Nauséeuse, suffocante, syncopale",
        "L — Inquiétante, oppressante, angoissante",
        "M — Harcelante, obsédante, cruelle, torturante, suppliciante",
        "N — Gênante, désagréable, pénible, insupportable",
        "O — Énervante, exaspérante, horripilante",
        "P — Déprimante, suicidaire",
      ],
      "0=0 — absent, pas du tout|1=1 — faible, un peu|2=2 — modéré, moyennement|3=3 — fort, beaucoup|4=4 — extrêmement fort, extrêmement",
      { numeroter: false },
    ).map((it, i) => ({ ...it, section: i < 9 ? "Classes sensorielles (A à I)" : "Classes affectives (J à P)" })),
    resultat: { agregat: { mode: "somme" }, sur: 64, label: "Score total" },
    sousScores: [
      { id: "sens", label: "Score sensoriel (A à I)", agregat: { mode: "somme", items: ids("c", 9) }, sur: 36 },
      { id: "aff", label: "Score affectif (J à P)", agregat: { mode: "somme", items: ids("c", 7, 10) }, sur: 28 },
    ],
    interpretation: [
      "Il n'existe pas de seuil pathologique : le QDSA décrit la douleur et suit son évolution.",
      "Un score affectif élevé relativement au score sensoriel invite à explorer le retentissement émotionnel.",
    ],
    motsCles: ["QDSA", "questionnaire de Saint-Antoine", "McGill français", "qualificatifs de la douleur"],
  },
  {
    slug: "doloplus-2",
    nom: "Échelle Doloplus-2",
    sigle: "Doloplus",
    domaine: "douleur",
    resume:
      "Hétéro-évaluation comportementale de la douleur chronique chez la personne âgée ayant des troubles de la communication verbale : 10 items en trois retentissements (somatique, psychomoteur, psychosocial).",
    population: "Personne âgée non communicante ou en difficulté de communication verbale.",
    passation: "Hétéro-évaluation, idéalement en équipe, par comparaison avec le comportement habituel du patient.",
    duree: "5 à 10 min",
    mode: "complet",
    licence: "Échelle diffusée librement par le collectif Doloplus. Libellés condensés : se référer à la grille officielle et à son lexique.",
    references: [
      { texte: "Wary B, Collectif Doloplus. Doloplus-2, une échelle pour évaluer la douleur. Soins Gérontol. 1999;(19):25-7.", role: "Publication princeps" },
      { texte: "Lefebvre-Chapiro S, Doloplus group. The Doloplus 2 scale – evaluating pain in the elderly. Eur J Palliat Care. 2001;8(5):191-4.", role: "Présentation et validation" },
    ],
    consignes: [
      "Coter chaque item par rapport au comportement habituel de la personne ; un item sans objet (ex. patient grabataire pour les mouvements) est coté 0 et signalé.",
      "Réévaluer à distance : c'est l'évolution du score qui guide la prise en charge.",
    ],
    items: [
      ch("i1", "Plaintes somatiques", "0=Pas de plainte|1=Plaintes uniquement à la sollicitation|2=Plaintes spontanées occasionnelles|3=Plaintes spontanées continues", { section: "Retentissement somatique" }),
      ch("i2", "Positions antalgiques au repos", "0=Pas de position antalgique|1=Évite certaines positions de façon occasionnelle|2=Position antalgique permanente et efficace|3=Position antalgique permanente inefficace", { section: "Retentissement somatique" }),
      ch("i3", "Protection de zones douloureuses", "0=Pas de protection|1=Protection à la sollicitation n'empêchant pas l'examen ou les soins|2=Protection à la sollicitation empêchant tout examen ou soin|3=Protection au repos, en l'absence de toute sollicitation", { section: "Retentissement somatique" }),
      ch("i4", "Mimique", "0=Mimique habituelle|1=Mimique semblant exprimer la douleur à la sollicitation|2=Mimique semblant exprimer la douleur en l'absence de sollicitation|3=Mimique inexpressive en permanence et de manière inhabituelle (atone, figée, regard vide)", { section: "Retentissement somatique" }),
      ch("i5", "Sommeil", "0=Sommeil habituel|1=Difficultés d'endormissement|2=Réveils fréquents (agitation motrice)|3=Insomnie avec retentissement sur les phases d'éveil", { section: "Retentissement somatique" }),
      ch("i6", "Toilette et / ou habillage", "0=Possibilités habituelles inchangées|1=Possibilités habituelles peu diminuées (précautionneux mais complet)|2=Possibilités très diminuées, toilette et / ou habillage difficiles et partiels|3=Toilette et / ou habillage impossibles, le malade s'oppose à toute tentative", { section: "Retentissement psychomoteur" }),
      ch("i7", "Mouvements", "0=Possibilités habituelles inchangées|1=Possibilités actives limitées (évite certains mouvements, diminue son périmètre de marche)|2=Possibilités actives et passives limitées (même aidé, diminue ses mouvements)|3=Mouvement impossible, toute mobilisation entraîne une opposition", { section: "Retentissement psychomoteur" }),
      ch("i8", "Communication", "0=Inchangée|1=Intensifiée (attire l'attention de manière inhabituelle)|2=Diminuée (s'isole)|3=Absence ou refus de toute communication", { section: "Retentissement psychosocial" }),
      ch("i9", "Vie sociale", "0=Participation habituelle aux activités (repas, animations, ateliers…)|1=Participation uniquement à la sollicitation|2=Refus partiel de participation|3=Refus de toute vie sociale", { section: "Retentissement psychosocial" }),
      ch("i10", "Troubles du comportement", "0=Comportement habituel|1=Troubles du comportement à la sollicitation et itératifs|2=Troubles du comportement à la sollicitation et permanents|3=Troubles du comportement permanents, en dehors de toute sollicitation", { section: "Retentissement psychosocial" }),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 30,
      bandes: [
        { max: 4, label: "Pas de douleur objectivée (score < 5)", niveau: "normal" },
        { max: 30, label: "Douleur probable (score ≥ 5)", niveau: "modere" },
      ],
    },
    sousScores: [
      { id: "som", label: "Retentissement somatique", agregat: { mode: "somme", items: ids("i", 5) }, sur: 15 },
      { id: "psm", label: "Retentissement psychomoteur", agregat: { mode: "somme", items: ["i6", "i7"] }, sur: 6 },
      { id: "pss", label: "Retentissement psychosocial", agregat: { mode: "somme", items: ["i8", "i9", "i10"] }, sur: 9 },
    ],
    interpretation: ["Un score d'au moins 5 sur 30 signe une douleur probable et justifie un traitement antalgique d'épreuve et une réévaluation."],
    motsCles: ["Doloplus", "Doloplus-2", "douleur personne âgée non communicante"],
  },
  {
    slug: "algoplus",
    nom: "Échelle Algoplus",
    sigle: "Algoplus",
    domaine: "douleur",
    resume:
      "Repérage rapide de la douleur aiguë chez la personne âgée ayant des troubles de la communication verbale : 5 domaines d'observation, un score d'au moins 2 sur 5 signe la présence d'une douleur.",
    population: "Personne âgée non communicante, en situation de douleur aiguë (soins, chute, épisode aigu).",
    passation: "Hétéro-évaluation par observation, idéalement pendant ou juste après un soin.",
    duree: "≈ 1 min",
    mode: "complet",
    licence: "Échelle du collectif Doloplus, libre d'utilisation en pratique clinique.",
    references: [
      {
        texte:
          "Rat P, Jouve E, Pickering G, et al. Validation of an acute pain-behavior scale for older persons with inability to communicate verbally: Algoplus. Eur J Pain. 2011;15(2):198.e1-10.",
        pmid: "20638878",
        doi: "10.1016/j.ejpain.2010.06.012",
        role: "Validation et seuil de 2/5",
      },
    ],
    consignes: ["Coter « oui » dès qu'un des comportements du domaine est observé ; chaque domaine vaut 1 point."],
    items: [
      oui("i1", "Visage : froncement des sourcils, grimaces, crispation, mâchoires serrées, visage figé"),
      oui("i2", "Regard : inattentif, fixe, lointain ou suppliant, pleurs, yeux fermés"),
      oui("i3", "Plaintes : « aïe », « ouille », « j'ai mal », gémissements, cris"),
      oui("i4", "Corps : retrait ou protection d'une zone, refus de mobilisation, attitudes figées"),
      oui("i5", "Comportements : agitation ou agressivité, agrippement"),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 5,
      bandes: [
        { max: 1, label: "Pas de douleur repérée (score < 2)", niveau: "normal" },
        { max: 5, label: "Douleur présente (score ≥ 2) : traiter et réévaluer", niveau: "modere" },
      ],
    },
    interpretation: ["Seuil de 2 sur 5 : sensibilité 87 %, spécificité 80 % dans l'étude de validation."],
    motsCles: ["Algoplus", "douleur aiguë personne âgée", "échelle comportementale"],
  },
  {
    slug: "bps-behavioral-pain-scale",
    nom: "Behavioral Pain Scale",
    sigle: "BPS",
    domaine: "douleur",
    resume:
      "Évaluation comportementale de la douleur du patient de réanimation sédaté et ventilé : expression du visage, tonus des membres supérieurs, adaptation au ventilateur (3 à 12 points).",
    population: "Adulte de réanimation, intubé et ventilé, ne pouvant pas s'auto-évaluer.",
    passation: "Hétéro-évaluation par observation, au repos et lors des soins.",
    duree: "≈ 1 min",
    mode: "complet",
    licence: LIBRE,
    references: [
      {
        texte: "Payen JF, Bru O, Bosson JL, et al. Assessing pain in critically ill sedated patients by using a behavioral pain scale. Crit Care Med. 2001;29(12):2258-63.",
        pmid: "11801819",
        doi: "10.1097/00003246-200112000-00004",
        role: "Publication princeps",
      },
    ],
    items: [
      ch("visage", "Expression du visage", "1=Détendu|2=Plissement partiel (ex. abaissement des sourcils)|3=Plissement complet (ex. fermeture des paupières)|4=Grimace"),
      ch("ms", "Tonus des membres supérieurs", "1=Aucun mouvement|2=Flexion partielle|3=Flexion complète avec flexion des doigts|4=Rétraction permanente"),
      ch("vent", "Adaptation au ventilateur", "1=Adaptation au ventilateur|2=Tousse mais tolère la ventilation la plupart du temps|3=Lutte contre le ventilateur|4=Ventilation impossible à contrôler"),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 12,
      bandes: [
        { max: 3, label: "Pas de douleur exprimée", niveau: "normal" },
        { max: 5, label: "Douleur peu probable (score ≤ 5)", niveau: "leger" },
        { max: 12, label: "Douleur probable (score > 5) : adapter l'analgésie", niveau: "modere" },
      ],
    },
    interpretation: ["Score minimal de 3 (aucune douleur exprimée). Un score supérieur à 5 est le seuil d'usage courant pour adapter l'analgésie."],
    motsCles: ["BPS", "Behavioral Pain Scale", "douleur réanimation", "Payen"],
  },
];
