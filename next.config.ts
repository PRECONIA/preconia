import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
    ];
  },
};

export default nextConfig;
