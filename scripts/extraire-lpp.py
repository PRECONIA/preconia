#!/usr/bin/env python3
"""Extrait la base LPP du site (public/lpp.json) et le détail du Titre IV (data/lpp-titre4.json)
des fichiers officiels de l'Assurance maladie.

    python3 -I scripts/extraire-lpp.py DOSSIER_OU_ZIP 913 01/12/2026 [02/12/2026]

(version, date de mise en ligne de la base, puis date à laquelle on retient les codes en
vigueur — par défaut la date de mise en ligne).

Source : http://www.codage.ext.cnamts.fr (LPP > Téléchargement), archive « LPP913 » : tables
dBase documentées par le « lisezmoi » de la CNAM —
  - lpp_fiche_totNNN.dbf : une fiche par code (désignation, arborescence ARBO1…ARBO10, PLACE,
    date de fin, âge maximal, OLD_CODE = code générique d'un code par fabricant) ;
  - lpp_histo_totNNN.dbf : historique tarifaire (date d'effet, fin, tarif, prix unitaire
    réglementé, entente préalable, prix sur devis, dates de l'arrêté et du JO) ;
  - lpp_incomp_totNNN.dbf / lpp_comp_totNNN.dbf : incompatibilités réglementaires et
    compatibilités médicales entre codes.
Un code est retenu s'il est en vigueur à la date donnée : fiche sans date de fin (ou fin
postérieure) ET une ligne tarifaire ouverte à cette date. Les intitulés de l'arborescence
viennent de scripts/sources/lpp-arborescence.json (relevé du site de codage).

Remplace l'ancienne lecture du fichier LPPTOT à largeur fixe, qui écartait les codes dont la
nature de prestation contient un chiffre (optique V01…, télésurveillance TL1…) et conservait des
codes radiés depuis 2005 (date de fin portée par la fiche, non par la ligne tarifaire).
"""
import io
import json
import os
import struct
import sys
import zipfile

TITRES = [
    "Titre I — Dispositifs médicaux pour traitements et matériels d'aide à la vie, aliments diététiques et articles pour pansements",
    "Titre II — Orthèses et Prothèses externes",
    "Titre III — Dispositifs médicaux implantables, implants issus de dérivés d'origine humaine ou en comportant et greffons tissulaires d'origine humaine",
    "Titre IV — Véhicules pour handicapés physiques",
    "Titre V — Dispositifs médicaux invasifs non éligibles au titre III",
]
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def lire_dbf(brut):
    """Lecteur dBase III minimal : liste de dictionnaires (champs texte, espaces retirés)."""
    n = struct.unpack("<I", brut[4:8])[0]
    entete = struct.unpack("<H", brut[8:10])[0]
    taille = struct.unpack("<H", brut[10:12])[0]
    champs, o = [], 32
    while brut[o] != 0x0D:
        champs.append((brut[o : o + 11].split(b"\0")[0].decode(), brut[o + 16]))
        o += 32
    lignes = []
    for i in range(n):
        r = brut[entete + i * taille : entete + (i + 1) * taille]
        if r[:1] == b"*":
            continue  # enregistrement supprimé
        p, d = 1, {}
        for nom, lg in champs:
            d[nom] = r[p : p + lg].decode("cp1252").strip()
            p += lg
        lignes.append(d)
    return lignes


def tables(chemin):
    """{fiche, histo, incomp, comp} depuis un dossier ou une archive ZIP de la CNAM."""
    if os.path.isdir(chemin):
        fichiers = {f.lower(): open(os.path.join(chemin, f), "rb").read() for f in os.listdir(chemin)}
    else:
        with zipfile.ZipFile(chemin) as z:
            fichiers = {os.path.basename(n).lower(): z.read(n) for n in z.namelist()}
    out = {}
    for cle in ("fiche", "histo", "incomp", "comp"):
        nom = next((n for n in fichiers if n.startswith(f"lpp_{cle}_tot") and n.endswith(".dbf")), None)
        if not nom:
            sys.exit(f"table lpp_{cle}_tot*.dbf introuvable dans {chemin}")
        out[cle] = lire_dbf(fichiers[nom])
    return out


def montant(s):
    try:
        return round(float(s), 2)
    except ValueError:
        return 0.0


def iso(d):
    return f"{d[:4]}-{d[4:6]}-{d[6:]}" if d else ""


def main():
    chemin, version, date = sys.argv[1], sys.argv[2], sys.argv[3]
    au = sys.argv[4] if len(sys.argv) > 4 else date
    j, m, a = date.split("/")
    rj, rm, ra = au.split("/")
    ref = f"{ra}{rm}{rj}"
    t = tables(chemin)
    fiches = {f["CODE_TIPS"]: f for f in t["fiche"]}
    histo = {}
    for h in t["histo"]:
        histo.setdefault(h["CODE_TIPS"], []).append(h)

    def ligne_en_vigueur(code):
        f = fiches[code]
        if f["DATE_FIN"] and f["DATE_FIN"] < ref:
            return None
        for h in histo.get(code, []):
            if h["DEBUTVALID"] <= ref and (not h["FINHISTO"] or h["FINHISTO"] >= ref):
                return h
        return None

    vig = {c: h for c in fiches if (h := ligne_en_vigueur(c))}

    def chemin_arbo(f):
        p = [int(f[f"ARBO{i}"] or 0) for i in range(1, 11)]
        while p and p[-1] == 0:
            p.pop()
        return tuple(p)

    arbo = json.load(open(os.path.join(RACINE, "scripts", "sources", "lpp-arborescence.json"), encoding="utf-8"))["noeuds"]
    # famille d'un code = nœud connu le plus profond (4 niveaux au plus) de son chemin
    def famille(p):
        for k in range(min(4, len(p)), 0, -1):
            cle = ".".join(map(str, p[:k]))
            if cle in arbo:
                return cle
        return str(p[0]) if p else ""

    ordre = sorted(vig, key=lambda c: (chemin_arbo(fiches[c]), float(fiches[c]["PLACE"] or 0), c))
    familles = sorted({famille(chemin_arbo(fiches[c])) for c in ordre} | {str(i) for i in range(1, 6)},
                      key=lambda k: tuple(map(int, k.split("."))))
    # ajoute les ancêtres (un nœud peut n'avoir que des descendants en vigueur)
    tous = set(familles)
    for k in list(familles):
        parts = k.split(".")
        for i in range(1, len(parts)):
            tous.add(".".join(parts[:i]))
    familles = sorted(tous, key=lambda k: tuple(map(int, k.split("."))))
    idx = {k: i for i, k in enumerate(familles)}

    acts = []
    for c in ordre:
        f, h = fiches[c], vig[c]
        devis = h["PUDEVIS"] == "1"
        tarif = None if devis else montant(h["TARIF"])
        drapeaux = (1 if h["ENTENTE"] == "O" else 0) | (2 if devis else 0)
        gen = f["OLD_CODE"] if f["OLD_CODE"] in vig else ""
        acts.append([c, f["NOM_COURT"], idx[famille(chemin_arbo(f))], tarif, drapeaux, gen])

    lpp = {
        "version": f"LPP — base LPP{version} du {date}",
        "date": f"{a}-{m}-{j}",
        "enVigueurAu": f"{ra}-{rm}-{rj}",
        "titres": TITRES,
        "familles": [[k, arbo.get(k, "")] for k in familles],
        "cols": ["code", "label", "famille", "tarif", "drapeaux", "generique"],
        "acts": acts,
    }
    with open(os.path.join(RACINE, "public", "lpp.json"), "w", encoding="utf-8") as o:
        json.dump(lpp, o, ensure_ascii=False, separators=(",", ":"))

    # ------------------------------------------------ détail du Titre IV (pages par code)
    incomp, comp = {}, {}
    for table, dest in ((t["incomp"], incomp), (t["comp"], comp)):
        for r in table:
            a1, a2 = r["CODE1"], r["CODE2"]
            if a1 in vig and a2 in vig:
                dest.setdefault(a1, set()).add(a2)
                dest.setdefault(a2, set()).add(a1)
    detail = {}
    for c in ordre:
        f, h = fiches[c], vig[c]
        if chemin_arbo(f)[:1] != (4,):
            continue
        lignes = sorted(histo.get(c, []), key=lambda x: x["DEBUTVALID"])
        hist = [[iso(x["DEBUTVALID"]), iso(x["FINHISTO"]), None if x["PUDEVIS"] == "1" else montant(x["TARIF"])] for x in lignes]
        futur = [x for x in lignes if x["DEBUTVALID"] > ref]
        plv = montant(h["PUREGLEMEN"])
        detail[c] = {
            "chemin": ".".join(map(str, chemin_arbo(f))),
            "debut": iso(h["DEBUTVALID"]),
            "arrete": iso(h["ARRETE"]),
            "jo": iso(h["JO"]),
            "plv": plv if plv and plv != montant(h["TARIF"]) else None,
            "ageMax": int(f["AGE_MAX"] or 0),
            "qteMax": int(h["QTE_MAX"] or 0),
            "finPrevue": iso(f["DATE_FIN"]),
            "suivant": {"debut": iso(futur[0]["DEBUTVALID"]), "tarif": montant(futur[0]["TARIF"])} if futur else None,
            "historique": hist,
            "incompatibles": sorted(incomp.get(c, [])),
            "compatibles": sorted(comp.get(c, [])),
        }
    with open(os.path.join(RACINE, "data", "lpp-titre4.json"), "w", encoding="utf-8") as o:
        json.dump({"version": lpp["version"], "codes": detail}, o, ensure_ascii=False, separators=(",", ":"))

    par_titre = [sum(1 for x in acts if familles[x[2]].split(".")[0] == str(i)) for i in range(1, 6)]
    print(f"{len(acts)} codes en vigueur au {au} — par titre : {par_titre} ; "
          f"{sum(1 for x in acts if x[5])} codes fabricant ; {len(familles)} familles ; Titre IV détaillé : {len(detail)}",
          file=sys.stderr)


if __name__ == "__main__":
    main()
