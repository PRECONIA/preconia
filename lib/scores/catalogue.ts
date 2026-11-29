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
  { id: "douleur", nom: "Douleur", court: "Intensité, douleur neuropathique, non-communicants, croyances" },
  { id: "effort", nom: "Effort, dyspnée et fatigue", court: "Borg, mMRC, CAT, fatigue multidimensionnelle" },
  { id: "humeur", nom: "Humeur et anxiété", court: "HADS, Hamilton" },
  { id: "autonomie", nom: "Autonomie et participation", court: "MIF, Barthel, IADL, MCRO, SMAF, WHODAS" },
  { id: "qualite-vie", nom: "Qualité de vie et aidants", court: "SF-36, SF-12, EQ-5D, Zarit" },
  { id: "escarre", nom: "Risque d'escarre", court: "Braden, Norton, Waterlow" },
  { id: "genou", nom: "Genou et cuisse", court: "KOOS, IKDC, Lysholm, Tegner, Kujala, ACL-RSI" },
  { id: "hanche", nom: "Hanche et coxarthrose", court: "HOOS, Harris, iHOT, Lequesne, WOMAC" },
  { id: "pied", nom: "Pied et cheville", court: "AOFAS, FAAM, FFI, CAIT, ATRS, VISA-A" },
  { id: "epaule-coude", nom: "Épaule, coude et membre supérieur", court: "DASH, Constant, SPADI, ASES, Rowe, MEPS" },
  { id: "main", nom: "Poignet, main et dextérité", court: "PRWE, Boston, Duruöz, 9HPT, Box and Block, ARAT" },
  { id: "rachis", nom: "Rachis", court: "EIFEL, Oswestry, Québec, Dallas, NDI" },
  { id: "neuro", nom: "Spasticité, motricité et AVC", court: "Ashworth, Tardieu, MRC, NIHSS, Rankin, Glasgow" },
  { id: "cognition", nom: "Cognition et négligence", court: "MoCA, MMSE, BREF, TMT, Bergego, cloches" },
  { id: "medullaire", nom: "Blessé médullaire", court: "ISNCSCI (ASIA), SCIM III, WISCI II" },
  { id: "neurodegeneratif", nom: "Parkinson, SEP et maladies neuromusculaires", court: "MDS-UPDRS, Hoehn et Yahr, EDSS, MFM" },
  { id: "equilibre", nom: "Équilibre, marche et chutes", court: "Berg, Tinetti, TUG, 6MWT, vitesse de marche" },
  { id: "fragilite", nom: "Fragilité, sarcopénie et activité physique", court: "SPPB, Fried, SARC-F, IPAQ, GPAQ" },
];

/** Liste complète, dans l'ordre de présentation (nom et sigle des instruments en préparation). */
const LISTE: [string, string, string | undefined, DomaineId][] = [
  ["eva-echelle-visuelle-analogique", "Échelle visuelle analogique", "EVA", "douleur"],
  ["en-echelle-numerique-douleur", "Échelle numérique", "EN", "douleur"],
  ["evs-echelle-verbale-simple", "Échelle verbale simple", "EVS", "douleur"],
  ["dn4-douleur-neuropathique", "Questionnaire DN4", "DN4", "douleur"],
  ["qdsa-questionnaire-douleur-saint-antoine", "Questionnaire douleur de Saint-Antoine", "QDSA", "douleur"],
  ["doloplus-2", "Doloplus-2", "Doloplus", "douleur"],
  ["algoplus", "Algoplus", "Algoplus", "douleur"],
  ["bps-behavioral-pain-scale", "Behavioral Pain Scale", "BPS", "douleur"],
  ["edaap-douleur-polyhandicap", "Évaluation de l'expression de la douleur chez l'adolescent ou adulte polyhandicapé", "EDAAP", "douleur"],
  ["fps-r-echelle-des-visages", "Échelle des visages révisée", "FPS-R", "douleur"],
  ["fabq-croyances-peur-evitement", "Fear-Avoidance Beliefs Questionnaire", "FABQ", "douleur"],
  ["pcs-echelle-dramatisation-douleur", "Échelle de dramatisation face à la douleur", "PCS", "douleur"],
  ["pseq-auto-efficacite-douleur", "Questionnaire d'auto-efficacité face à la douleur", "PSEQ", "douleur"],
  ["tsk-echelle-kinesiophobie-tampa", "Échelle de kinésiophobie de Tampa", "TSK", "douleur"],
  ["borg-6-20-effort-percu", "Échelle de Borg (6–20)", "RPE", "effort"],
  ["borg-cr10", "Échelle de Borg CR10", "CR10", "effort"],
  ["piper-fatigue-scale", "Échelle de fatigue de Piper", "PFS-R", "effort"],
  ["mfi-20-inventaire-fatigue", "Inventaire multidimensionnel de fatigue", "MFI-20", "effort"],
  ["fis-fatigue-impact-scale", "Fatigue Impact Scale", "FIS", "effort"],
  ["echelle-dyspnee-mmrc", "Échelle de dyspnée mMRC", "mMRC", "effort"],
  ["cat-copd-assessment-test", "COPD Assessment Test", "CAT", "effort"],
  ["hads-anxiete-depression", "Échelle hospitalière d'anxiété et de dépression", "HADS", "humeur"],
  ["hdrs-echelle-depression-hamilton", "Échelle de dépression de Hamilton", "HDRS", "humeur"],
  ["mif-mesure-independance-fonctionnelle", "Mesure de l'indépendance fonctionnelle", "MIF", "autonomie"],
  ["index-de-barthel", "Index de Barthel", "IB", "autonomie"],
  ["barthel-modifie-shah", "Index de Barthel modifié", "MBI", "autonomie"],
  ["mcro-copm-mesure-canadienne-rendement-occupationnel", "Mesure canadienne du rendement occupationnel", "MCRO", "autonomie"],
  ["iadl-lawton-activites-instrumentales", "Activités instrumentales de Lawton", "IADL", "autonomie"],
  ["smaf-systeme-mesure-autonomie-fonctionnelle", "Système de mesure de l'autonomie fonctionnelle", "SMAF", "autonomie"],
  ["whodas-2-0-12-items", "WHODAS 2.0", "WHODAS", "autonomie"],
  ["sf-36-qualite-de-vie", "SF-36", "SF-36", "qualite-vie"],
  ["sf-12-qualite-de-vie", "SF-12", "SF-12", "qualite-vie"],
  ["eq-5d-5l", "EQ-5D-5L", "EQ-5D", "qualite-vie"],
  ["zarit-fardeau-aidant", "Inventaire du fardeau de Zarit", "ZBI", "qualite-vie"],
  ["braden-risque-escarre", "Échelle de Braden", "Braden", "escarre"],
  ["norton-risque-escarre", "Échelle de Norton", "Norton", "escarre"],
  ["waterlow-risque-escarre", "Échelle de Waterlow", "Waterlow", "escarre"],
  ["koos-score-genou", "Knee injury and Osteoarthritis Outcome Score", "KOOS", "genou"],
  ["koos-ps-fonction-physique", "KOOS — fonction physique abrégée", "KOOS-PS", "genou"],
  ["koos-child", "KOOS pédiatrique", "KOOS-Child", "genou"],
  ["ikdc-subjectif-genou", "IKDC subjectif", "IKDC", "genou"],
  ["score-de-lysholm", "Score de Lysholm", "Lysholm", "genou"],
  ["echelle-activite-tegner", "Échelle d'activité de Tegner", "Tegner", "genou"],
  ["score-de-kujala", "Score de Kujala (douleur fémoro-patellaire)", "AKPS", "genou"],
  ["acl-rsi-retour-au-sport", "ACL-Return to Sport after Injury", "ACL-RSI", "genou"],
  ["visa-h-tendinopathie-ischio-jambiers", "VISA-H (tendinopathie proximale des ischio-jambiers)", "VISA-H", "genou"],
  ["fash-lesion-ischio-jambiers", "Functional Assessment Scale for Acute Hamstring Injuries", "FASH", "genou"],
  ["hoos-score-hanche", "Hip disability and Osteoarthritis Outcome Score", "HOOS", "hanche"],
  ["harris-hip-score", "Harris Hip Score", "HHS", "hanche"],
  ["ihot-12", "International Hip Outcome Tool — 12 items", "iHOT-12", "hanche"],
  ["ihot-33", "International Hip Outcome Tool — 33 items", "iHOT-33", "hanche"],
  ["indice-algofonctionnel-lequesne", "Indice algo-fonctionnel de Lequesne", "Lequesne", "hanche"],
  ["womac-arthrose", "WOMAC", "WOMAC", "hanche"],
  ["aofas-cheville-arriere-pied", "Score AOFAS cheville – arrière-pied", "AOFAS", "pied"],
  ["faam-foot-and-ankle-ability-measure", "Foot and Ankle Ability Measure", "FAAM", "pied"],
  ["ffi-foot-function-index", "Foot Function Index", "FFI", "pied"],
  ["cait-instabilite-cheville", "Cumberland Ankle Instability Tool", "CAIT", "pied"],
  ["atrs-rupture-tendon-achille", "Achilles tendon Total Rupture Score", "ATRS", "pied"],
  ["visa-a-tendinopathie-achille", "VISA-A (tendinopathie d'Achille)", "VISA-A", "pied"],
  ["dash-membre-superieur", "Disabilities of the Arm, Shoulder and Hand", "DASH", "epaule-coude"],
  ["quickdash", "QuickDASH", "QuickDASH", "epaule-coude"],
  ["score-de-constant-murley", "Score de Constant-Murley", "Constant", "epaule-coude"],
  ["spadi-shoulder-pain-disability-index", "Shoulder Pain and Disability Index", "SPADI", "epaule-coude"],
  ["score-ases-epaule", "Score ASES", "ASES", "epaule-coude"],
  ["worc-coiffe-des-rotateurs", "Western Ontario Rotator Cuff Index", "WORC", "epaule-coude"],
  ["score-de-rowe", "Score de Rowe", "Rowe", "epaule-coude"],
  ["score-de-walch-duplay", "Score de Walch-Duplay", "Walch-Duplay", "epaule-coude"],
  ["ifu-indice-fonctionnel-epaule", "IFU", "IFU", "epaule-coude"],
  ["prtee-epicondylite", "Patient-Rated Tennis Elbow Evaluation", "PRTEE", "epaule-coude"],
  ["meps-mayo-elbow-performance-score", "Mayo Elbow Performance Score", "MEPS", "epaule-coude"],
  ["prwe-poignet", "Patient-Rated Wrist Evaluation", "PRWE", "main"],
  ["bctq-boston-canal-carpien", "Questionnaire de Boston (canal carpien)", "BCTQ", "main"],
  ["duruoz-cochin-echelle-main", "Indice de Duruöz (Cochin Hand Function Scale)", "CHFS", "main"],
  ["score-des-400-points", "Score des 400 points", "400 pts", "main"],
  ["classification-enjalbert", "Classification d'Enjalbert", "Enjalbert", "main"],
  ["nine-hole-peg-test", "Nine Hole Peg Test", "9HPT", "main"],
  ["box-and-block-test", "Box and Block Test", "BBT", "main"],
  ["purdue-pegboard-test", "Purdue Pegboard Test", "Purdue", "main"],
  ["frenchay-arm-test", "Frenchay Arm Test", "FAT", "main"],
  ["arat-action-research-arm-test", "Action Research Arm Test", "ARAT", "main"],
  ["jebsen-taylor-hand-function-test", "Test de Jebsen-Taylor", "JTHFT", "main"],
  ["eifel-roland-morris", "Échelle EIFEL (Roland-Morris)", "EIFEL", "rachis"],
  ["oswestry-odi", "Oswestry Disability Index", "ODI", "rachis"],
  ["quebec-back-pain-disability-scale", "Échelle d'incapacité lombaire de Québec", "QBPDS", "rachis"],
  ["dallas-pain-questionnaire", "Auto-questionnaire de Dallas", "DRAD", "rachis"],
  ["ndi-neck-disability-index", "Neck Disability Index", "NDI", "rachis"],
  ["npq-northwick-park", "Questionnaire de Northwick Park", "NPQ", "rachis"],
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
  ["moca-montreal-cognitive-assessment", "Montreal Cognitive Assessment", "MoCA", "cognition"],
  ["mmse-mini-mental-state", "Mini-Mental State Examination", "MMSE", "cognition"],
  ["bref-batterie-rapide-efficience-frontale", "Batterie rapide d'efficience frontale", "BREF", "cognition"],
  ["tmt-trail-making-test", "Trail Making Test A et B", "TMT", "cognition"],
  ["isncsci-score-asia", "ISNCSCI — score ASIA", "ISNCSCI", "medullaire"],
  ["scim-iii", "Spinal Cord Independence Measure III", "SCIM III", "medullaire"],
  ["wisci-ii", "Walking Index for Spinal Cord Injury II", "WISCI II", "medullaire"],
  ["mds-updrs", "MDS-UPDRS", "MDS-UPDRS", "neurodegeneratif"],
  ["stades-de-hoehn-et-yahr", "Stades de Hoehn et Yahr", "H&Y", "neurodegeneratif"],
  ["edss-kurtzke", "Expanded Disability Status Scale", "EDSS", "neurodegeneratif"],
  ["mfm-mesure-fonction-motrice", "Mesure de fonction motrice", "MFM", "neurodegeneratif"],
  ["echelle-hammersmith", "Échelle motrice fonctionnelle de Hammersmith", "HFMS", "neurodegeneratif"],
  ["berg-balance-scale", "Échelle d'équilibre de Berg", "BBS", "equilibre"],
  ["tinetti-poma", "Test de Tinetti", "POMA", "equilibre"],
  ["mini-bestest", "Mini-BESTest", "Mini-BESTest", "equilibre"],
  ["bestest", "BESTest", "BESTest", "equilibre"],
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
  ["pasipd-activite-physique-handicap", "Physical Activity Scale for Individuals with Physical Disabilities", "PASIPD", "fragilite"],
  ["sarc-f-sarcopenie", "SARC-F", "SARC-F", "fragilite"],
];

export const SCORES: Score[] = [...DOULEUR, ...EFFORT, ...AUTONOMIE, ...MEMBRE_INF, ...MEMBRE_SUP, ...RACHIS, ...NEURO, ...EQUILIBRE];

const PAR_SLUG = new Map(SCORES.map((s) => [s.slug, s]));

export function getScore(slug: string): Score | undefined {
  return PAR_SLUG.get(slug);
}

export function getCatalogue(): EntreeCatalogue[] {
  return LISTE.map(([slug, nom, sigle, domaine]) => {
    const d = PAR_SLUG.get(slug);
    return d
      ? { slug, nom: d.nom, sigle: d.sigle, domaine: d.domaine, statut: d.mode, resume: d.resume, population: d.population, duree: d.duree, motsCles: d.motsCles }
      : { slug, nom, sigle, domaine, statut: "preparation" as const };
  });
}

export const slugsListe = () => LISTE.map((l) => l[0]);

export const domaineDe = (id: DomaineId) => DOMAINES.find((d) => d.id === id)!;
