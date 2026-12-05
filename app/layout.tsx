import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { HorsToxine } from "@/components/preconia/HorsToxine";
import { PiedDePage } from "@/components/preconia/PiedDePage";
import "./globals.css";

/* Mesure d'audience Umami, hébergée sur le VPS OVH (tableau de bord : stats.preconia.fr) : sans
   cookie ni adresse IP conservée, dans les conditions d'exemption de consentement de la CNIL
   (statistiques anonymes pour le seul compte de l'éditeur, données purgées à 25 mois : voir
   deploy/umami-purge.*). Décrite dans /donnees-personnelles, qui offre aussi l'opposition
   (clé « umami.disabled » du stockage local, lue par le script). Le script et la collecte passent
   par preconia.fr/_m/ (relayés par Caddy, deploy/Caddyfile). Identifiant public du site dans Umami ;
   vide = mesure désactivée. */
const UMAMI_SITE = "6df6dc91-bee8-468e-94e9-e22be0699b9b";

const sans = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const TITLE =
  "PRECONIA — Aide à la prescription des fauteuils roulants (VPH) · Nomenclature LPPR 2025";
const DESCRIPTION =
  "Aide gratuite à la prescription et à la préconisation des fauteuils roulants et VPH (nomenclature VPH 2025) : catégorie LPPR, classe, prescripteur, codes LPP et tarifs, adjonctions, positionnement PAP, forfaits MAD et livraison, location LLD/LCD, cumul. Aide à la décision non opposable (MPR).";

export const metadata: Metadata = {
  metadataBase: new URL("https://preconia.fr"),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "prescription fauteuil roulant",
    "aide prescription fauteuil",
    "prescription VPH",
    "aide prescription VPH",
    "préconisation VPH",
    "nomenclature VPH",
    "nomenclature VPH 2025",
    "nomenclature fauteuil roulant",
    "réforme fauteuil roulant 2025",
    "LPPR fauteuil roulant",
    "codes LPP VPH",
    "fiche de préconisation VPH",
    "cumul VPH",
    "forfait MAD fauteuil roulant",
  ],
  // Vérification Google Search Console (méthode « Balise HTML »).
  verification: { google: "lU1B5PnT8isi3CwpZQdZkaYILExzsT02RaYBTaertlo" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://preconia.fr",
    siteName: "PRECONIA",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: "PRECONIA",
    statusBarStyle: "default",
  },
  // compat iOS plus anciens (mode standalone) en plus du standard mobile-web-app-capable
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#0C6B66",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        {/* Pied de page commun, identique sur tout le site (hors module Toxine). */}
        <HorsToxine>
          <PiedDePage />
        </HorsToxine>
        {/* Seulement sur preconia.fr (pas en local) ; respecte « Do Not Track » ; minimisation :
            ni les paramètres d'adresse (?…) ni les ancres (#…) ne sont enregistrés. */}
        {UMAMI_SITE ? (
          <Script
            src="/_m/script.js"
            data-website-id={UMAMI_SITE}
            data-domains="preconia.fr"
            data-do-not-track="true"
            data-exclude-search="true"
            data-exclude-hash="true"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
