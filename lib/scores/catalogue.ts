/* Catalogue de PRECONIA Scores : domaines, liste complète des instruments (y compris ceux en
   préparation) et registre des définitions disponibles. Module serveur : les pages y lisent la
   définition et la transmettent au formulaire client. */

import { AUTONOMIE } from "@/lib/scores/defs/autonomie";
import { DOULEUR } from "@/lib/scores/defs/douleur";
import { EFFORT } from "@/lib/scores/defs/effort";
import { EQUILIBRE } from "@/lib/scores/defs/equilibre";
import { MEMBRE_INF } from "@/lib/scores/defs/membre-inf";
import { MEMBRE_SUP } from "@/lib/scores/defs/membre-sup";
import { NEURO } from "@/lib/scores/defs/neuro";
import { RACHIS } from "@/lib/scores/defs/rachis";
import type { DomaineId, EntreeCatalogue, Score } from "@/lib/scores/types";

export const MAJ_SCORES = "2026-11-29";

export const DOMAINES: { id: DomaineId; nom: string; court: string }[] = [
  { id: "douleur", nom: "Douleur", court: "Intensité, douleur neuropathique, patient non communicant" },
  { id: "effort", nom: "Dyspnée", court: "Retentissement de l'essoufflement" },
  { id: "humeur", nom: "Humeur", court: "Intensité d'un épisode dépressif" },
  { id: "autonomie", nom: "Autonomie", court: "Activités de la vie quotidienne, activités instrumentales" },
  { id: "escarre", nom: "Risque d'escarre", court: "Évaluation infirmière du risque" },
  { id: "genou", nom: "Genou", court: "Instabilité, ligaments, fémoro-patellaire, activité" },
  { id: "hanche", nom: "Hanche et coxarthrose", court: "Score clinique, indice algo-fonctionnel" },
  { id: "pied", nom: "Pied et cheville", court: "Score clinique, instabilité de cheville" },
  { id: "epaule-coude", nom: "Épaule et coude", court: "Fonction de l'épaule, instabilité, coude" },
  { id: "main", nom: "Main et dextérité", court: "Fonction de la main, dextérité, membre supérieur parétique" },
  { id: "rachis", nom: "Rachis", court: "Incapacité liée à la lombalgie" },
  { id: "neuro", nom: "Spasticité, motricité et AVC", court: "Tonus, force, gravité de l'AVC, conscience" },
  { id: "cognition", nom: "Cognition et négligence", court: "Fonctions exécutives, négligence spatiale" },
  { id: "medullaire", nom: "Blessé médullaire", court: "Classification neurologique, marche" },
  { id: "neurodegeneratif", nom: "Parkinson et SEP", court: "Stade évolutif, handicap" },
  { id: "equilibre", nom: "Équilibre, marche et chutes", court: "Équilibre, mobilité, vitesse, endurance, peur de chuter" },
  { id: "fragilite", nom: "Fragilité et activité physique", court: "Performance physique, fragilité, sarcopénie, activité" },
];

/** Ordre de présentation des instruments (nom et sigle repris de la définition). */
const LISTE: [string, string, string | undefined, DomaineId][] = [
  ["eva-echelle-visuelle-analogique", "Échelle visuelle analogique", "EVA", "douleur"],
  ["en-echelle-numerique-douleur", "Échelle numérique", "EN", "douleur"],
  ["evs-echelle-verbale-simple", "Échelle verbale simple", "EVS", "douleur"],
  ["dn4-douleur-neuropathique", "Questionnaire DN4", "DN4", "douleur"],
  ["qdsa-questionnaire-douleur-saint-antoine", "Questionnaire douleur de Saint-Antoine", "QDSA", "douleur"],
  ["doloplus-2", "Doloplus-2", "Doloplus", "douleur"],
  ["algoplus", "Algoplus", "Algoplus", "douleur"],
  ["bps-behavioral-pain-scale", "Behavioral Pain Scale", "BPS", "douleur"],
  ["echelle-dyspnee-mmrc", "Échelle de dyspnée mMRC", "mMRC", "effort"],
  ["hdrs-echelle-depression-hamilton", "Échelle de dépression de Hamilton", "HDRS", "humeur"],
  ["index-de-barthel", "Index de Barthel", "IB", "autonomie"],
  ["barthel-modifie-shah", "Index de Barthel modifié", "MBI", "autonomie"],
  ["iadl-lawton-activites-instrumentales", "Activités instrumentales de Lawton", "IADL", "autonomie"],
  ["norton-risque-escarre", "Échelle de Norton", "Norton", "escarre"],
  ["score-de-lysholm", "Score de Lysholm", "Lysholm", "genou"],
  ["echelle-activite-tegner", "Échelle d'activité de Tegner", "Tegner", "genou"],
  ["score-de-kujala", "Score de Kujala (douleur fémoro-patellaire)", "AKPS", "genou"],
  ["harris-hip-score", "Harris Hip Score", "HHS", "hanche"],
  ["indice-algofonctionnel-lequesne", "Indice algo-fonctionnel de Lequesne", "Lequesne", "hanche"],
  ["aofas-cheville-arriere-pied", "Score AOFAS cheville – arrière-pied", "AOFAS", "pied"],
  ["cait-instabilite-cheville", "Cumberland Ankle Instability Tool", "CAIT", "pied"],
  ["score-de-constant-murley", "Score de Constant-Murley", "Constant", "epaule-coude"],
  ["score-de-rowe", "Score de Rowe", "Rowe", "epaule-coude"],
  ["meps-mayo-elbow-performance-score", "Mayo Elbow Performance Score", "MEPS", "epaule-coude"],
  ["duruoz-cochin-echelle-main", "Indice de Duruöz (Cochin Hand Function Scale)", "CHFS", "main"],
  ["nine-hole-peg-test", "Nine Hole Peg Test", "9HPT", "main"],
  ["box-and-block-test", "Box and Block Test", "BBT", "main"],
  ["purdue-pegboard-test", "Purdue Pegboard Test", "Purdue", "main"],
  ["frenchay-arm-test", "Frenchay Arm Test", "FAT", "main"],
  ["arat-action-research-arm-test", "Action Research Arm Test", "ARAT", "main"],
  ["jebsen-taylor-hand-function-test", "Test de Jebsen-Taylor", "JTHFT", "main"],
  ["eifel-roland-morris", "Échelle EIFEL (Roland-Morris)", "EIFEL", "rachis"],
  ["echelle-ashworth-modifiee", "Échelle d'Ashworth modifiée", "MAS", "neuro"],
  ["echelle-de-tardieu", "Échelle de Tardieu", undefined, "neuro"],
  ["penn-spasm-frequency-scale", "Échelle de spasmes de Penn", "PSFS", "neuro"],
  ["cotation-mrc-force-musculaire", "Cotation MRC de la force musculaire", "MRC", "neuro"],
  ["cotation-held-pierrot-deseilligny", "Cotation de Held et Pierrot-Deseilligny", "Held", "neuro"],
  ["nihss", "NIH Stroke Scale", "NIHSS", "neuro"],
  ["echelle-de-rankin-modifiee", "Échelle de Rankin modifiée", "mRS", "neuro"],
  ["pass-postural-assessment-scale-stroke", "Postural Assessment Scale for Stroke", "PASS", "neuro"],
  ["glasgow-coma-scale", "Échelle de Glasgow", "GCS", "neuro"],
  ["glasgow-outcome-scale", "Glasgow Outcome Scale", "GOS", "neuro"],
  ["stades-de-brunnstrom", "Stades de Brunnström", "Brunnström", "neuro"],
  ["echelle-catherine-bergego", "Échelle Catherine Bergego (batterie de Bergego)", "ECB", "cognition"],
  ["test-des-cloches", "Test des cloches", "Cloches", "cognition"],
  ["bref-batterie-rapide-efficience-frontale", "Batterie rapide d'efficience frontale", "BREF", "cognition"],
  ["tmt-trail-making-test", "Trail Making Test A et B", "TMT", "cognition"],
  ["isncsci-score-asia", "ISNCSCI — score ASIA", "ISNCSCI", "medullaire"],
  ["wisci-ii", "Walking Index for Spinal Cord Injury II", "WISCI II", "medullaire"],
  ["stades-de-hoehn-et-yahr", "Stades de Hoehn et Yahr", "H&Y", "neurodegeneratif"],
  ["edss-kurtzke", "Expanded Disability Status Scale", "EDSS", "neurodegeneratif"],
  ["berg-balance-scale", "Échelle d'équilibre de Berg", "BBS", "equilibre"],
  ["tinetti-poma", "Test de Tinetti", "POMA", "equilibre"],
  ["test-appui-unipodal", "Test d'appui unipodal", "Unipodal", "equilibre"],
  ["functional-reach-test", "Functional Reach Test", "FRT", "equilibre"],
  ["timed-up-and-go", "Timed Up and Go", "TUG", "equilibre"],
  ["test-vitesse-de-marche", "Test de vitesse de marche (4 m / 10 m)", "Vitesse", "equilibre"],
  ["fac-functional-ambulation-categories", "Functional Ambulation Categories", "FAC", "equilibre"],
  ["test-de-marche-de-6-minutes", "Test de marche de 6 minutes", "6MWT", "equilibre"],
  ["fes-i-peur-de-chuter", "Falls Efficacy Scale International", "FES-I", "equilibre"],
  ["sppb-short-physical-performance-battery", "Short Physical Performance Battery", "SPPB", "fragilite"],
  ["criteres-de-fragilite-de-fried", "Critères de fragilité de Fried", "Fried", "fragilite"],
  ["ipaq-activite-physique", "International Physical Activity Questionnaire", "IPAQ", "fragilite"],
  ["gpaq-activite-physique-oms", "Global Physical Activity Questionnaire", "GPAQ", "fragilite"],
  ["sarc-f-sarcopenie", "SARC-F", "SARC-F", "fragilite"],
];

export const SCORES: Score[] = [...DOULEUR, ...EFFORT, ...AUTONOMIE, ...MEMBRE_INF, ...MEMBRE_SUP, ...RACHIS, ...NEURO, ...EQUILIBRE];

const PAR_SLUG = new Map(SCORES.map((s) => [s.slug, s]));

export function getScore(slug: string): Score | undefined {
  return PAR_SLUG.get(slug);
}

export function getCatalogue(): EntreeCatalogue[] {
  return LISTE.map(([slug]) => {
    const d = PAR_SLUG.get(slug)!;
    return { slug, nom: d.nom, sigle: d.sigle, domaine: d.domaine, resume: d.resume, population: d.population, duree: d.duree, motsCles: d.motsCles };
  });
}

export const slugsListe = () => LISTE.map((l) => l[0]);

export const domaineDe = (id: DomaineId) => DOMAINES.find((d) => d.id === id)!;
