import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CarteScores, SCORES_URL, ScoresFooter, ScoresHeader, scoresJsonLd } from "@/components/scores/ScoresChrome";
import { ScoresCatalogue } from "@/components/scores/ScoresCatalogue";
import { AUTEUR_JSONLD } from "@/components/preconia/SignatureEncart";
import { DOMAINES, getCatalogue, MAJ_SCORES, SCORES } from "@/lib/scores/catalogue";

const TITLE = "Scores et échelles en rééducation : calcul en ligne (Barthel, NIHSS, KOOS, Berg…)";
const DESCRIPTION = `${SCORES.length} échelles, scores et tests cliniques de MPR à remplir en ligne : calcul automatique, interprétation sourcée (publication d'origine), copie pour le dossier patient et export PDF. Gratuit, sans inscription, sans enregistrement de données.`;

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | PRECONIA Scores` },
  description: DESCRIPTION,
  alternates: { canonical: "/scores" },
  keywords: ["score Barthel", "NIHSS calcul", "échelle de Berg", "KOOS calcul", "échelles MPR", "scores rééducation", "calculateur score médical"],
  openGraph: { title: "PRECONIA Scores — échelles, scores et tests cliniques", description: DESCRIPTION, url: SCORES_URL, siteName: "PRECONIA", type: "website", locale: "fr_FR" },
  twitter: { card: "summary_large_image", title: "PRECONIA Scores", description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#5c2a06" };

export default function ScoresHub() {
  const catalogue = getCatalogue();
  const dispo = catalogue.filter((e) => e.statut !== "preparation").length;
  const complets = catalogue.filter((e) => e.statut === "complet").length;
  const ld = scoresJsonLd({
    url: SCORES_URL,
    name: TITLE,
    description: DESCRIPTION,
    dateModified: MAJ_SCORES,
    crumbs: [
      { name: "Accueil", url: "https://preconia.fr/preconia" },
      { name: "Scores et échelles", url: SCORES_URL },
    ],
    extra: [
      {
        "@type": "WebApplication",
        name: "PRECONIA Scores",
        url: SCORES_URL,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
        inLanguage: "fr",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        author: AUTEUR_JSONLD,
        description: DESCRIPTION,
      },
      {
        "@type": "ItemList",
        name: "Échelles et scores disponibles",
        itemListElement: SCORES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.nom, url: `${SCORES_URL}/${s.slug}` })),
      },
    ],
  });

  return (
    <div className="sc-page">
      <ScoresHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <main className="relative z-10 mx-auto max-w-[1180px] px-5 pb-24 pt-12 sm:pt-16">
        <div className="text-center">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#b45309]">▸ PRECONIA · Scores</div>
          <h1 className="mx-auto mt-4 max-w-[24ch] text-[32px] font-bold leading-[1.08] tracking-tight text-[#3b1a05] sm:text-[44px]">
            Échelles, scores et tests cliniques, calculés en ligne
          </h1>
          <p className="mx-auto mt-4 max-w-[66ch] text-[15px] leading-relaxed text-ink-soft">
            <b className="font-semibold text-[#3b1a05]">{dispo} instruments</b>{" "}de médecine physique et de réadaptation à
            remplir directement : le résultat et son interprétation s&apos;affichent au fil des réponses, avec la publication
            d&apos;origine de chaque instrument. Copiez le compte rendu dans votre logiciel métier ou exportez-le en PDF.
          </p>
          <div className="mx-auto mt-6 flex max-w-[640px] flex-wrap justify-center gap-2 text-[12.5px]">
            {[`${dispo} instruments disponibles`, `${complets} avec items détaillés`, `${DOMAINES.length} domaines`, "Aucune donnée enregistrée"].map((t) => (
              <span key={t} className="rounded-full bg-white/80 px-3 py-1.5 font-semibold text-[#78350f] ring-1 ring-[#b45309]/25">
                {t}
              </span>
            ))}
          </div>
        </div>

        <section id="catalogue" className="mt-10 scroll-mt-28">
          <h2 className="sr-only">Catalogue</h2>
          <ScoresCatalogue entrees={catalogue} domaines={DOMAINES} />
        </section>

        <CarteScores id="domaines" titre="Les domaines couverts">
          <ul className="grid gap-x-6 gap-y-2 text-[13.5px] sm:grid-cols-2">
            {DOMAINES.map((d) => (
              <li key={d.id}>
                <a href={`#domaine-${d.id}`} className="font-semibold text-[#78350f] underline-offset-2 hover:underline">
                  {d.nom}
                </a>
                <span className="text-ink-soft"> — {d.court}</span>
              </li>
            ))}
          </ul>
        </CarteScores>

        <CarteScores id="methode" titre="Sources et méthode">
          <div className="grid gap-4 text-[14px] leading-relaxed text-ink-soft sm:grid-cols-2">
            <p>
              Chaque instrument est construit à partir de sa{" "}<b className="text-[#3b1a05]">publication d&apos;origine</b>{" "}(auteur
              principal) et, lorsqu&apos;elle existe, de sa validation française ; les seuils d&apos;interprétation sont ceux de
              la référence citée sur la page. Les références sont vérifiées sur PubMed.
            </p>
            <p>
              <b className="text-[#3b1a05]">Items détaillés</b> : instruments libres ou du domaine public, remplis question par
              question.{" "}<b className="text-[#3b1a05]">Saisie des cotations</b> : instruments protégés (SF-36, EQ-5D, MoCA, MMSE,
              HADS, MIF…) dont PRECONIA ne reproduit pas le texte — utilisez la version officielle, puis reportez les cotations
              pour le calcul.
            </p>
            <p>
              Le bouton{" "}<b className="text-[#3b1a05]">Copier pour le dossier</b>{" "}produit un texte court : le nom du test, les
              réponses et le résultat, prêt à coller dans le logiciel métier. L&apos;export PDF reprend la mise en page des fiches
              PRECONIA.
            </p>
            <p>
              Aucune donnée n&apos;est enregistrée ni transmise : les réponses restent dans la page et disparaissent à sa
              fermeture. Une erreur, un instrument à ajouter ?{" "}
              <Link href="/contact" className="font-semibold text-[#78350f] underline underline-offset-2">
                Écrivez-nous
              </Link>
              .
            </p>
          </div>
        </CarteScores>

        <ScoresFooter />
      </main>
    </div>
  );
}
