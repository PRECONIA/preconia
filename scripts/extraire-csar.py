#!/usr/bin/env python3
"""Extrait public/csar.json (PRECONIA Aide au codage CSAR) du guide officiel de l'ATIH.

    python3 scripts/extraire-csar.py guide_csar_version_n1_2026.pdf "version n°1 2026" > public/csar.json

Source : « Catalogue spécifique des actes de réadaptation — CSAR », guide de codage ATIH
(https://www.atih.sante.fr/nomenclatures-de-recueil-de-linformation/presentation).
On lit les tableaux du PDF par la position du texte (PyMuPDF), sans saisie manuelle :

  - annexe 1 (liste des codes) : libellé, définition, fonction CIF, exclusions, description ;
    chaque cellule est relue par get_textbox dans les bornes de sa colonne, et une ligne
    sans code prolonge l'acte précédent (actes à cheval sur deux pages) ;
  - annexe 3 (associations) : modalité collective et matrice actes × modulateurs ; un « oui »
    est rattaché à la colonne dont l'en-tête (page 1 de la matrice) est la plus proche en x ;
  - annexe 4 (table d'aide au codage) : correspondances CSARR → CSAR, ancrées sur les codes
    CSARR de la colonne de gauche (« ZZZ » = pas d'équivalent).

Contrôles bloquants : 146 actes, 512 codes CSARR distincts, toute cible CSAR existe, chaque
acte a sa ligne dans les deux matrices de l'annexe 3.

Dépendance : PyMuPDF (pip install pymupdf).
"""
import contextlib
import json
import re
import sys

import fitz

# PyMuPDF écrit un conseil (« pymupdf_layout ») sur stdout au premier find_tables : le JSON
# sortant sur stdout, tout le reste est renvoyé vers stderr.
_sortie = sys.stdout
contextlib.redirect_stdout(sys.stderr).__enter__()

PDF = sys.argv[1]
VERSION = sys.argv[2] if len(sys.argv) > 2 else ""
doc = fitz.open(PDF)
CODE = re.compile(r"^\d{2}[ESMP]\d{2}$")


def pages_entre(debut, fin):
    """Index (0-based) des pages dont le texte commence après le titre `debut` et avant `fin`."""
    titres = {}
    for i, p in enumerate(doc):
        t = re.sub(r"\s+", " ", p.get_text()).upper()
        if len(t) > 400 or "...." in t:
            continue  # page de titre seulement (le sommaire contient des points de conduite)
        for k in (debut, fin):
            if k not in titres and k.upper() + " :" in t:
                titres[k] = i
    return range(titres[debut] + 1, titres[fin])


# ----------------------------------------------------------------- mise en forme du texte
def deplie(s):
    """Recolle les lignes coupées par la largeur de colonne ; garde une ligne par puce « - »."""
    out = []
    for l in (re.sub(r"[ \t ]+", " ", x).strip() for x in s.split("\n")):
        if not l:
            continue
        if not out or re.match(r"^[-–•▪]\s", l):
            out.append(l)
        elif out[-1].endswith("-") and not out[-1].endswith(" -") and l[:1].islower():
            out[-1] += l  # neuro- / sensitivo-motrices
        else:
            out[-1] += " " + l
    return "\n".join(out)


def une_ligne(s):
    return deplie(s).replace("\n", " ")


# ----------------------------------------------------------------- annexe 1 : liste des codes
NOMS = ["Code", "Libellé", "Définition", "Fonction CIF", "Exclusions", "Description"]


def canon(h):
    h = re.sub(r"\s+", " ", h)
    if h.startswith("Exclusion"):
        return "Exclusions"
    if "CIF" in h or h.startswith("Activité"):
        return "Fonction CIF"
    return h


actes, cur = [], None
for pno in pages_entre("ANNEXE 1", "ANNEXE 2"):
    pg = doc[pno]
    for t in pg.find_tables().tables:
        hdr = None
        for ri, r in enumerate(t.rows[:3]):
            noms = [canon(pg.get_textbox(fitz.Rect(c)).strip()) if c else "" for c in r.cells]
            if "Libellé" in noms:
                hdr = (ri, [(n, fitz.Rect(c)) for n, c in zip(noms, r.cells) if c and n in NOMS])
                break
        if not hdr:
            continue  # fragment de cellule détecté comme tableau : son texte est relu par la cellule englobante
        ri, cols = hdr
        cols.sort(key=lambda x: x[1].x0)
        xs = [(n, r.x0, cols[i + 1][1].x0 if i + 1 < len(cols) else t.bbox[2]) for i, (n, r) in enumerate(cols)]
        xs[0] = (xs[0][0], t.bbox[0], xs[0][2])
        for r in t.rows[ri + 1:]:
            y0, y1 = r.bbox[1], r.bbox[3]
            vals = {n: pg.get_textbox(fitz.Rect(a, y0, b, y1)).strip() for n, a, b in xs}
            code = (vals.get("Code") or "").split("\n")[0].strip()
            if CODE.match(code):
                cur = {"code": code, **{k: vals.get(k, "") for k in NOMS[1:]}}
                actes.append(cur)
            elif cur and any(vals.values()):
                for k in NOMS[1:]:
                    if vals.get(k):
                        cur[k] = (cur[k] + "\n" + vals[k]).strip()

# ----------------------------------------------------------------- annexe 3 : modalités, modulateurs
def lignes_actes(pg):
    out = []
    for t in pg.find_tables().tables:
        for r in t.rows:
            rect = fitz.Rect(r.bbox)
            mots = pg.get_text("words", clip=rect)
            codes = [w for w in mots if CODE.match(w[4]) and w[0] < rect.x0 + 60]
            if codes:
                out.append((codes[0][4], mots))
    return out


p3 = list(pages_entre("ANNEXE 3", "ANNEXE 4"))
collective, modulateurs, cx = {}, {}, {}
COLS = ["Temps", "L1", "L2", "L3", "QM", "QI", "QF", "QS", "QQ", "QC", "Niv"]
debut_matrice = next(p for p in p3 if "Modulateurs et associations" in doc[p].get_text())
for pno in p3:
    pg = doc[pno]
    if pno < debut_matrice:  # tableau « Modalité collective » (en-tête en première page seulement)
        for code, mots in lignes_actes(pg):
            collective[code] = any(w[4] == "oui" for w in mots)
        continue
    for w in pg.get_text("words"):  # en-tête de la matrice (première page seulement)
        if w[4] in COLS[1:-1] and w[4] not in cx:
            cx[w[4]] = (w[0] + w[2]) / 2
        elif w[4].startswith("Temp") and "Temps" not in cx:
            cx["Temps"] = (w[0] + w[2]) / 2
        elif w[4] in ("tech", "Niv") and "Niv" not in cx:
            cx["Niv"] = (w[0] + w[2]) / 2
    for code, mots in lignes_actes(pg):
        vus = set()
        for w in mots:
            if w[4] == "oui":
                x = (w[0] + w[2]) / 2
                col = min(cx, key=lambda k: abs(cx[k] - x))
                assert abs(cx[col] - x) < 8, (code, w)
                vus.add(col)
        modulateurs[code] = sorted(vus, key=COLS.index)

# ----------------------------------------------------------------- annexe 4 : CSARR → CSAR
CIBLE = re.compile(r"^(\d{2}[ESMP]\d{2}|ZZZ)$")
corresp = []
for pno in pages_entre("ANNEXE 4", "ADDENDUM 1"):
    pg = doc[pno]
    H, L = pg.rect.height, pg.rect.width
    W = [w for w in pg.get_text("words") if not (w[1] > 0.93 * H and w[4] == str(pno + 1))]
    cc = [w for w in W if CIBLE.match(w[4]) and w[0] > 200]
    if not cc:
        continue
    c3, c4 = min(w[0] for w in cc) - 2, max(w[2] for w in cc) + 1
    gauche = [w for w in W if w[0] < 60 and (re.fullmatch(r"[A-Z]{3}\+\d{0,3}", w[4]) or re.fullmatch(r"\d{1,3}", w[4]) or w[4] == "ZZZ")]
    c2 = max(w[2] for w in gauche) + 1
    ys = []
    for a in sorted((w for w in gauche if not w[4].isdigit()), key=lambda w: w[1]):
        if not ys or a[1] - ys[-1] > 4:
            ys.append(a[1])
    bandes = [(None, 0, ys[0] - 1)] if corresp else []
    bandes += [(i, ys[i] - 1, ys[i + 1] - 1 if i + 1 < len(ys) else 0.945 * H) for i in range(len(ys))]
    for i, y0, y1 in bandes:
        code_mots = [w[4] for w in sorted(W, key=lambda w: w[1]) if w[0] < c2 and y0 <= w[1] < y1]
        lib = une_ligne(pg.get_textbox(fitz.Rect(c2, y0, c3, y1)))
        cible = next((x for x in pg.get_textbox(fitz.Rect(c3, y0, c4, y1)).split() if CIBLE.match(x)), None)
        if i is None:  # suite de la dernière ligne de la page précédente
            corresp[-1]["csarr"] += "".join(x for x in code_mots if x != "ZZZ")
            if lib:
                corresp[-1]["label"] = (corresp[-1]["label"] + " " + lib).strip()
            continue
        corresp.append({"csarr": "".join(x for x in code_mots if x != "ZZZ") or "ZZZ",
                        "label": lib.replace("ZZZ", "").strip(), "csar": cible})

# ----------------------------------------------------------------- contrôles
codes = {a["code"] for a in actes}
csarr = [c for c in corresp if c["csarr"] != "ZZZ"]
assert len(actes) == 146 and len(codes) == 146, len(actes)
assert len({c["csarr"] for c in csarr}) == 512, len({c["csarr"] for c in csarr})
assert all(re.fullmatch(r"[A-Z]{3}\+\d{3}", c["csarr"]) for c in csarr)
assert all(c["csar"] in codes or c["csar"] == "ZZZ" for c in corresp), [c for c in corresp if c["csar"] not in codes]
assert set(collective) == codes and set(modulateurs) == codes, (codes - set(collective), codes - set(modulateurs))

# ----------------------------------------------------------------- référentiels du guide (chapitres 1.2, 1.5, 2.4 ; annexe 2)
CHAPITRES = {
    "01": "Fonctions cérébrales",
    "02": "Fonctions sensorielles et douleur",
    "03": "Fonctions de la voix et de la parole",
    "04": "Fonctions cardiaques, vasculaires et respiratoires",
    "05": "Fonctions digestives et nutrition",
    "06": "Fonctions génito-urinaires et reproductives",
    "07": "Fonctions de l’appareil locomoteur et liées au mouvement",
    "08": "Fonctions de la peau et des phanères",
    "09": "Appareillage",
    "10": "Éducation et information",
    "11": "Activités et participation",
}
OBJECTIFS = {"E": "Évaluation", "S": "Séance", "M": "Mise à disposition d’appareillage", "P": "Préparation / suivi de dossier"}
MODULATEURS = [
    ["T0", "Temps", "Séance d’une demi-heure (< 45 minutes)"],
    ["T1", "Temps", "Séance de 1 heure [45 ; 70 minutes ["],
    ["T2", "Temps", "Séance de 1 heure et demie [70 ; 100 minutes ["],
    ["T3", "Temps", "Séance de 2 heures [100 ; 130 minutes ["],
    ["T4", "Temps", "Séance de plus de 2 heures (≥ 130 minutes)"],
    ["L1", "Lieu", "Réalisation de l’acte hors établissement, en milieu urbain ou naturel"],
    ["L2", "Lieu", "Réalisation de l’acte sur le lieu d’activité du patient (domicile, travail…)"],
    ["L3", "Lieu", "Réalisation de l’acte dans un autre établissement"],
    ["QM", "Technicité", "Plateau technique spécialisé (PTS) de balnéothérapie"],
    ["QI", "Technicité", "PTS d’isocinétisme"],
    ["QF", "Technicité", "PTS de rééducation intensive des membres inférieurs"],
    ["QS", "Technicité", "PTS de rééducation assistée du membre supérieur"],
    ["QQ", "Technicité", "PTS d’analyse quantifiée de la marche et du mouvement"],
    ["QC", "Technicité", "PTS de rééducation du retour à la conduite (simulateur et/ou véhicule adapté)"],
]
NIVEAUX = [
    ["0", "Par défaut (QM, QI, QF ou modulateur de technicité non codé)"],
    ["1", "QS : assistance robotisée · QQ : analyse quantifiée simple · QC : simulateur de conduite"],
    ["2", "QS : assistance non robotisée avec travail de l’intention du mouvement · QQ : analyse combinée et synchronisée · QC : véhicule adapté"],
]
EXTENSIONS = [
    ["P3", "Locaux permettant la simulation d’espaces de vie"],
    ["P4", "Appartement d’autonomie"],
    ["P7", "Équipements d’exploration de l’équilibre et/ou de la posture"],
    ["A1", "Utilisation d’un espace de stimulation multisensorielle contrôlée [espace snoezelen]"],
    ["A2", "Utilisation d’une nappe de mesure de pression en positionnement"],
    ["A3", "Utilisation d’une plateforme oscillométrique motorisée de rééducation avec capteurs de force et rétrocontrôle [feedback] visuel"],
    ["A4", "Utilisation d’une piscine ou d’une autre balnéothérapie"],
]
INTERVENANTS = [
    ["10", "Médecin"], ["21", "Infirmier"], ["22", "Masseur-kinésithérapeute"], ["23", "Pédicure-podologue"],
    ["24", "Orthophoniste"], ["25", "Orthoptiste"], ["26", "Diététicien"], ["27", "Ergothérapeute"],
    ["28", "Psychomotricien"], ["30", "Psychologue"], ["31", "Orthoprothésiste"], ["32", "Podo-orthésiste"],
    ["33", "Neuropsychologue"], ["41", "Manipulateur en électroradiologie"], ["61", "Éducateur spécialisé"],
    ["62", "Assistant de service social"], ["63", "Éducateur de jeunes enfants"], ["64", "Animateur"],
    ["65", "Moniteur d’atelier"], ["66", "Moniteur éducateur"], ["67", "Enseignant général"],
    ["68", "Instituteur spécialisé"], ["69", "Éducateur sportif"], ["70", "Enseignant en activité physique adaptée"],
    ["71", "Ergonome"], ["72", "Psychotechnicien"], ["73", "Conseiller en économie sociale et familiale"],
    ["74", "Documentaliste"], ["75", "Moniteur d’autoécole"], ["76", "Chiropracteur ostéopathe"],
    ["77", "Socio-esthéticien"], ["80", "Autre professionnel intervenant en éducation thérapeutique et prévention"],
    ["81", "Autre professionnel formé à des prises en charge particulières"], ["88", "Autre intervenant"],
]
NIV = {"Temps": ["T0", "T1", "T2", "T3", "T4"]}

json.dump(
    {
        "version": f"CSAR — {VERSION}".strip(" —"),
        "source": "Guide de codage CSAR, ATIH — annexes 1 (liste des codes), 2 (modulateurs), 3 (associations) et 4 (table d’aide au codage CSARR → CSAR)",
        "chapitres": CHAPITRES,
        "objectifs": OBJECTIFS,
        "modulateurs": MODULATEURS,
        "niveaux": NIVEAUX,
        "extensions": EXTENSIONS,
        "intervenants": INTERVENANTS,
        "cols": ["code", "label", "definition", "cif", "exclusions", "description", "collective", "modulateurs"],
        "acts": [
            [
                a["code"],
                une_ligne(a["Libellé"]),
                deplie(a["Définition"]),
                une_ligne(a["Fonction CIF"]),
                re.findall(r"\d{2}[ESMP]\d{2}", a["Exclusions"]),
                deplie(a["Description"]),
                1 if collective[a["code"]] else 0,
                [m for col in modulateurs[a["code"]] for m in NIV.get(col, [col])],
            ]
            for a in actes
        ],
        "csarr": [[c["csarr"], c["label"], c["csar"]] for c in corresp],
    },
    _sortie,
    ensure_ascii=False,
    separators=(",", ":"),
)
