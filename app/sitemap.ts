import type { MetadataRoute } from "next";
import { getCcam, getCim10, MAJ_BASES, slugCcam, slugCim } from "@/lib/codesData";
import { getCsar } from "@/lib/csarData";
import { meta } from "@/lib/data";
import { getNgap } from "@/lib/ngapArticles";
import { aSaPage, hrefFamille, hrefTitre } from "@/lib/lppArbre";
import { getLpp } from "@/lib/lppData";
import { DOCUMENTS_VPH, MAJ_GUIDES_VPH } from "@/lib/guidesVph";
import { MAJ_SCORES, SCORES } from "@/lib/scores/catalogue";
import { MAJ_DONNEES_PERSONNELLES } from "@/lib/editeur";

/* Sitemap : pages de l'outil, guides, aide au codage (hubs, articles NGAP, fiches CCAM et CIM-10
   avec leurs pages de chapitre) et aide au codage CSAR. lastmod = date réelle de mise à jour du
   contenu ou de la base (et non la date du déploiement, que Google finit par ignorer). */
const BASE = "https://preconia.fr";
const MAJ_SITE = "2026-11-29"; // dernière évolution des pages éditoriales (barre des modules)
const MAJ_NGAP = "2026-11-28"; // NGAP en vigueur du 16/11/2026, intégrée le 28/11/2026
const MAJ_LPP = "2026-12-02"; // base LPP 913 (tables officielles), pages par titre, famille et code du Titre IV
const MAJ_CSAR = "2026-11-28"; // guide ATIH version n°1 2026, mis en ligne le 28/11/2026

type Entree = MetadataRoute.Sitemap[number];
/** Dates ISO (AAAA-MM-JJ) : la plus récente des deux. */
const plusRecente = (a: string, b: string) => (a > b ? a : b);
const e = (path: string, lastModified: string, changeFrequency: Entree["changeFrequency"], priority: number): Entree => ({
  url: `${BASE}${path}`,
  lastModified,
  changeFrequency,
  priority,
});

export default function sitemap(): MetadataRoute.Sitemap {
  const ccam = getCcam();
  const cim = getCim10();
  const lpp = getLpp();
  return [
    /* Prescription VPH */
    e("/preconia", plusRecente(meta.lastUpdated, MAJ_GUIDES_VPH), "weekly", 1),
    e("/nomenclature-vph-2025", plusRecente(meta.lastUpdated, MAJ_GUIDES_VPH), "monthly", 0.9),
    e("/prescription-fauteuil-roulant", plusRecente(meta.lastUpdated, MAJ_GUIDES_VPH), "monthly", 0.9),
    ...DOCUMENTS_VPH.map((d) => e(`/${d.slug}`, MAJ_GUIDES_VPH, "monthly", 0.8)),

    /* Aide au codage : hubs */
    e("/aide-codage", MAJ_SITE, "weekly", 0.9),
    e("/aide-codage/cim-10", MAJ_BASES.cim10, "monthly", 0.8),
    e("/aide-codage/ccam", MAJ_BASES.ccam, "monthly", 0.8),
    e("/aide-codage/ngap", MAJ_NGAP, "monthly", 0.8),
    e("/aide-codage/lpp", MAJ_LPP, "monthly", 0.8),

    /* CCAM : chapitres et fiches d'actes */
    ...ccam.chapitres.map((_, i) => e(`/aide-codage/ccam/chapitre/${i + 1}`, MAJ_BASES.ccam, "monthly", 0.6)),
    ...ccam.actes.map((a) => e(`/aide-codage/ccam/${slugCcam(a.code)}`, MAJ_BASES.ccam, "monthly", 0.5)),

    /* CIM-10 : chapitres et fiches de codes */
    ...cim.chapitres.map((_, i) => e(`/aide-codage/cim-10/chapitre/${i + 1}`, MAJ_BASES.cim10, "yearly", 0.6)),
    ...cim.codes.map((c) => e(`/aide-codage/cim-10/${slugCim(c.code)}`, MAJ_BASES.cim10, "yearly", c.niveau === 3 ? 0.5 : 0.4)),

    /* LPP : titres, familles et fiches des codes de référence du Titre IV */
    ...[1, 2, 3, 4, 5].map((t) => e(hrefTitre(t), MAJ_LPP, "monthly", 0.7)),
    ...[...lpp.parSlug.values()].map((f) => e(hrefFamille(f), MAJ_LPP, "monthly", f.depth === 2 ? 0.6 : 0.5)),
    ...lpp.codes.filter(aSaPage).map((c) => e(`/aide-codage/lpp/${c.code}`, MAJ_LPP, "monthly", 0.6)),

    /* NGAP : un article par page */
    ...getNgap().articles.map((a) => e(`/aide-codage/ngap/${a.slug}`, MAJ_NGAP, "yearly", 0.5)),

    /* Aide au codage CSAR */
    e("/aide-codage-csar", MAJ_CSAR, "weekly", 0.9),
    e("/aide-codage-csar/correspondance-csarr-csar", MAJ_CSAR, "monthly", 0.8),
    ...getCsar().acts.map((a) => e(`/aide-codage-csar/${a.slug}`, MAJ_CSAR, "yearly", 0.6)),

    /* PRECONIA Scores */
    e("/scores", MAJ_SCORES, "weekly", 0.9),
    ...SCORES.map((s) => e(`/scores/${s.slug}`, MAJ_SCORES, "monthly", 0.6)),

    /* pages institutionnelles */
    e("/conformite", MAJ_LPP, "monthly", 0.6),
    e("/contact", MAJ_SITE, "yearly", 0.3),
    e("/donnees-personnelles", MAJ_DONNEES_PERSONNELLES, "yearly", 0.3),
    e("/mentions-legales", MAJ_DONNEES_PERSONNELLES, "yearly", 0.2),
  ];
}
