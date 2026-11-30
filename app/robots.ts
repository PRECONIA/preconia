import type { MetadataRoute } from "next";

/* Autorise l'indexation du site (sauf le module Scores, en construction) et pointe vers le sitemap.
   Domaine canonique : preconia.fr (l'ancien preconia.vercel.app y redirige). */
const BASE = "https://preconia.fr";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/scores", "/scores-acces"] },
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}
