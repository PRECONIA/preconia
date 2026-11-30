/* PRECONIA Scores — épaule, coude et membre supérieur ; poignet, main et dextérité. */

import { batterie, ch, ids, nb, oui } from "@/lib/scores/dsl";
import type { Item, Score } from "@/lib/scores/types";

const AMPLITUDE_CONSTANT = "0=0 à 30°|2=31 à 60°|4=61 à 90°|6=91 à 120°|8=121 à 150°|10=Plus de 150°";

const JEBSEN = [
  "Écriture (phrase de 24 lettres)",
  "Retourner des cartes (simulation de pages)",
  "Ramasser de petits objets courants",
  "Simuler l'alimentation",
  "Empiler des pions",
  "Déplacer de gros objets légers",
  "Déplacer de gros objets lourds",
];
const jebsenItems: Item[] = (["d", "g"] as const).flatMap((c) =>
  JEBSEN.map((l, i) => nb(`${c}${i + 1}`, `${i + 1}. ${l}`, 0, 300, { unite: "s", step: 0.1, facultatif: true, section: c === "d" ? "Main droite" : "Main gauche" })),
);

export const MEMBRE_SUP: Score[] = [
  {
    slug: "score-de-constant-murley",
    nom: "Score de Constant-Murley",
    sigle: "Constant",
    domaine: "epaule-coude",
    resume: "Évaluation fonctionnelle de l'épaule sur 100 points : douleur (15), activités quotidiennes (20), mobilité active (40) et force (25).",
    population: "Adulte : pathologie de la coiffe des rotateurs, arthroplastie, fracture de l'épaule.",
    passation: "Hétéro-évaluation (interrogatoire, examen, dynamomètre).",
    duree: "10 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique.",
    references: [
      { texte: "Constant CR, Murley AH. A clinical method of functional assessment of the shoulder. Clin Orthop Relat Res. 1987;(214):160-4.", pmid: "3791738", role: "Publication princeps" },
    ],
    consignes: [
      "Force : abduction à 90° dans le plan de l'omoplate, maintenue 5 secondes ; 1 point par livre (0,45 kg), 25 points au maximum ; 0 si l'abduction à 90° est impossible. Certaines équipes comptent 1 point par 500 g : l'écart est minime.",
      "Le score relatif (côté atteint / côté sain) est calculé si le score du côté controlatéral est renseigné.",
    ],
    items: [
      ch("douleur", "Douleur", "15=Aucune|10=Légère|5=Modérée|0=Sévère", { section: "Douleur" }),
      ch("travail", "Activités professionnelles", "4=Aucune gêne|3=Gêne légère|2=Gêne modérée|1=Gêne importante|0=Impossible", { section: "Activités quotidiennes" }),
      ch("loisirs", "Activités de loisirs", "4=Aucune gêne|3=Gêne légère|2=Gêne modérée|1=Gêne importante|0=Impossible", { section: "Activités quotidiennes" }),
      ch("sommeil", "Sommeil", "2=Non perturbé|1=Réveils occasionnels|0=Réveils fréquents", { section: "Activités quotidiennes" }),
      ch("main", "Hauteur de travail de la main (sans douleur, avec une force suffisante)", "2=Jusqu'à la taille|4=Jusqu'à l'appendice xiphoïde|6=Jusqu'au cou|8=Jusqu'au sommet de la tête|10=Au-dessus de la tête", { section: "Activités quotidiennes" }),
      ch("antepulsion", "Antépulsion (élévation antérieure) active", AMPLITUDE_CONSTANT, { section: "Mobilité active (sans douleur)" }),
      ch("abduction", "Abduction active", AMPLITUDE_CONSTANT, { section: "Mobilité active (sans douleur)" }),
      ch("re", "Rotation externe : position la plus haute atteinte", "0=Aucune des positions|2=Main derrière la tête, coude en avant|4=Main derrière la tête, coude en arrière|6=Main sur le sommet de la tête, coude en avant|8=Main sur le sommet de la tête, coude en arrière|10=Élévation complète depuis le sommet de la tête", { section: "Mobilité active (sans douleur)" }),
      ch("ri", "Rotation interne : niveau atteint par le dos de la main", "0=Face latérale de la cuisse|2=Fesse|4=Articulation sacro-iliaque|6=Taille (L3)|8=Vertèbre T12|10=Entre les omoplates (T7)", { section: "Mobilité active (sans douleur)" }),
      nb("force", "Force d'abduction", 0, 40, { unite: "kg", step: 0.1, section: "Force" }),
      nb("controlateral", "Score de Constant du côté controlatéral (si connu)", 0, 100, { facultatif: true, section: "Comparaison" }),
    ],
    resultat: { agregat: { mode: "special", fn: "constant" }, sur: 100, sens: "100 = épaule normale ; à comparer au côté sain ou aux valeurs de référence selon l'âge et le sexe." },
    motsCles: ["Constant", "score de Constant", "Constant-Murley", "épaule"],
  },
  {
    slug: "score-de-rowe",
    nom: "Score de Rowe",
    sigle: "Rowe",
    domaine: "epaule-coude",
    resume: "Évaluation de l'épaule instable opérée (Bankart) sur 100 points : stabilité (50), mobilité (20), fonction (30).",
    population: "Adulte après stabilisation chirurgicale de l'épaule.",
    passation: "Hétéro-évaluation.",
    duree: "5 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique.",
    references: [
      { texte: "Rowe CR, Patel D, Southmayd WW. The Bankart procedure: a long-term end-result study. J Bone Joint Surg Am. 1978;60(1):1-16.", pmid: "624747", role: "Publication princeps" },
    ],
    items: [
      ch("stab", "Stabilité", "50=Pas de récidive, ni appréhension, ni subluxation|30=Appréhension dans certaines positions|10=Subluxation (sans réduction nécessaire)|0=Récidive de luxation"),
      ch("mob", "Mobilité", "20=Rotations externe et interne et élévation complètes (100 %)|15=75 % de la rotation externe, élévation et rotation interne normales|5=50 % de la rotation externe, 75 % de l'élévation et de la rotation interne|0=Pas de rotation externe, 50 % de l'élévation et de la rotation interne"),
      ch("fonc", "Fonction", "30=Aucune limitation au travail ni au sport, gêne minime ou absente|25=Légère limitation et gêne minime|10=Limitation modérée et gêne|0=Limitation marquée et douleur"),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 100,
      bandes: [
        { max: 50, label: "Mauvais (≤ 50)", niveau: "severe" },
        { max: 74, label: "Moyen (51–74)", niveau: "modere" },
        { max: 89, label: "Bon (75–89)", niveau: "leger" },
        { max: 100, label: "Excellent (90–100)", niveau: "normal" },
      ],
    },
    motsCles: ["score de Rowe", "instabilité épaule", "Bankart"],
  },
  {
    slug: "meps-mayo-elbow-performance-score",
    nom: "Mayo Elbow Performance Score",
    sigle: "MEPS",
    domaine: "epaule-coude",
    resume: "Score clinique du coude sur 100 : douleur (45), mobilité (20), stabilité (10) et fonction (25).",
    population: "Adulte : traumatologie, arthrose, arthroplastie du coude.",
    passation: "Hétéro-évaluation.",
    duree: "5 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique.",
    references: [
      { texte: "Morrey BF, An KN, Chao EYS. Functional evaluation of the elbow. In: Morrey BF, ed. The Elbow and Its Disorders. 2nd ed. Philadelphia: WB Saunders; 1993.", role: "Publication de référence" },
    ],
    items: [
      ch("douleur", "Douleur", "45=Aucune|30=Légère|15=Modérée|0=Sévère"),
      ch("mob", "Arc de mobilité (flexion-extension)", "20=Plus de 100°|15=50 à 100°|5=Moins de 50°"),
      ch("stab", "Stabilité", "10=Stable|5=Instabilité modérée|0=Instabilité franche"),
      oui("f1", "Fonction : se coiffer", 5, 0, { section: "Fonction (5 points par activité)" }),
      oui("f2", "Fonction : manger seul", 5, 0, { section: "Fonction (5 points par activité)" }),
      oui("f3", "Fonction : assurer son hygiène", 5, 0, { section: "Fonction (5 points par activité)" }),
      oui("f4", "Fonction : enfiler une chemise", 5, 0, { section: "Fonction (5 points par activité)" }),
      oui("f5", "Fonction : mettre ses chaussures", 5, 0, { section: "Fonction (5 points par activité)" }),
    ],
    resultat: {
      agregat: { mode: "somme" },
      sur: 100,
      bandes: [
        { max: 59, label: "Mauvais (< 60)", niveau: "severe" },
        { max: 74, label: "Moyen (60–74)", niveau: "modere" },
        { max: 89, label: "Bon (75–89)", niveau: "leger" },
        { max: 100, label: "Excellent (≥ 90)", niveau: "normal" },
      ],
    },
    motsCles: ["MEPS", "Mayo Elbow", "score du coude"],
  },
  {
    slug: "duruoz-cochin-echelle-main",
    nom: "Indice de Duruöz (Cochin Hand Function Scale)",
    sigle: "CHFS",
    domaine: "main",
    resume: "Incapacité fonctionnelle de la main : 18 activités cotées de 0 (sans difficulté) à 5 (impossible) ; total de 0 à 90.",
    population: "Adulte : polyarthrite rhumatoïde, arthrose digitale, sclérodermie, pathologie de la main.",
    passation: "Auto-questionnaire, sans aide technique.",
    duree: "3 à 5 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique (échelle élaborée à l'hôpital Cochin).",
    references: [
      { texte: "Duruöz MT, Poiraudeau S, Fermanian J, et al. Development and validation of a rheumatoid hand functional disability scale that assesses functional handicap. J Rheumatol. 1996;23(7):1167-72.", pmid: "8823687", role: "Publication princeps" },
    ],
    items: (
      [
        ["À la cuisine", ["Tenir un bol", "Saisir une bouteille pleine et la lever", "Tenir une assiette pleine", "Verser le liquide d'une bouteille pleine dans un verre", "Dévisser le couvercle d'un pot déjà ouvert", "Couper la viande avec un couteau", "Piquer efficacement avec une fourchette", "Peler un fruit"]],
        ["Habillage", ["Boutonner sa chemise", "Ouvrir puis fermer une fermeture éclair"]],
        ["Toilette", ["Presser un tube de dentifrice plein", "Tenir efficacement sa brosse à dents"]],
        ["Au bureau", ["Écrire une courte phrase avec un crayon ou un stylo ordinaire", "Écrire une lettre avec un crayon ou un stylo ordinaire"]],
        ["Divers", ["Tourner une poignée de porte ronde", "Couper un morceau de papier avec des ciseaux", "Saisir les pièces de monnaie posées sur une table", "Tourner une clé dans la serrure"]],
      ] as [string, string[]][]
    ).flatMap(([sec, ls], gi, arr) => {
      const debut = arr.slice(0, gi).reduce((n, [, l]) => n + l.length, 0) + 1;
      return batterie("h", ls, "0=Sans difficulté|1=Très peu de difficulté|2=Un peu de difficulté|3=Beaucoup de difficulté|4=Presque impossible|5=Impossible", { debut, section: sec, compact: false });
    }),
    resultat: { agregat: { mode: "somme" }, sur: 90, sens: "0 = aucune incapacité ; 90 = incapacité maximale." },
    motsCles: ["Duruöz", "Cochin", "fonction de la main", "polyarthrite"],
  },
  {
    slug: "nine-hole-peg-test",
    nom: "Nine Hole Peg Test",
    sigle: "9HPT",
    domaine: "main",
    resume: "Dextérité digitale : temps nécessaire pour placer neuf chevilles dans les trous d'une planchette puis les retirer, pour chaque main.",
    population: "Enfant à partir de 4 ans et adulte : neurologie (SEP, AVC, Parkinson), rhumatologie, chirurgie de la main.",
    passation: "Test chronométré, main dominante puis non dominante (deux essais par main dans le protocole MSFC).",
    duree: "5 min",
    mode: "complet",
    licence: "Test du domaine public.",
    references: [
      { texte: "Mathiowetz V, Weber K, Kashman N, Volland G. Adult norms for the Nine Hole Peg Test of finger dexterity. Occup Ther J Res. 1985;5(1):24-38.", role: "Protocole standardisé et normes adultes" },
    ],
    consignes: ["Saisir le temps (ou la moyenne des essais) de chaque main testée ; une main peut être laissée vide si elle n'est pas testée."],
    items: [
      nb("droite", "Main droite", 0, 300, { unite: "s", step: 0.1, facultatif: true }),
      nb("gauche", "Main gauche", 0, 300, { unite: "s", step: 0.1, facultatif: true }),
      ch("dominante", "Main dominante", "0=Droite|1=Gauche", { facultatif: true }),
    ],
    resultat: { agregat: { mode: "special", fn: "9hpt" }, label: "Main la plus lente", unite: "s", decimales: 1, sens: "Plus le temps est long, plus la dextérité est altérée." },
    interpretation: ["Comparer aux normes selon l'âge et le sexe (adulte jeune : environ 16 à 20 secondes). Dans la SEP, une augmentation d'au moins 20 % est considérée comme cliniquement significative."],
    motsCles: ["Nine Hole Peg Test", "9HPT", "dextérité"],
  },
  {
    slug: "box-and-block-test",
    nom: "Box and Block Test",
    sigle: "BBT",
    domaine: "main",
    resume: "Dextérité manuelle globale : nombre de cubes de 2,5 cm transportés d'un compartiment à l'autre en une minute, pour chaque main.",
    population: "Enfant à partir de 6 ans et adulte : neurologie, rhumatologie, gériatrie.",
    passation: "Test chronométré (1 minute par main, essai d'entraînement de 15 secondes).",
    duree: "5 min",
    mode: "complet",
    licence: "Test du domaine public.",
    references: [
      { texte: "Mathiowetz V, Volland G, Kashman N, Weber K. Adult norms for the Box and Block Test of manual dexterity. Am J Occup Ther. 1985;39(6):386-91.", pmid: "3160243", doi: "10.5014/ajot.39.6.386", role: "Protocole et normes adultes" },
    ],
    items: [
      nb("droite", "Main droite", 0, 150, { unite: "cubes", facultatif: true }),
      nb("gauche", "Main gauche", 0, 150, { unite: "cubes", facultatif: true }),
      ch("dominante", "Main dominante", "0=Droite|1=Gauche", { facultatif: true }),
    ],
    resultat: { agregat: { mode: "special", fn: "bbt" }, label: "Main la moins performante", unite: "cubes", sens: "Plus le nombre de cubes est élevé, meilleure est la dextérité." },
    interpretation: ["Comparer aux normes selon l'âge et le sexe (Mathiowetz 1985) et au côté controlatéral."],
    motsCles: ["Box and Block", "BBT", "dextérité manuelle"],
  },
  {
    slug: "purdue-pegboard-test",
    nom: "Purdue Pegboard Test",
    sigle: "Purdue",
    domaine: "main",
    resume: "Dextérité fine : nombre de chevilles placées en 30 secondes avec la main droite, la main gauche et les deux mains, puis nombre de pièces assemblées en 60 secondes.",
    population: "Adolescent et adulte : neurologie, réadaptation professionnelle.",
    passation: "Test chronométré (planchette standardisée).",
    duree: "10 min",
    mode: "complet",
    licence: "Test publié (Tiffin 1948) ; planchette et normes commerciales (Lafayette Instrument).",
    references: [
      { texte: "Tiffin J, Asher EJ. The Purdue pegboard: norms and studies of reliability and validity. J Appl Psychol. 1948;32(3):234-47.", pmid: "18867059", doi: "10.1037/h0061266", role: "Publication princeps" },
    ],
    items: [
      nb("d", "Main droite (30 s)", 0, 40, { unite: "chevilles" }),
      nb("g", "Main gauche (30 s)", 0, 40, { unite: "chevilles" }),
      nb("b", "Deux mains (30 s)", 0, 40, { unite: "paires" }),
      nb("a", "Assemblage (60 s)", 0, 80, { unite: "pièces", facultatif: true }),
    ],
    resultat: { agregat: { mode: "aucun" } },
    sousScores: [
      { id: "d", label: "Main droite", agregat: { mode: "valeur", item: "d" }, unite: "chevilles" },
      { id: "g", label: "Main gauche", agregat: { mode: "valeur", item: "g" }, unite: "chevilles" },
      { id: "b", label: "Deux mains", agregat: { mode: "valeur", item: "b" }, unite: "paires" },
      { id: "s", label: "Somme D + G + deux mains", agregat: { mode: "somme", items: ["d", "g", "b"] } },
      { id: "a", label: "Assemblage", agregat: { mode: "valeur", item: "a" }, unite: "pièces" },
    ],
    interpretation: ["À comparer aux normes selon l'âge, le sexe et la population de référence."],
    motsCles: ["Purdue Pegboard", "dextérité fine"],
  },
  {
    slug: "frenchay-arm-test",
    nom: "Frenchay Arm Test",
    sigle: "FAT",
    domaine: "main",
    resume: "Cinq tâches fonctionnelles du membre supérieur parétique, réussies ou échouées ; score de 0 à 5.",
    population: "Adulte hémiplégique après AVC.",
    passation: "Test de performance, patient assis devant une table, main dans le giron au départ de chaque tâche.",
    duree: "3 à 5 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique.",
    references: [
      { texte: "De Souza LH, Langton Hewer R, Miller S. Assessment of recovery of arm control in hemiplegic stroke patients. 1. Arm function tests. Int Rehabil Med. 1980;2(1):3-9.", role: "Publication princeps" },
      { texte: "Heller A, Wade DT, Wood VA, Sunderland A, Hewer RL, Ward E. Arm function after stroke: measurement and recovery over the first three months. J Neurol Neurosurg Psychiatry. 1987;50(6):714-9.", pmid: "3612152", doi: "10.1136/jnnp.50.6.714", role: "Validation" },
    ],
    items: [
      oui("t1", "1. Stabiliser une règle avec la main atteinte pendant que l'autre main trace un trait le long de celle-ci", 1, 0, { aide: "Réussite = 1 point" }),
      oui("t2", "2. Saisir un cylindre (12 mm × 5 cm) à 15 cm du bord de la table, le soulever d'environ 30 cm et le reposer sans le lâcher", 1, 0),
      oui("t3", "3. Saisir un verre à moitié plein, boire une gorgée et le reposer sans renverser", 1, 0),
      oui("t4", "4. Retirer puis replacer une pince à linge fixée sur une tige verticale, sans la faire tomber", 1, 0),
      oui("t5", "5. Se peigner (ou mimer) : dessus, arrière et côtés de la tête", 1, 0),
    ],
    resultat: { agregat: { mode: "somme" }, sur: 5, sens: "5 = toutes les tâches réussies." },
    motsCles: ["Frenchay Arm Test", "membre supérieur hémiplégie"],
  },
  {
    slug: "arat-action-research-arm-test",
    nom: "Action Research Arm Test",
    sigle: "ARAT",
    domaine: "main",
    resume: "Fonction du membre supérieur parétique : 19 tâches en quatre sous-tests (saisir, tenir, pincer, mouvements globaux), cotées de 0 à 3 ; total sur 57.",
    population: "Adulte après AVC ou lésion cérébrale.",
    passation: "Test de performance avec matériel standardisé.",
    duree: "10 min",
    mode: "complet",
    licence: "Libre d'utilisation en pratique clinique.",
    references: [
      { texte: "Lyle RC. A performance test for assessment of upper limb function in physical rehabilitation treatment and research. Int J Rehabil Res. 1981;4(4):483-92.", pmid: "7333761", doi: "10.1097/00004356-198112000-00001", role: "Publication princeps" },
    ],
    consignes: [
      "Règle hiérarchique de passation : dans chaque sous-test, si la première tâche (la plus difficile) est cotée 3, les autres tâches du sous-test sont cotées 3 ; si la première et la deuxième (la plus facile) sont cotées 0, le sous-test vaut 0. Sinon, toutes les tâches sont testées.",
    ],
    items: (
      [
        ["Saisir", ["Cube de 10 cm", "Cube de 2,5 cm", "Cube de 5 cm", "Cube de 7,5 cm", "Balle (7,5 cm de diamètre)", "Pierre (10 × 2,5 × 1 cm)"]],
        ["Tenir", ["Verser l'eau d'un verre dans un autre", "Tube de 2,25 cm", "Tube de 1 cm", "Rondelle sur un boulon"]],
        ["Pincer", ["Bille de 6 mm entre annulaire et pouce", "Bille de 1,5 cm entre index et pouce", "Bille de 6 mm entre majeur et pouce", "Bille de 6 mm entre index et pouce", "Bille de 1,5 cm entre annulaire et pouce", "Bille de 1,5 cm entre majeur et pouce"]],
        ["Mouvements globaux", ["Main derrière la tête", "Main sur le sommet de la tête", "Main à la bouche"]],
      ] as [string, string[]][]
    ).flatMap(([sec, ls], gi, arr) => {
      const debut = arr.slice(0, gi).reduce((n, [, l]) => n + l.length, 0) + 1;
      return batterie("t", ls, "3=3 — normale|2=2 — réalisée avec difficulté ou lenteur|1=1 — partiellement réalisée|0=0 — impossible", { debut, section: sec });
    }),
    resultat: { agregat: { mode: "somme" }, sur: 57 },
    sousScores: [
      { id: "s", label: "Saisir", agregat: { mode: "somme", items: ids("t", 6) }, sur: 18 },
      { id: "t", label: "Tenir", agregat: { mode: "somme", items: ids("t", 4, 7) }, sur: 12 },
      { id: "p", label: "Pincer", agregat: { mode: "somme", items: ids("t", 6, 11) }, sur: 18 },
      { id: "g", label: "Mouvements globaux", agregat: { mode: "somme", items: ids("t", 3, 17) }, sur: 9 },
    ],
    motsCles: ["ARAT", "Action Research Arm Test", "membre supérieur AVC"],
  },
  {
    slug: "jebsen-taylor-hand-function-test",
    nom: "Test de Jebsen-Taylor",
    sigle: "JTHFT",
    domaine: "main",
    resume: "Fonction manuelle dans sept activités chronométrées représentatives de la vie quotidienne, pour chaque main ; le résultat est la somme des temps.",
    population: "Enfant à partir de 6 ans et adulte : neurologie, chirurgie et rhumatologie de la main.",
    passation: "Test chronométré, main non dominante puis dominante.",
    duree: "15 min",
    mode: "complet",
    licence: "Test publié (Jebsen 1969), libre d'utilisation clinique.",
    references: [
      { texte: "Jebsen RH, Taylor N, Trieschmann RB, Trotter MJ, Howard LA. An objective and standardized test of hand function. Arch Phys Med Rehabil. 1969;50(6):311-9.", pmid: "5788487", role: "Publication princeps et normes" },
    ],
    consignes: ["Saisir les sept temps d'une main pour obtenir son total ; la seconde main peut être laissée vide."],
    items: jebsenItems,
    resultat: { agregat: { mode: "special", fn: "jebsen" }, label: "Total de la main la plus lente", unite: "s", decimales: 1, sens: "Plus le total est élevé, plus la fonction manuelle est altérée." },
    motsCles: ["Jebsen", "Jebsen-Taylor", "fonction de la main"],
  },
];

