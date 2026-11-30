/* Couleurs des thèmes de PRECONIA Scores (grille des thèmes, pastilles des résultats).
   Familles de teintes : général (chauds), appareil locomoteur (verts / jaunes), neurologie (bleus
   / violets). Texte blanc sur les dégradés (contraste ≥ 4,5:1 sur la teinte foncée). */

import type { DomaineId } from "@/lib/scores/types";

export type CouleurTheme = { de: string; a: string; clair: string; texte: string };

export const COULEURS_THEMES: Record<DomaineId, CouleurTheme> = {
  douleur: { de: "#e11d48", a: "#9f1239", clair: "#ffe4e6", texte: "#9f1239" },
  effort: { de: "#0284c7", a: "#075985", clair: "#e0f2fe", texte: "#075985" },
  humeur: { de: "#c026d3", a: "#86198f", clair: "#fae8ff", texte: "#86198f" },
  autonomie: { de: "#0d9488", a: "#115e59", clair: "#ccfbf1", texte: "#115e59" },
  escarre: { de: "#ea580c", a: "#9a3412", clair: "#ffedd5", texte: "#9a3412" },
  genou: { de: "#059669", a: "#065f46", clair: "#d1fae5", texte: "#065f46" },
  hanche: { de: "#65a30d", a: "#3f6212", clair: "#ecfccb", texte: "#3f6212" },
  pied: { de: "#0891b2", a: "#155e75", clair: "#cffafe", texte: "#155e75" },
  "epaule-coude": { de: "#16a34a", a: "#166534", clair: "#dcfce7", texte: "#166534" },
  main: { de: "#ca8a04", a: "#854d0e", clair: "#fef9c3", texte: "#854d0e" },
  rachis: { de: "#57534e", a: "#292524", clair: "#f5f5f4", texte: "#44403c" },
  neuro: { de: "#2563eb", a: "#1e40af", clair: "#dbeafe", texte: "#1e40af" },
  cognition: { de: "#7c3aed", a: "#5b21b6", clair: "#ede9fe", texte: "#5b21b6" },
  medullaire: { de: "#4f46e5", a: "#3730a3", clair: "#e0e7ff", texte: "#3730a3" },
  neurodegeneratif: { de: "#9333ea", a: "#6b21a8", clair: "#f3e8ff", texte: "#6b21a8" },
  equilibre: { de: "#d97706", a: "#92400e", clair: "#fef3c7", texte: "#92400e" },
  fragilite: { de: "#db2777", a: "#9d174d", clair: "#fce7f3", texte: "#9d174d" },
};
