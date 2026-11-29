#!/usr/bin/env python3
"""Rend « remplissables » les fiches officielles VPH (évaluation des besoins, préconisation)
sans modifier le document : on ajoute seulement des champs de formulaire PDF (AcroForm) par-
dessus la mise en page d'origine, pour les compléter directement dans le navigateur (Chrome,
Edge, Firefox, Safari) ou dans un lecteur PDF, puis enregistrer ou imprimer.

    python3 scripts/fiches-remplissables.py source.pdf sortie.pdf [apercu.png]

source.pdf = le modèle Word officiel exporté tel quel en PDF par Word (Fichier > Enregistrer
sous > PDF) : la mise en page est celle du document officiel, à l'identique.

Aucun champ sur l'identité du patient (bénéficiaire, assuré) ni du prescripteur (« Je soussigné(e) »,
date, nom et signature) : ces parties se complètent à la main après impression.

Champs ajoutés (détection automatique, contrôlée visuellement avec l'aperçu) :
  - case à cocher sur chaque case du document : glyphe Wingdings « ¨ », ☐, ◻, ou petite image
    carrée (cases émoji exportées en image) ;
  - ligne de texte sur chaque pointillé « ……… », « ____ », « ------ » (hors identité) ;
  - ligne de texte à droite des libellés qui attendent une réponse (« Âge du patient : »,
    « Poids », « Code : »…), jusqu'au bord de la cellule ;
  - zone multiligne dans chaque cellule de tableau vide (« Situation de santé », « Synthèse de
    la demande », caractéristiques du fauteuil, devis…) ;
  - valeurs du tableau des mesures anthropométriques (A à N), dessiné dans l'image du schéma.

Dépendance : PyMuPDF (pip install pymupdf).
"""
import contextlib
import re
import sys

import fitz

contextlib.redirect_stdout(sys.stderr).__enter__()  # conseils PyMuPDF hors de la sortie

SRC, OUT = sys.argv[1], sys.argv[2]
APERCU = sys.argv[3] if len(sys.argv) > 3 else None
doc = fitz.open(SRC)

CASE_GLYPHES = {"¨", "☐", "◻", "□"}
POINTILLES = re.compile(r"[…\.]{4,}[…\. ]*|_{4,}|-{8,}|\|__\|[_|\[\] ]+")
# libellés suivis d'une réponse sur la même ligne (pas de pointillés dans le modèle)
SANS_CHAMP = re.compile(
    r"^(IDENTIFICATION|Identification de l|Concernant ce projet|Capacités cognitives|Types d’activités|"
    r"\d ?- |Évaluation des besoins|Catégorie|FRMC, FRMA, FRMP|Pour |Attestation|.*à savoir|"
    r"Environnement humain|Lieu de vie|Types de déplacements|VPH |Cocher|Pour quels|Mesures|"
    r"Produits d’aide|Détail des|Demande de|Description de l’option|Description du FRMS|Justification|"
    r"Dispostif|Adjonctions|Caractéristiques|Catégorie du VPH)",
)
LIBELLES_SEULS = {"Poids", "Taille", "Main dominante (avant handicap)"}
# Identité du patient (bénéficiaire, assuré) et du prescripteur (attestation, date, signature) :
# jamais remplissable dans le navigateur, à compléter à la main après impression.
IDENTITE = re.compile(r"^(Nom|Prénom|Adresse|Code postal|Mail|Tel|Tél|Je soussigné|Date|ligne à compléter)", re.I)


def nom(prefixe, texte, i):
    base = re.sub(r"[^A-Za-z0-9]+", "_", fitz.TOOLS.unescape(texte) if hasattr(fitz.TOOLS, "unescape") else texte)
    return f"{prefixe}{i:03d}_{base.strip('_')[:40]}"


compteur = {"c": 0, "t": 0}
apercus = []


def ajoute_case(page, r, libelle):
    w = fitz.Widget()
    w.field_type = fitz.PDF_WIDGET_TYPE_CHECKBOX
    compteur["c"] += 1
    w.field_name = nom("case", libelle, compteur["c"])
    w.field_label = libelle[:120]
    w.rect = r
    w.border_color = None
    w.fill_color = None
    w.field_value = False
    page.add_widget(w)
    apercus.append((page.number, r, "c"))


def ajoute_texte(page, r, libelle, multiligne=False):
    if r.width < 12 or r.height < 6:
        return
    if IDENTITE.match(libelle):
        compteur["identite"] = compteur.get("identite", 0) + 1
        return
    w = fitz.Widget()
    w.field_type = fitz.PDF_WIDGET_TYPE_TEXT
    compteur["t"] += 1
    w.field_name = nom("texte", libelle, compteur["t"])
    w.field_label = libelle[:120]
    w.rect = r
    w.text_font = "Helv"
    w.text_fontsize = 9 if multiligne else 8.5
    w.border_color = None
    w.fill_color = None
    if multiligne:
        w.field_flags |= fitz.PDF_TX_FIELD_IS_MULTILINE
    page.add_widget(w)
    apercus.append((page.number, r, "m" if multiligne else "t"))


def cellules(page):
    out = []
    for t in page.find_tables().tables:
        for c in t.cells:
            if c:
                out.append(fitz.Rect(c))
    return out


def bord_droit(cells, r, page):
    """Bord droit de la cellule qui contient r (sinon la marge droite de la page)."""
    cand = [c for c in cells if c.x0 - 1 <= r.x0 and c.x1 >= r.x1 - 1 and c.y0 - 2 <= r.y0 and c.y1 + 2 >= r.y1]
    if cand:
        c = min(cand, key=lambda c: c.width * c.height)
        return c.x1 - 3
    return page.rect.width - 50


for page in doc:
    cells = cellules(page)
    lignes = []
    for b in page.get_text("rawdict")["blocks"]:
        for l in b.get("lines", []):
            spans = [s for s in l["spans"] if "".join(c["c"] for c in s["chars"]).strip()]
            if spans:
                lignes.append(spans)

    # 1. cases à cocher (glyphes)
    vus = []
    for spans in lignes:
        texte_ligne = " ".join("".join(c["c"] for c in s["chars"]) for s in spans).strip()
        for s in spans:
            for i, ch in enumerate(s["chars"]):
                if ch["c"] in CASE_GLYPHES or ("Wingdings-Regular" in s["font"] and ch["c"] == "¨"):
                    g = fitz.Rect(ch["bbox"])
                    if any(abs(g.x0 - v.x0) < 6 and abs(g.y0 - v.y0) < 3 for v in vus):
                        continue  # case doublée (☐☐) : une seule case
                    vus.append(g)
                    cote = min(g.height * 0.72, 8.5)
                    cx, cy = (g.x0 + g.x1) / 2, g.y0 + g.height * 0.56
                    r = fitz.Rect(cx - cote / 2, cy - cote / 2, cx + cote / 2, cy + cote / 2)
                    # libellé : texte qui suit la case sur la ligne
                    suite = "".join(c["c"] for c in s["chars"][i + 1:]) + " ".join(
                        "".join(c["c"] for c in x["chars"]) for x in spans[spans.index(s) + 1:]
                    )
                    suite = re.split(r"[¨☐◻□]", suite)[0]  # libellé : jusqu'à la case suivante
                    ajoute_case(page, r, suite.strip() or texte_ligne)
    # cases exportées en petites images carrées
    for im in page.get_image_info():
        r = fitz.Rect(im["bbox"])
        if r.width <= 13 and r.height <= 13:
            ajoute_case(page, fitz.Rect(r.x0 + 0.5, r.y0 + 0.5, r.x1 - 0.5, r.y1 - 0.5), "case")

    # 2. pointillés, soulignés, téléphone
    for spans in lignes:
        avant = ""  # texte de la ligne qui précède le span courant (libellé du champ)
        for s in spans:
            t = "".join(c["c"] for c in s["chars"])
            for m in POINTILLES.finditer(t):
                ch = s["chars"][m.start():m.end()]
                r = fitz.Rect(ch[0]["bbox"][0], s["bbox"][1], ch[-1]["bbox"][2], s["bbox"][3])
                prec = re.split(r"[…_]{2,}|-{4,}|\.{4,}", avant + t[: m.start()])[-1]
                libelle = re.sub(r"[^0-9A-Za-zÀ-ÿ’'()/ ]", "", prec).strip() or "ligne à compléter"
                ajoute_texte(page, fitz.Rect(r.x0, r.y0 - 0.5, r.x1, r.y1 + 0.5), libelle)
            avant += t

    # 3. libellés qui attendent une réponse sur la ligne
    for spans in lignes:
        texte = "".join("".join(c["c"] for c in s["chars"]) for s in spans)
        # puces et cases en tête de ligne ignorées pour reconnaître le libellé
        brut = re.sub(r"^[^0-9A-Za-zÀ-ÿ’']+", "", texte.strip()).strip()
        if len(brut) < 3 or POINTILLES.search(texte) or SANS_CHAMP.match(brut) or texte.strip()[:1] in CASE_GLYPHES:
            continue
        if "Bold" in spans[0]["font"] and not brut.startswith("Code"):
            continue
        attend = brut.endswith(":") or brut in LIBELLES_SEULS or brut.startswith("Si oui, précisez")
        if not attend:
            continue
        fin = max(s["bbox"][2] for s in spans)
        # espace final rendu dans la boîte : on recule jusqu'au dernier caractère visible
        derniers = [c for s in spans for c in s["chars"] if c["c"].strip()]
        fin = derniers[-1]["bbox"][2] if derniers else fin
        y0, y1 = min(s["bbox"][1] for s in spans), max(s["bbox"][3] for s in spans)
        r = fitz.Rect(fin + 4, y0 - 0.5, bord_droit(cells, fitz.Rect(spans[0]["bbox"][0], y0, fin, y1), page), y1 + 0.5)
        ajoute_texte(page, r, brut.rstrip(" :"))

    # 4. cellules de tableau vides : zones de saisie
    for c in cells:
        if c.width < 80 or c.height < 11:
            continue  # colonnes étroites du tableau des catégories : pas une zone d'écriture
        if page.get_textbox(c).strip():
            continue
        if any(i for i in page.get_image_info() if fitz.Rect(i["bbox"]).intersects(c)):
            continue
        r = fitz.Rect(c.x0 + 2.5, c.y0 + 2, c.x1 - 2.5, c.y1 - 2)
        # libellé : cellule de gauche sur la même ligne, sinon cellule d'en-tête au-dessus
        gauche = [x for x in cells if abs(x.x1 - c.x0) < 3 and x.y0 < c.y1 - 2 and x.y1 > c.y0 + 2 and page.get_textbox(x).strip()]
        dessus = [x for x in cells if abs(x.y1 - c.y0) < 3 and x.x0 < c.x1 - 2 and x.x1 > c.x0 + 2 and page.get_textbox(x).strip()]
        src = gauche or dessus
        libelle = re.sub(r"\s+", " ", page.get_textbox(src[0]).strip()) if src else "zone de texte"
        ajoute_texte(page, r, libelle, multiligne=r.height > 18)

    # 5. tableau des mesures (dessiné dans l'image du schéma)
    for im in page.get_image_info():
        R = fitz.Rect(im["bbox"])
        if R.width > 300 and R.height > 300:
            # colonnes « valeur » du tableau A…L (fractions mesurées sur l'image d'origine)
            # (grille relevée sur l'image : x 245,5–334 et 548–654,5 ; y 62 → 177 px, sur 672 × 687)
            ys = [62 / 687, 81 / 687, 100 / 687, 119.5 / 687, 139 / 687, 158 / 687, 177 / 687]
            for xa, xb in ((245.5 / 672, 334 / 672), (548 / 672, 654.5 / 672)):
                for k in range(6):
                    r = fitz.Rect(R.x0 + xa * R.width, R.y0 + ys[k] * R.height, R.x0 + xb * R.width, R.y0 + ys[k + 1] * R.height)
                    ajoute_texte(page, fitz.Rect(r.x0 + 1, r.y0 + 0.8, r.x1 - 1, r.y1 - 0.8), "mesure")

# titre du document (affiché par Google et dans l'onglet du navigateur)
TITRES = {
    "Fiche-evaluation-des-besoins-VPH": "Fiche d'évaluation des besoins VPH (à remplir)",
    "Fiche-de-preconisation-VPH": "Fiche de préconisation VPH (à remplir)",
}
titre = next((t for k, t in TITRES.items() if k in OUT), None)
if titre:
    doc.set_metadata({**doc.metadata, "title": titre})
doc.need_appearances(True)
doc.save(OUT, garbage=3, deflate=True)
print(
    f"{OUT} : {compteur['c']} cases, {compteur['t']} champs texte, "
    f"{compteur.get('identite', 0)} champs d'identité laissés à remplir à la main",
    file=sys.stderr,
)

if APERCU:
    from PIL import Image

    pages = []
    for p in fitz.open(SRC):
        for (n, r, k) in apercus:
            if n == p.number:
                col = (0.85, 0.1, 0.1) if k == "c" else (0.1, 0.35, 0.95) if k == "t" else (0.1, 0.65, 0.2)
                p.draw_rect(r, color=col, width=0.8)
        pix = p.get_pixmap(dpi=80)
        pages.append(Image.frombytes("RGB", (pix.width, pix.height), pix.samples))
    w, h = pages[0].size
    cols = 4
    planche = Image.new("RGB", (w * cols, h * ((len(pages) + cols - 1) // cols)), "white")
    for i, im in enumerate(pages):
        planche.paste(im, ((i % cols) * w, (i // cols) * h))
    planche.save(APERCU)
