/* PRECONIA Scores — effort perçu, dyspnée, fatigue ; humeur et anxiété. */

import { ch } from "@/lib/scores/dsl";
import type { Score } from "@/lib/scores/types";

export const EFFORT: Score[] = [
  {
    slug: "echelle-dyspnee-mmrc",
    nom: "Échelle de dyspnée mMRC",
    sigle: "mMRC",
    domaine: "effort",
    resume: "Échelle du Medical Research Council modifiée : retentissement de la dyspnée sur les activités, de 0 à 4.",
    population: "Adulte, en particulier BPCO et insuffisance respiratoire chronique.",
    passation: "Auto-évaluation guidée ; le patient choisit la phrase qui lui correspond.",
    duree: "< 1 min",
    mode: "complet",
    licence: "Domaine public.",
    references: [
      { texte: "Fletcher CM. The clinical diagnosis of pulmonary emphysema; an experimental study. Proc R Soc Med. 1952;45(9):577-84.", role: "Publication princeps (échelle MRC)" },
      { texte: "Bestall JC, Paul EA, Garrod R, Garnham R, Jones PW, Wedzicha JA. Usefulness of the Medical Research Council (MRC) dyspnoea scale as a measure of disability in patients with chronic obstructive pulmonary disease. Thorax. 1999;54(7):581-6.", pmid: "10377201", doi: "10.1136/thx.54.7.581", role: "Validation" },
    ],
    items: [
      ch(
        "mmrc",
        "Stade",
        "0=0 — Dyspnée seulement pour un effort important|1=1 — Dyspnée en marchant rapidement sur terrain plat ou en montant une pente légère|2=2 — Marche plus lentement que les personnes du même âge sur terrain plat à cause de la dyspnée, ou doit s'arrêter pour respirer en marchant à son rythme|3=3 — Doit s'arrêter pour respirer après environ 100 m ou quelques minutes de marche sur terrain plat|4=4 — Trop essoufflé pour quitter la maison, ou essoufflé en s'habillant ou en se déshabillant",
      ),
    ],
    resultat: {
      agregat: { mode: "valeur", item: "mmrc" },
      sur: 4,
      bandes: [
        { max: 1, label: "Dyspnée peu invalidante (mMRC 0–1)", niveau: "leger" },
        { max: 4, label: "Dyspnée invalidante (mMRC ≥ 2)", niveau: "modere" },
      ],
    },
    interpretation: ["Dans la classification GOLD, un mMRC ≥ 2 (ou un CAT ≥ 10) définit les patients « plus symptomatiques »."],
    motsCles: ["mMRC", "échelle de dyspnée", "MRC modifiée", "BPCO"],
  },
  {
    slug: "hdrs-echelle-depression-hamilton",
    nom: "Échelle de dépression de Hamilton (17 items)",
    sigle: "HDRS",
    domaine: "humeur",
    resume: "Hétéro-évaluation de l'intensité d'un épisode dépressif par entretien semi-structuré : 17 items cotés de 0 à 2 ou de 0 à 4, total sur 52.",
    population: "Adulte présentant un épisode dépressif caractérisé.",
    passation: "Hétéro-évaluation par un clinicien entraîné, sur la semaine écoulée.",
    duree: "20 à 30 min",
    mode: "complet",
    licence: "Domaine public. Libellés de cotation condensés : se référer au guide d'entretien pour les définitions complètes.",
    references: [
      { texte: "Hamilton M. A rating scale for depression. J Neurol Neurosurg Psychiatry. 1960;23(1):56-62.", pmid: "14399272", doi: "10.1136/jnnp.23.1.56", role: "Publication princeps" },
      { texte: "Zimmerman M, Martinez JH, Young D, Chelminski I, Dalrymple K. Severity classification on the Hamilton Depression Rating Scale. J Affect Disord. 2013;150(2):384-8.", pmid: "23759278", doi: "10.1016/j.jad.2013.04.028", role: "Seuils de sévérité" },
    ],
    items: [
      ch("h1", "1. Humeur dépressive", "0=Absente|1=Exprimée seulement si on interroge|2=Exprimée spontanément|3=Perceptible dans le comportement non verbal (expression, posture, voix, pleurs)|4=Le patient ne communique pratiquement que ces sentiments"),
      ch("h2", "2. Sentiments de culpabilité", "0=Absents|1=Se fait des reproches, croit avoir causé du tort|2=Idées de culpabilité, ruminations sur des erreurs passées|3=Vit la maladie comme une punition, idées délirantes de culpabilité|4=Hallucinations accusatrices ou menaçantes"),
      ch("h3", "3. Suicide", "0=Absent|1=A l'impression que la vie ne vaut pas la peine d'être vécue|2=Souhaite être mort, pensées de mort|3=Idées ou gestes suicidaires|4=Tentative de suicide"),
      ch("h4", "4. Insomnie du début de nuit", "0=Pas de difficulté d'endormissement|1=Difficultés occasionnelles (plus d'une demi-heure)|2=Difficultés chaque nuit"),
      ch("h5", "5. Insomnie du milieu de nuit", "0=Pas de difficulté|1=Agité ou perturbé pendant la nuit|2=Se réveille pendant la nuit (se lève, sauf pour uriner)"),
      ch("h6", "6. Insomnie du matin", "0=Pas de difficulté|1=Se réveille tôt mais se rendort|2=Incapable de se rendormir une fois levé"),
      ch("h7", "7. Travail et activités", "0=Pas de difficulté|1=Sentiment d'incapacité, fatigue ou faiblesse dans les activités|2=Perte d'intérêt pour les activités (apathie, indécision)|3=Diminution du temps consacré aux activités ou de la productivité|4=A cessé de travailler en raison de la maladie actuelle"),
      ch("h8", "8. Ralentissement (pensée, parole, concentration, motricité)", "0=Absent|1=Léger ralentissement à l'entretien|2=Ralentissement manifeste|3=Entretien difficile|4=Stupeur"),
      ch("h9", "9. Agitation", "0=Aucune|1=Crispations, tripotages|2=Joue avec ses mains, ses cheveux|3=Bouge, ne peut rester assis|4=Se tord les mains, se ronge les ongles, s'arrache les cheveux"),
      ch("h10", "10. Anxiété psychique", "0=Aucun trouble|1=Tension subjective, irritabilité|2=Se fait du souci pour des choses mineures|3=Attitude inquiète apparente (visage, propos)|4=Peurs exprimées spontanément"),
      ch("h11", "11. Anxiété somatique (digestive, cardiovasculaire, respiratoire, urinaire, sudation)", "0=Absente|1=Légère|2=Moyenne|3=Grave|4=Invalidante"),
      ch("h12", "12. Symptômes somatiques gastro-intestinaux", "0=Aucun|1=Perte d'appétit, mange sans y être poussé|2=Mange difficilement sans y être poussé, laxatifs ou traitement digestif"),
      ch("h13", "13. Symptômes somatiques généraux", "0=Aucun|1=Lourdeur des membres, du dos ou de la tête, douleurs, fatigabilité|2=Tout symptôme net"),
      ch("h14", "14. Symptômes génitaux (baisse de libido, troubles menstruels)", "0=Absents|1=Légers|2=Graves"),
      ch("h15", "15. Hypocondrie", "0=Absente|1=Attention concentrée sur son corps|2=Préoccupations sur sa santé|3=Plaintes fréquentes, demandes d'aide|4=Idées délirantes hypocondriaques"),
      ch("h16", "16. Perte de poids", "0=Pas de perte de poids|1=Perte probable (≈ 0,5 kg par semaine)|2=Perte certaine (≥ 1 kg par semaine)"),
      ch("h17", "17. Prise de conscience", "0=Reconnaît être déprimé et malade|1=Reconnaît être malade mais l'attribue à d'autres causes|2=Nie être malade"),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 52,
      bandes: [
        { max: 7, label: "Pas de dépression", niveau: "normal" },
        { max: 16, label: "Dépression légère", niveau: "leger" },
        { max: 23, label: "Dépression modérée", niveau: "modere" },
        { max: 52, label: "Dépression sévère", niveau: "severe" },
      ],
    },
    interpretation: ["Seuils de Zimmerman (2013) : 0–7 pas de dépression, 8–16 légère, 17–23 modérée, ≥ 24 sévère. La rémission est habituellement définie par un score ≤ 7."],
    motsCles: ["Hamilton", "HDRS", "HAM-D", "échelle de dépression"],
  },
];
