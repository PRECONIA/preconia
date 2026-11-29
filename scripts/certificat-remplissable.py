#!/usr/bin/env python3
"""Rend « remplissable » le certificat de validation d'essai VPH sans modifier le document :
on ajoute seulement des champs de formulaire PDF (AcroForm) par-dessus la mise en page d'origine.

    python3 scripts/certificat-remplissable.py scripts/sources/Certificat-essai-conditions-reelles-VPH.source.pdf \
        public/docs/Certificat-essai-conditions-reelles-VPH.pdf [apercu.png]

Comme pour les fiches (scripts/fiches-remplissables.py), l'identité de l'assuré et du
bénéficiaire, les dates de naissance, l'adresse, les signatures et le cachet du distributeur ne
sont PAS remplissables : ils se complètent à la main après impression. Seuls le sont :
  - la catégorie et le modèle du fauteuil essayé, la date de livraison, la durée de l'essai ;
  - le motif d'une durée d'essai réduite (zone sur deux lignes) ;
  - les cases OUI / NON (réglage adapté, conditions réelles, essai concluant).

Dépendance : PyMuPDF (pip install pymupdf).
"""
import contextlib
import sys

import fitz

contextlib.redirect_stdout(sys.stderr).__enter__()  # conseils PyMuPDF hors de la sortie

SRC, OUT = sys.argv[1], sys.argv[2]
APERCU = sys.argv[3] if len(sys.argv) > 3 else None
doc = fitz.open(SRC)
page = doc[0]

# libellés (début de ligne) dont les soulignés deviennent une ligne de saisie
CHAMPS = {
    "Catégorie (FMPR": "categorie_modele",
    "Date de livraison du fauteuil": "date_livraison",
    "Durée de l’essai": "duree_essai",
}
CASE = "⬜"

lignes = []
for b in page.get_text("rawdict")["blocks"]:
    for l in b.get("lines", []):
        chars = [c for s in l["spans"] for c in s["chars"]]
        texte = "".join(c["c"] for c in chars)
        if texte.strip():
            lignes.append((fitz.Rect(l["bbox"]), texte, chars))
lignes.sort(key=lambda x: (x[0].y0, x[0].x0))

ajouts = []


def texte(rect, nom, multiligne=False):
    w = fitz.Widget()
    w.field_type = fitz.PDF_WIDGET_TYPE_TEXT
    w.field_name = nom
    w.rect = rect
    w.text_font = "Helv"
    w.text_fontsize = 9.5
    w.border_color = None
    w.fill_color = None
    if multiligne:
        w.field_flags |= fitz.PDF_TX_FIELD_IS_MULTILINE
    page.add_widget(w)
    ajouts.append((rect, "m" if multiligne else "t"))


def case(rect, nom):
    w = fitz.Widget()
    w.field_type = fitz.PDF_WIDGET_TYPE_CHECKBOX
    w.field_name = nom
    w.rect = rect
    w.border_color = None
    w.fill_color = None
    w.field_value = False
    page.add_widget(w)
    ajouts.append((rect, "c"))


def soulignes(chars):
    u = [c for c in chars if c["c"] == "_"]
    return fitz.Rect(u[0]["bbox"][0], u[0]["bbox"][1], u[-1]["bbox"][2], u[-1]["bbox"][3]) if u else None


# 1. lignes de saisie après les libellés de l'essai
for r, t, chars in lignes:
    for debut, nom in CHAMPS.items():
        if t.startswith(debut):
            s = soulignes(chars)
            if s:
                texte(fitz.Rect(s.x0, r.y0 - 0.5, s.x1, r.y1 + 0.5), nom)

# 2. motif d'un essai réduit : les deux lignes de soulignés qui suivent « (minimum 48 h) : »
i = next(k for k, (_, t, _) in enumerate(lignes) if t.startswith("(minimum 48 h)"))
deux = [x for x in lignes[i + 1 : i + 3] if set(x[1].strip()) == {"_"}]
assert len(deux) == 2, "lignes du motif introuvables"
texte(fitz.Rect(deux[0][0].x0, deux[0][0].y0 - 1, max(d[0].x1 for d in deux), deux[1][0].y1 + 0.5), "motif_essai_reduit", multiligne=True)

# 3. cases OUI / NON (trois questions, dans l'ordre de la page)
questions = ["reglage_adapte", "conditions_reelles", "essai_concluant"]
glyphes = [(r, c) for r, t, chars in lignes for c in chars if c["c"] == CASE]
assert len(glyphes) == 6, f"{len(glyphes)} cases trouvées (6 attendues)"
for k, (_, c) in enumerate(glyphes):
    g = fitz.Rect(c["bbox"])
    cote = min(g.height * 0.75, 10)
    cx, cy = g.x0 + 6.1, (g.y0 + g.y1) / 2
    case(fitz.Rect(cx - cote / 2, cy - cote / 2, cx + cote / 2, cy + cote / 2), f"{questions[k // 2]}_{'oui' if k % 2 == 0 else 'non'}")

doc.set_metadata({**doc.metadata, "title": "Certificat de validation d'essai VPH (à remplir)"})
doc.need_appearances(True)
doc.save(OUT, garbage=3, deflate=True)
print(f"{OUT} : {sum(1 for _, k in ajouts if k == 'c')} cases, {sum(1 for _, k in ajouts if k != 'c')} champs texte", file=sys.stderr)

if APERCU:
    p = fitz.open(SRC)[0]
    for r, k in ajouts:
        p.draw_rect(r, color=(0.85, 0.1, 0.1) if k == "c" else (0.1, 0.35, 0.95) if k == "t" else (0.1, 0.65, 0.2), width=0.8)
    p.get_pixmap(dpi=110).save(APERCU)
