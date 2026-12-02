/* Thésaurus « langage courant » des codes CCAM et CIM-10 : pour chaque libellé officiel, les
   termes qu'emploie un soignant ou un patient pour le chercher. Fonction pure (client et
   serveur), sans fichier : utilisée sur les fiches (« Termes courants et synonymes », meta
   description) et dans l'index des moteurs CCAM / CIM-10.

   Trois sources, du plus sûr au plus général :
   1. LEXIQUE : mots ou expressions officiels → équivalents courants (scanographie → scanner) ;
   2. morphologie : un mot savant = racine (organe) + suffixe (acte ou maladie) →
      « ablation de la vésicule biliaire » pour cholécystectomie, « arthrose du genou » pour
      gonarthrose ; la racine doit ouvrir le mot pour éviter les rapprochements fortuits ;
   3. racines isolées (adjectifs : hépatique → foie), seulement pour les racines longues.
   Les termes déjà présents dans le libellé ne sont pas répétés. */

import { norm } from "@/components/preconia/codageAliases";

/** Racines d'organes (sans accents) → organe en langage courant, avec article. Plus longues d'abord. */
const RACINES: [string, string][] = [
  ["cholecyst", "la vésicule biliaire"],
  ["cholangio", "les voies biliaires"],
  ["chole", "la vésicule biliaire"],
  ["parathyroid", "les glandes parathyroïdes"],
  ["thyroid", "la thyroïde"],
  ["surrenal", "la glande surrénale"],
  ["pancreat", "le pancréas"],
  ["pericard", "le péricarde"],
  ["periton", "le péritoine"],
  ["coronar", "les artères coronaires"],
  ["oesophag", "l'œsophage"],
  ["duoden", "le duodénum"],
  ["jejun", "le jéjunum"],
  ["append", "l'appendice"],
  ["gastr", "l'estomac"],
  ["hepat", "le foie"],
  ["splen", "la rate"],
  ["nephr", "le rein"],
  ["pyel", "le bassinet du rein"],
  ["ureter", "l'uretère"],
  ["urethr", "l'urètre"],
  ["prostat", "la prostate"],
  ["orchi", "le testicule"],
  ["hyster", "l'utérus"],
  ["salping", "la trompe utérine"],
  ["oophor", "l'ovaire"],
  ["ovari", "l'ovaire"],
  ["amnio", "le liquide amniotique"],
  ["mamm", "le sein"],
  ["mast", "le sein"],
  ["pneumo", "le poumon"],
  ["pulmon", "le poumon"],
  ["bronch", "les bronches"],
  ["trache", "la trachée"],
  ["laryng", "le larynx"],
  ["pharyng", "la gorge"],
  ["amygdal", "les amygdales"],
  ["rhino", "le nez"],
  ["sinus", "les sinus"],
  ["tympan", "le tympan"],
  ["myring", "le tympan"],
  ["mastoid", "la mastoïde"],
  ["ophtalm", "l'œil"],
  ["kerat", "la cornée"],
  ["blephar", "la paupière"],
  ["dacryo", "les voies lacrymales"],
  ["retin", "la rétine"],
  ["cardi", "le cœur"],
  ["aort", "l'aorte"],
  ["arteri", "l'artère"],
  ["phleb", "la veine"],
  ["angio", "les vaisseaux"],
  ["lymph", "les ganglions lymphatiques"],
  ["encephal", "le cerveau"],
  ["crani", "le crâne"],
  ["mening", "les méninges"],
  ["myel", "la moelle épinière"],
  ["neur", "le nerf"],
  ["spondyl", "les vertèbres"],
  ["vertebr", "les vertèbres"],
  ["rachi", "la colonne vertébrale"],
  ["lomb", "le bas du dos"],
  ["cervic", "le cou"],
  ["dors", "le dos"],
  ["arthr", "l'articulation"],
  ["gon", "le genou"],
  ["cox", "la hanche"],
  ["chondr", "le cartilage"],
  ["tendin", "le tendon"],
  ["teno", "le tendon"],
  ["oste", "l'os"],
  ["myo", "le muscle"],
  ["my", "le muscle"],
  ["derm", "la peau"],
  ["onych", "l'ongle"],
  ["gingiv", "la gencive"],
  ["gloss", "la langue"],
  ["sial", "les glandes salivaires"],
  ["pleur", "la plèvre"],
  ["lapar", "l'abdomen"],
  ["coelio", "l'abdomen"],
  ["herni", "la hernie"],
  ["proct", "l'anus et le rectum"],
  ["rect", "le rectum"],
  ["colp", "le vagin"],
  ["colo", "le côlon"],
  ["col", "le côlon"],
  ["cyst", "la vessie"],
];

/** Suffixes (acte ou maladie) → formulation courante. */
const SUFFIXES: [string, string][] = [
  ["ectomie", "ablation"],
  ["stomie", "stomie"],
  ["tomie", "incision"],
  ["plastie", "réparation"],
  ["rraphie", "suture"],
  ["raphie", "suture"],
  ["pexie", "fixation"],
  ["scopie", "endoscopie"],
  ["graphie", "imagerie"],
  ["centese", "ponction"],
  ["lithiase", "calculs"],
  ["arthrose", "arthrose"],
  ["megalie", "augmentation de volume"],
  ["pathie", "maladie"],
  ["algie", "douleur"],
  ["ite", "inflammation"],
];

/* Ordre de recherche : du plus long au plus court, pour que « mastoïd » passe avant « mast »
   (mastoïdite ≠ sein) et « graphie » avant « raphie » (mammographie ≠ suture). */
const parLongueur = (t: [string, string][]) => [...t].sort((a, b) => b[0].length - a[0].length);
const RACINES_TRIEES = parLongueur(RACINES);
const SUFFIXES_TRIES = parLongueur(SUFFIXES);

/** Mots dont la décomposition racine + suffixe serait fausse : formulation imposée. */
const MOTS: Record<string, string> = {
  cervicectomie: "ablation du col de l'utérus",
  cervicite: "inflammation du col de l'utérus",
  trachelectomie: "ablation du col de l'utérus",
  colpotrachelectomie: "ablation du col de l'utérus et du haut du vagin",
  colpocervicectomie: "ablation du col de l'utérus et du haut du vagin",
  colposcopie: "examen du col de l'utérus",
  myomectomie: "ablation de fibrome utérin",
  osteotomie: "section de l'os",
};

/** Faux amis : mots qui commencent par une racine sans désigner l'organe (gonioscopie = œil,
    kératinocyte = peau, rétinaculum = ligament, arthropode, angiotensine, phlébotome…). */
const FAUX_AMIS =
  /^(gonio|myom|peritons|keratin|keratos|keratoderm|keratolyt|keratoacanth|arthropod|cardia$|angiotens|angiostrong|angiocholit|rachitis|phlebotom|trachel|retinacul|pneumoperit|pneumoperic|pneumomediast)/;

/** Mots ou expressions officiels (sans accents) → termes courants. */
const LEXIQUE: [string, string[]][] = [
  // actes et diagnostics parmi les plus recherchés : terme d'usage d'abord
  ["prelevement cervicovaginal", ["frottis", "frottis cervico-utérin", "dépistage du cancer du col de l'utérus"]],
  ["dispositif intra uterin", ["stérilet", "DIU"]],
  ["mammographie de depistage", ["dépistage du cancer du sein"]],
  ["detartrage", ["nettoyage des dents"]],
  ["radiographie panoramique dentomaxillaire", ["panoramique dentaire", "radio panoramique"]],
  ["radiographie du thorax", ["radio des poumons", "radio pulmonaire"]],
  ["avulsion d 1 dent", ["extraction dentaire", "arrachage de dent"]],
  ["enregistrement continu pendant au moins 24 heures", ["Holter ECG", "Holter cardiaque"]],
  ["echographie doppler transthoracique du coeur", ["échographie cardiaque", "ETT", "écho du cœur"]],
  ["spirometrie", ["EFR", "explorations fonctionnelles respiratoires", "test du souffle"]],
  ["echographie doppler des veines des membres inferieurs", ["doppler veineux", "écho-doppler des jambes"]],
  ["echographie transcutanee de l abdomen", ["échographie abdominale"]],
  ["echographie biometrique et morphologique d une grossesse", ["échographie de grossesse", "écho obstétricale"]],
  ["endoscopie oeso gastro duodenale", ["gastroscopie", "fibroscopie gastrique", "FOGD"]],
  ["osteodensitometrie", ["densitométrie osseuse", "DMO", "dépistage de l'ostéoporose"]],
  ["exerese de lesion superficielle de la peau", ["ablation de grain de beauté", "ablation de kyste cutané"]],
  ["plaie superficielle de la peau", ["points de suture"]],
  ["plaie profonde de la peau", ["points de suture"]],
  ["surmenage", ["burn-out", "épuisement professionnel"]],
  ["episodes depressifs", ["dépression"]],
  ["troubles anxieux", ["anxiété", "angoisse"]],
  ["anxiete generalisee", ["TAG"]],
  ["trouble panique", ["crise d'angoisse", "attaque de panique"]],
  ["reaction a un facteur de stress severe", ["stress aigu", "stress post-traumatique"]],
  ["etat de stress post traumatique", ["ESPT", "PTSD", "syndrome post-traumatique"]],
  ["diabete sucre de type 2", ["diabète de type 2", "DT2", "DNID"]],
  ["diabete sucre de type 1", ["diabète de type 1", "DT1", "diabète insulinodépendant"]],
  ["covid 19", ["coronavirus", "SARS-CoV-2"]],
  ["fibromyalgie", ["syndrome fibromyalgique", "douleurs diffuses chroniques"]],
  ["troubles hyperkinetiques", ["TDAH", "trouble du déficit de l'attention avec hyperactivité", "hyperactivité"]],
  ["perturbation de l activite et de l attention", ["TDAH", "trouble du déficit de l'attention avec hyperactivité"]],
  ["troubles envahissants du developpement", ["TSA", "trouble du spectre de l'autisme", "autisme"]],
  ["autisme infantile", ["TSA", "trouble du spectre de l'autisme"]],
  ["syndrome d asperger", ["TSA", "autisme"]],
  ["utilisation d alcool", ["alcoolisme", "addiction à l'alcool"]],
  ["fibrillation et flutter auriculaires", ["FA", "fibrillation auriculaire", "arythmie"]],
  ["maladies pulmonaires obstructives chroniques", ["BPCO", "bronchite chronique"]],
  ["maladie pulmonaire obstructive chronique", ["BPCO", "bronchite chronique"]],
  ["trouble affectif bipolaire", ["trouble bipolaire", "bipolarité", "maniaco-dépression"]],
  ["migraine", ["mal de tête"]],
  ["schizophrenie", ["psychose"]],
  ["epilepsie", ["crise d'épilepsie", "convulsions"]],
  ["scanographie", ["scanner", "tomodensitométrie"]],
  ["remnographie", ["IRM", "imagerie par résonance magnétique"]],
  ["echographie", ["écho"]],
  ["electrocardiographie", ["ECG", "électrocardiogramme"]],
  ["electroencephalographie", ["EEG"]],
  ["electromyographie", ["EMG"]],
  ["coelioscopie", ["laparoscopie", "chirurgie mini-invasive"]],
  ["arthroplastie", ["prothèse articulaire"]],
  ["osteosynthese", ["fixation de fracture (plaque, vis, clou)"]],
  ["exerese", ["ablation", "retrait"]],
  ["resection", ["ablation partielle"]],
  ["biopsie", ["prélèvement"]],
  ["ponction", ["prélèvement à l'aiguille"]],
  ["parage", ["nettoyage de plaie"]],
  ["injection", ["piqûre"]],
  ["ablation de materiel d osteosynthese", ["retrait de plaque, vis ou clou"]],
  ["infarctus", ["crise cardiaque"]],
  ["accident vasculaire cerebral", ["AVC"]],
  ["hypertension essentielle", ["HTA", "hypertension", "tension"]],
  ["fibrillation auriculaire", ["arythmie", "FA"]],
  ["insuffisance cardiaque", ["cœur fatigué"]],
  ["thrombose veineuse profonde", ["phlébite"]],
  ["embolie pulmonaire", ["caillot dans le poumon"]],
  ["pneumopathie", ["pneumonie"]],
  ["bronchopneumopathie chronique obstructive", ["BPCO"]],
  ["gastroenterite", ["gastro"]],
  ["reflux gastro oesophagien", ["RGO", "brûlures d'estomac"]],
  ["episode depressif", ["dépression"]],
  ["trouble anxieux", ["anxiété"]],
  ["maladie d alzheimer", ["Alzheimer", "démence", "troubles de la mémoire"]],
  ["maladie de parkinson", ["Parkinson"]],
  ["sclerose en plaques", ["SEP"]],
  ["dermatite atopique", ["eczéma"]],
  ["herpes zoster", ["zona"]],
  ["lombosciatique", ["sciatique"]],
  ["syndrome du canal carpien", ["canal carpien", "fourmillements de la main"]],
  ["hernie inguinale", ["hernie de l'aine"]],
  ["lithiase urinaire", ["calcul rénal", "colique néphrétique"]],
  ["conjonctivite", ["œil rouge"]],
  ["transfusion", ["perfusion de sang"]],
  ["anesthesie generale", ["AG", "narcose"]],
  ["anesthesie locoregionale", ["ALR", "bloc anesthésique"]],
  ["cataracte", ["opacification du cristallin"]],
  ["tumeur maligne", ["cancer"]],
  ["carcinome", ["cancer"]],
  ["neoplasie", ["tumeur"]],
  ["tumeur benigne", ["tumeur non cancéreuse"]],
  ["lithiase", ["calcul"]],
  ["cephalee", ["mal de tête"]],
  ["lombalgie", ["mal de dos", "lumbago"]],
  ["lumbago", ["mal de dos"]],
  ["dyspnee", ["essoufflement"]],
  ["prurit", ["démangeaisons"]],
  ["pyrexie", ["fièvre"]],
  ["asthenie", ["fatigue"]],
  ["syncope", ["malaise avec perte de connaissance"]],
  ["entorse", ["foulure"]],
  ["luxation", ["déboîtement"]],
  ["contusion", ["hématome", "bleu"]],
  ["fracture", ["os cassé"]],
  ["diabete sucre", ["diabète"]],
  ["obesite", ["surpoids"]],
  ["epistaxis", ["saignement de nez"]],
  ["hematurie", ["sang dans les urines"]],
  ["cystite", ["infection urinaire"]],
  ["pyelonephrite", ["infection du rein"]],
  ["rhinopharyngite", ["rhume"]],
  ["varicelle", ["picote"]],
  ["vertige", ["étourdissement"]],
  ["insomnie", ["troubles du sommeil"]],
  ["presbytie", ["vue qui baisse de près"]],
  ["hallux valgus", ["oignon du pied"]],
  ["gonalgie", ["douleur du genou"]],
  ["gonarthrose", ["arthrose du genou"]],
  ["coxarthrose", ["arthrose de la hanche"]],
  ["scoliose", ["déviation de la colonne"]],
  ["hemorroides", ["crise hémorroïdaire"]],
  ["incontinence", ["fuites"]],
  // symptômes et diagnostics les plus recherchés « en langage courant » (Search Console, 12/2026)
  ["douleur thoracique", ["douleur de poitrine", "mal à la poitrine", "oppression thoracique"]],
  ["gorge et du thorax", ["douleur de poitrine", "mal de gorge"]],
  ["douleur precordiale", ["douleur cardiaque", "douleur au cœur"]],
  ["douleur abdominale", ["mal au ventre", "douleur au ventre"]],
  ["douleurs abdominales", ["mal au ventre", "douleur au ventre"]],
  ["etourdissements", ["vertiges", "tête qui tourne"]],
  ["malaise et fatigue", ["asthénie", "épuisement"]],
  ["syncope et collapsus", ["évanouissement", "perte de connaissance"]],
  ["fievre d origine autre et inconnue", ["température", "hyperthermie"]],
  ["paresthesie", ["fourmillements", "picotements"]],
  ["fibromatose de l aponevrose plantaire", ["aponévrosite plantaire", "fasciite plantaire"]],
  ["anomalies du metabolisme des lipoproteines", ["dyslipidémie", "cholestérol"]],
  ["hypercholesterolemie", ["cholestérol élevé", "dyslipidémie"]],
  ["colique nephretique", ["calcul rénal", "crise de colique néphrétique"]],
  ["reflux gastrooesophagien", ["RGO", "brûlures d'estomac", "remontées acides"]],
  ["infection des voies urinaires", ["infection urinaire"]],
  ["chute sans precision", ["chute de sa hauteur"]],
  ["chute de plain pied", ["chute de sa hauteur"]],
  ["osteoporose", ["fragilité osseuse"]],
  ["hemorragie de l anus et du rectum", ["rectorragie", "sang dans les selles"]],
  ["cervicalgie", ["douleur cervicale", "mal au cou"]],
  ["dorsalgie", ["mal de dos", "douleur dorsale"]],
];

const AMBIGUES = new Set(["chole", "cervic", "lymph"]);

const de = (organe: string) =>
  organe.startsWith("le ")
    ? "du " + organe.slice(3)
    : organe.startsWith("les ")
      ? "des " + organe.slice(4)
      : "de " + organe;
const sansArticle = (organe: string) => organe.replace(/^(le |la |les |l')/, "");

/** Termes courants et synonymes d'un libellé officiel (au plus `max`). */
export function termesCourants(label: string, max = 8): string[] {
  const n = " " + norm(label).replace(/[^a-z0-9]+/g, " ") + " ";
  const out: string[] = [];
  const add = (t: string) => {
    const tn = norm(t);
    if (out.length < max && !out.some((x) => norm(x) === tn) && !n.includes(" " + tn + " ")) out.push(t);
  };
  // 1. lexique
  // (« agoraphobie sans trouble panique » ne doit pas donner « attaque de panique »)
  for (const [off, courants] of LEXIQUE)
    if (n.includes(" " + off + " ") && !n.includes(" sans " + off + " ")) courants.forEach(add);
  if (n.includes(" injection ") && /articul|bourse sereuse|peridural|epidural|foramin|facettaire/.test(n)) add("infiltration");
  // « Tumeur maligne du sein » → « cancer du sein »
  const cancer = norm(label).match(/^tumeur maligne (du |de la |de l'|des |d')/);
  if (cancer) add("cancer " + label.slice(cancer[0].length - cancer[1].length).trim().replace(/[,(].*$/, "").trim());
  const mots = n.trim().split(" ").filter((w) => w.length >= 6);
  // 2. morphologie : racine qui ouvre le mot + suffixe qui le ferme
  for (const [i, w] of mots.entries()) {
    if (MOTS[w]) {
      add(MOTS[w]);
      continue;
    }
    // « lacrymo-dacryo-cystographie » : le sac lacrymal, pas la vessie
    if (FAUX_AMIS.test(w) || mots[i - 1]?.startsWith("dacryo")) continue;
    const s = SUFFIXES_TRIES.find(([suf]) => w.endsWith(suf) && w.length >= suf.length + 2);
    if (!s) continue;
    const prefixe = w.slice(0, -s[0].length);
    const r = RACINES_TRIEES.find(([racine]) => prefixe.startsWith(racine) && prefixe.length - racine.length <= 3);
    if (!r) continue;
    add(s[0] === "stomie" ? `stomie ${de(r[1])}` : `${s[1]} ${de(r[1])}`);
  }
  // 3. adjectifs d'organe (racines longues seulement) : hépatique → foie ; racines ambiguës
  //    exclues (cervical = cou ou col de l'utérus, cholestérol, lymphocyte)
  for (const w of mots) {
    if (MOTS[w] || FAUX_AMIS.test(w)) continue;
    const r = RACINES_TRIEES.find(([racine]) => racine.length >= 5 && !AMBIGUES.has(racine) && w.startsWith(racine));
    if (r) add(sansArticle(r[1]));
  }
  return out;
}
