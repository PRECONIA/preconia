import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CarteScores, SCORES_URL, ScoresFooter, ScoresHeader, scoresJsonLd, Sigle } from "@/components/scores/ScoresChrome";
import { ScoresSearch } from "@/components/scores/ScoresSearch";
import { AUTEUR_JSONLD } from "@/components/preconia/SignatureEncart";
import { DOMAINES, getCatalogue, MAJ_SCORES, SCORES } from "@/lib/scores/catalogue";

const TITLE = "Scores et échelles en rééducation : calcul en ligne (Barthel, NIHSS, KOOS, Berg…)";
const DESCRIPTION = `${SCORES.length} échelles, scores et tests cliniques de MPR à remplir en ligne : calcul automatique, interprétation sourcée (publication d'origine), copie pour le dossier patient et export PDF. Gratuit, sans inscription, sans enregistrement de données.`;

const FAQ = [
  {
    q: "Comment calculer un score en ligne avec PRECONIA Scores ?",
    a: "Tapez le nom, le sigle ou la pathologie dans le moteur (par exemple « Barthel », « TUG » ou « AVC »), dépliez l'instrument et remplissez-le : le résultat et son interprétation s'affichent au fil des réponses. La fiche complète de chaque instrument détaille la cotation et les références.",
  },
  {
    q: "Les questionnaires protégés (SF-36, EQ-5D, MoCA, MMSE, HADS, MIF…) sont-ils disponibles ?",
    a: "Oui, en saisie des cotations : PRECONIA ne reproduit pas le texte des instruments sous licence. Vous utilisez la version officielle avec votre patient, puis vous reportez les cotations ; le calcul, l'interprétation, la copie et le PDF fonctionnent de la même manière.",
  },
  {
    q: "Comment intégrer le résultat dans le dossier patient ?",
    a: "Le bouton « Copier pour le dossier » produit un texte court, prêt à coller dans le logiciel métier : le nom du test, les réponses et le résultat. L'export PDF reprend la mise en page des fiches PRECONIA.",
  },
  {
    q: "Les réponses saisies sont-elles enregistrées ?",
    a: "Non. Aucune donnée n'est enregistrée ni transmise : les réponses restent dans la page et disparaissent à sa fermeture. Aucune identité n'est demandée.",
  },
  {
    q: "D'où viennent les cotations et les seuils d'interprétation ?",
    a: "De la publication d'origine de chaque instrument (auteur principal) et, lorsqu'elle existe, de sa validation française ou de la publication qui a établi les seuils. Chaque référence est citée sur la fiche, avec son lien PubMed ou DOI.",
  },
];

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | PRECONIA Scores` },
  description: DESCRIPTION,
  alternates: { canonical: "/scores" },
  robots: { index: false, follow: false }, // module en construction
  keywords: ["score Barthel", "NIHSS calcul", "échelle de Berg", "KOOS calcul", "échelles MPR", "scores rééducation", "calculateur score médical"],
  openGraph: { title: "PRECONIA Scores — échelles, scores et tests cliniques", description: DESCRIPTION, url: SCORES_URL, siteName: "PRECONIA", type: "website", locale: "fr_FR" },
  twitter: { card: "summary_large_image", title: "PRECONIA Scores", description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#5c2a06" };

export default function ScoresHub() {
  const catalogue = getCatalogue();
  const dispo = catalogue.filter((e) => e.statut !== "preparation").length;
  const complets = catalogue.filter((e) => e.statut === "complet").length;
  const parTheme = DOMAINES.map((d) => ({ d, items: catalogue.filter((e) => e.domaine === d.id) }));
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
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SCORES_URL}?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        name: "Échelles et scores disponibles",
        itemListElement: SCORES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.nom, url: `${SCORES_URL}/${s.slug}` })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  });

  return (
    <div className="sc-page">
      <ScoresHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <main className="relative z-10 mx-auto max-w-[1080px] px-5 pb-24 pt-12 sm:pt-16">
        <div className="text-center">
          <div className="cc-rise font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#b45309]">▸ PRECONIA · Scores</div>
          <h1
            className="cc-rise mx-auto mt-4 max-w-[22ch] text-[32px] font-bold leading-[1.08] tracking-tight text-[#3b1a05] sm:text-[44px]"
            style={{ "--cc-rise-i": 1 } as React.CSSProperties}
          >
            Échelles, scores et tests cliniques
          </h1>
          <p className="cc-rise mx-auto mt-4 max-w-[64ch] text-[15px] leading-relaxed text-ink-soft" style={{ "--cc-rise-i": 2 } as React.CSSProperties}>
            <b className="font-semibold text-[#3b1a05]">{dispo}{" "}instruments</b>{" "}de médecine physique et de réadaptation à remplir
            en ligne : le résultat et son interprétation s&apos;affichent au fil des réponses, avec la{" "}
            <b className="font-semibold text-[#3b1a05]">publication d&apos;origine</b>{" "}de chaque instrument. Copiez le compte rendu dans
            votre logiciel métier ou exportez-le en PDF.
          </p>
          <div className="cc-rise mt-6 flex flex-wrap items-center justify-center gap-3" style={{ "--cc-rise-i": 3 } as React.CSSProperties}>
            <a href="#moteur" className="sc-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[14px] font-semibold text-white">
              Rechercher un instrument <span aria-hidden>→</span>
            </a>
            <a href="#themes" className="inline-flex items-center rounded-xl bg-white/80 px-5 py-3 text-[14px] font-semibold text-[#78350f] ring-1 ring-[#b45309]/25 hover:bg-white">
              Parcourir par thème
            </a>
          </div>
        </div>

        {/* moteur */}
        <section id="moteur" aria-label="Moteur de recherche des scores" className="cc-rise sc-panel mt-8 scroll-mt-28 overflow-clip" style={{ "--cc-rise-i": 3 } as React.CSSProperties}>
          <div className="h-[3px] bg-gradient-to-r from-[#3b1a05] via-[#92400e] to-[#d97706]" />
          <div className="sc-band-hero px-5 py-4 sm:px-6">
            <h2 className="relative text-lg font-semibold text-white">Rechercher une échelle, un score ou un test</h2>
            <p className="relative mt-1 text-sm leading-relaxed text-white/90">
              {dispo}{" "}instruments · nom, sigle, pathologie ou mot-clé · chaque instrument se remplit ici même, avec calcul,
              interprétation, copie pour le dossier et export PDF.
            </p>
            <ol className="relative mt-3 grid gap-2 sm:grid-cols-3">
              {[
                ["1", "Recherchez", "nom, sigle, pathologie"],
                ["2", "Remplissez", "items ou cotations"],
                ["3", "Copiez ou exportez", "logiciel métier, PDF"],
              ].map(([n, t, d]) => (
                <li key={n} className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/15">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#fde68a] to-[#f59e0b] font-mono text-[13px] font-bold text-[#3b1a05]">
                    {n}
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[13px] font-semibold text-white">{t}</span>
                    <span className="block text-[11.5px] text-white/70">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="px-4 py-6 sm:px-6">
            <ScoresSearch entrees={catalogue} domaines={DOMAINES.map(({ id, nom }) => ({ id, nom }))} />
          </div>
        </section>

        {/* répartition thématique */}
        <CarteScores id="themes">
          <h2 className="text-xl font-semibold tracking-tight text-[#3b1a05]">Les {dispo}{" "}instruments par thème</h2>
          <p className="mt-2 max-w-[75ch] text-[14px] leading-relaxed text-ink-soft">
            {DOMAINES.length}{" "}thèmes, de la douleur à la fragilité. Chaque fiche détaille la cotation, l&apos;interprétation et les
            références.
          </p>
          <div className="mt-4 grid gap-2">
            {parTheme.map(({ d, items }) => {
              const n = items.filter((e) => e.statut !== "preparation").length;
              return (
                <details key={d.id} id={`domaine-${d.id}`} className="group scroll-mt-28 rounded-xl border border-[#92400e]/15 bg-white/70 open:bg-white">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                    <span className="min-w-0">
                      <h3 className="text-[14px] font-semibold text-[#3b1a05]">{d.nom}</h3>
                      <span className="mt-0.5 block truncate text-[12px] text-ink-soft">{d.court}</span>
                    </span>
                    <span className="shrink-0 text-[12px] text-ink-soft">
                      {n}{" "}instrument{n > 1 ? "s" : ""}
                      <span className="ml-1.5 inline-block transition-transform group-open:rotate-180">▾</span>
                    </span>
                  </summary>
                  <ul className="grid gap-1 px-4 pb-4 sm:grid-cols-2">
                    {items.map((e) => (
                      <li key={e.slug}>
                        {e.statut === "preparation" ? (
                          <span className="flex items-start gap-2.5 px-1 py-1 opacity-60">
                            <Sigle className="!bg-black/[0.05] !text-ink-soft">{e.sigle ?? "—"}</Sigle>
                            <span className="text-[13.5px] leading-snug text-ink-soft">
                              {e.nom}{" "}<i className="text-[12px]">(en préparation)</i>
                            </span>
                          </span>
                        ) : (
                          <Link href={`/scores/${e.slug}`} className="group/a flex items-start gap-2.5 rounded-lg px-1 py-1 hover:bg-[#fffbeb]">
                            <Sigle>{e.sigle ?? "—"}</Sigle>
                            <span className="text-[13.5px] leading-snug text-ink group-hover/a:text-[#3b1a05]">{e.nom}</span>
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        </CarteScores>

        {/* en bref */}
        <CarteScores id="bref">
          <h2 className="text-xl font-semibold tracking-tight text-[#3b1a05]">PRECONIA Scores en bref</h2>
          <div className="mt-3 grid gap-5 text-[14px] leading-relaxed text-ink md:grid-cols-2">
            <div>
              <p>
                Chaque instrument est construit à partir de sa{" "}<b>publication d&apos;origine</b>{" "}(auteur principal) et, lorsqu&apos;elle
                existe, de sa{" "}<b>validation française</b>. Les seuils d&apos;interprétation sont ceux de la référence citée sur la
                fiche ; les références sont vérifiées sur PubMed.
              </p>
              <p className="mt-3">
                Le bouton{" "}<b>Copier pour le dossier</b>{" "}produit un texte court — le nom du test, les réponses et le résultat — prêt
                à coller dans le logiciel métier. L&apos;<b>export PDF</b>{" "}reprend la mise en page des fiches PRECONIA.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#3b1a05]">Deux modes de remplissage</h3>
              <ul className="mt-2 space-y-2 text-[13.5px]">
                <li className="flex gap-2.5">
                  <span className="mt-0.5 shrink-0 rounded bg-[#78350f] px-1.5 py-0.5 text-[11px] font-semibold text-white">Items détaillés</span>
                  <span>
                    {complets}{" "}instruments libres ou du domaine public, remplis question par question (Barthel, NIHSS, Berg,
                    Tinetti, Lysholm…).
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-0.5 shrink-0 rounded bg-[#fef3c7] px-1.5 py-0.5 text-[11px] font-semibold text-[#78350f]">Saisie des cotations</span>
                  <span>
                    {dispo - complets}{" "}instruments protégés (SF-36, EQ-5D, MoCA, MMSE, HADS, MIF…) : le texte n&apos;est pas
                    reproduit, vous reportez les cotations obtenues avec la version officielle.
                  </span>
                </li>
              </ul>
              <p className="mt-3 text-[13px] text-ink-soft">
                Aucune donnée n&apos;est enregistrée ni transmise. Une erreur, un instrument à ajouter ?{" "}
                <Link href="/contact" className="font-semibold text-[#92400e] underline underline-offset-2">
                  Écrivez-nous
                </Link>
                .
              </p>
            </div>
          </div>
        </CarteScores>

        {/* FAQ */}
        <CarteScores id="faq">
          <h2 className="text-xl font-semibold tracking-tight text-[#3b1a05]">Questions fréquentes</h2>
          <div className="mt-3 divide-y divide-[#92400e]/10">
            {FAQ.map((f) => (
              <div key={f.q} className="py-3">
                <h3 className="text-[14.5px] font-semibold text-[#3b1a05]">{f.q}</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-ink">{f.a}</p>
              </div>
            ))}
          </div>
        </CarteScores>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { href: "/preconia", t: "PRECONIA — préconisation des fauteuils roulants", d: "Du profil fonctionnel à la catégorie LPPR." },
            { href: "/aide-codage", t: "PRECONIA Aide au codage", d: "CIM-10, CCAM, NGAP et LPP dans un seul moteur." },
            { href: "/aide-codage-csar", t: "PRECONIA Aide au codage CSAR", d: "Les 146 actes de réadaptation, CSARR → CSAR." },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="group rounded-xl border border-[#92400e]/20 bg-white/70 p-4 hover:border-[#d97706]">
              <div className="text-sm font-semibold text-ink group-hover:text-[#3b1a05]">
                {l.t}{" "}<span className="text-[#d97706]">→</span>
              </div>
              <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{l.d}</div>
            </Link>
          ))}
        </div>

        <ScoresFooter />
      </main>
    </div>
  );
}
