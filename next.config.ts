import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Hébergement sur VPS OVH (deploy/) : `next start` derrière Caddy. La compression est faite
     par Caddy (zstd/gzip), plus efficace que le gzip de Node ; pas d'en-tête « X-Powered-By ». */
  compress: false,
  poweredByHeader: false,

  /* Redirection permanente (308) de l'ancien domaine Vercel vers le domaine
     canonique preconia.fr — préserve le SEO et évite le contenu dupliqué. */
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "preconia.vercel.app" }],
        destination: "https://preconia.fr/:path*",
        permanent: true,
      },
      {
        // NGAP du 16/11/2026 : coquille « Grade » corrigée en « Garde » dans l'intitulé (le slug suit)
        source: "/aide-codage/ngap/article-13-grade-a-domicile-abroge-par-la-decision-uncam",
        destination: "/aide-codage/ngap/article-13-garde-a-domicile-abroge-par-la-decision-uncam",
        permanent: true,
      },
      // Relecture des intitulés NGAP (29/11/2026) : numéros mal découpés (« Article 1 » + « er - … »
      // → « Article 1er », « Article 1 » + « 1 - … » → « Article 11 ») et coquille « médeci n ».
      ...(
        [
          ["article-14-9-4-acte-de-teleexpertise-d-un-medeci", "article-14-9-4-acte-de-teleexpertise-d-un-medecin"],
          ["article-1-er-prelevements-et-injections", "article-1er-prelevements-et-injections"],
          ["article-1-1-soins-infirmiers-a-domicile-pour-un-patient", "article-11-soins-infirmiers-a-domicile-pour-un-patient-quel"],
          ["article-1-er-soins-d-entretien-des-catheters", "article-1er-soins-d-entretien-des-catheters"],
          ["article-1-er-conditions-generales-de-prise-en-charge", "article-1er-conditions-generales-de-prise-en-charge"],
          ["article-1-er-radiographie-en-coupe", "article-1er-radiographie-en-coupe"],
        ] as const
      ).map(([ancien, nouveau]) => ({
        source: `/aide-codage/ngap/${ancien}`,
        destination: `/aide-codage/ngap/${nouveau}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
