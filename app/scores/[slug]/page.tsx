import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarteScores, SCORES_URL, ScoresBreadcrumb, ScoresFooter, ScoresHeader, Sigle, scoresJsonLd } from "@/components/scores/ScoresChrome";
import { ScoreForm } from "@/components/scores/ScoreForm";
import { domaineDe, getScore, MAJ_SCORES, SCORES } from "@/lib/scores/catalogue";
import type { Bande, Score } from "@/lib/scores/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return SCORES.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

const titreDe = (d: Score) => (d.sigle && !d.nom.includes(d.sigle) ? `${d.sigle} — ${d.nom}` : d.nom);

/** « Mahoney 1965 » à partir de la première référence. */
function sourceCourte(d: Score) {
  const t = d.references[0]?.texte ?? "";
  const auteur = t.split(/[ ,.]/)[0] || "Publication d'origine";
  const annee = t.match(/\b(18|19|20)\d{2}\b/)?.[0] ?? "";
  return { auteur, annee };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getScore(slug);
  if (!d) return {};
  const titre = `${titreDe(d)} : calcul en ligne et interprétation`;
  const description = `${d.resume} Calcul automatique, interprétation sourcée, copie pour le dossier et export PDF.`.slice(0, 300);
  return {
    title: { absolute: `${titre} | PRECONIA Scores` },
    description,
    keywords: d.motsCles,
    alternates: { canonical: `/scores/${d.slug}` },
    openGraph: { title: titre, description, url: `${SCORES_URL}/${d.slug}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
    twitter: { card: "summary_large_image", title: titre, description },
  };
}

export const viewport: Viewport = { themeColor: "#5c2a06" };

const nombre = (v: number) => v.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

function TableBandes({ bandes, sur }: { bandes: Bande[]; sur?: number }) {
  return (
    <table className="mt-2 w-full text-left text-[13.5px]">
      <thead>
        <tr className="border-b border-[#78350f]/15 text-[11.5px] uppercase tracking-wide text-ink-soft">
          <th className="py-2 pr-4 font-semibold">Score</th>
          <th className="py-2 font-semibold">Interprétation</th>
        </tr>
      </thead>
      <tbody>
        {bandes.map((b, i) => {
          const de = i > 0 ? bandes[i - 1].max : undefined;
          const dernier = i === bandes.length - 1;
          const plage =
            de === undefined
              ? `≤ ${nombre(b.max)}`
              : dernier && (sur === undefined || b.max >= sur)
                ? `> ${nombre(de)}`
                : `> ${nombre(de)} et ≤ ${nombre(b.max)}`;
          return (
            <tr key={i} className="border-b border-[#78350f]/10 last:border-0">
              <td className="whitespace-nowrap py-2 pr-4 font-mono text-[12.5px] font-semibold text-[#78350f]">{plage}</td>
              <td className="py-2 text-ink">{b.label}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default async function ScorePage({ params }: Props) {
  const { slug } = await params;
  const d = getScore(slug);
  if (!d) notFound();
  const dom = domaineDe(d.domaine);
  const url = `${SCORES_URL}/${d.slug}`;
  const { auteur, annee } = sourceCourte(d);
  const voisins = SCORES.filter((s) => s.domaine === d.domaine && s.slug !== d.slug);
  const bandes = d.resultat.bandes;
  const sousBandes = (d.sousScores ?? []).filter((s) => s.bandes?.length);

  const ld = scoresJsonLd({
    url,
    name: `${titreDe(d)} : calcul en ligne et interprétation`,
    description: d.resume,
    dateModified: MAJ_SCORES,
    crumbs: [
      { name: "Accueil", url: "https://preconia.fr/preconia" },
      { name: "Scores et échelles", url: SCORES_URL },
      { name: d.nom, url },
    ],
    extra: [
      {
        "@type": "MedicalRiskCalculator",
        name: d.nom,
        alternateName: d.sigle,
        url,
        description: d.resume,
        inLanguage: "fr",
        citation: d.references.map((r) => ({
          "@type": "ScholarlyArticle",
          name: r.texte,
          ...(r.doi ? { sameAs: `https://doi.org/${r.doi}` } : r.pmid ? { sameAs: `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/` } : {}),
        })),
      },
    ],
  });

  return (
    <div className="sc-page">
      <ScoresHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <main className="relative z-10 mx-auto max-w-[1180px] px-5 pb-24 pt-8 sm:pt-10">
        <ScoresBreadcrumb
          items={[
            { href: "/scores", label: "PRECONIA Scores" },
            { href: `/scores#domaine-${d.domaine}`, label: dom.nom },
            { label: d.sigle ?? d.nom },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          {d.sigle && <Sigle className="text-[13px]">{d.sigle}</Sigle>}
          <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">{dom.nom}</span>
        </div>
        <h1 className="mt-2 max-w-[30ch] text-[28px] font-bold leading-[1.12] tracking-tight text-[#3b1a05] sm:text-[36px]">
          {d.nom} : calcul en ligne et interprétation
        </h1>
        <p className="mt-3 max-w-[78ch] text-[15px] leading-relaxed text-ink-soft">{d.resume}</p>
        <dl className="mt-4 flex flex-wrap gap-2 text-[12.5px]">
          {[
            ["Population", d.population],
            ["Passation", d.passation],
            ...(d.duree ? [["Durée", d.duree]] : []),
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/80 px-3 py-2 ring-1 ring-[#78350f]/12">
              <dt className="inline font-semibold text-[#78350f]">{k} : </dt>
              <dd className="inline text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        {d.mode === "saisie" && (
          <p className="mt-4 max-w-[80ch] rounded-xl bg-[#fffbeb] px-4 py-3 text-[13px] leading-relaxed text-[#78350f] ring-1 ring-[#f59e0b]/30">
            <b>Saisie des cotations.</b> {d.licence}
            {d.lienOfficiel && (
              <>
                {" "}
                <a href={d.lienOfficiel.url} rel="noopener" target="_blank" className="font-semibold underline underline-offset-2">
                  {d.lienOfficiel.label} ↗
                </a>
              </>
            )}
          </p>
        )}

        <div className="mt-6">
          <ScoreForm def={d} auteur={auteur} annee={annee} />
        </div>

        {!!(bandes?.length || sousBandes.length || d.interpretation?.length) && (
          <CarteScores titre="Interprétation">
            {d.resultat.sens && <p className="text-[14px] text-ink-soft">{d.resultat.sens}</p>}
            {bandes?.length ? <TableBandes bandes={bandes} sur={d.resultat.sur} /> : null}
            {sousBandes.map((s) => (
              <div key={s.id} className="mt-4">
                <h3 className="text-[14px] font-semibold text-[#3b1a05]">{s.label}</h3>
                <TableBandes bandes={s.bandes!} sur={s.sur} />
              </div>
            ))}
            {d.interpretation?.map((t, i) => (
              <p key={i} className="mt-3 text-[14px] leading-relaxed text-ink-soft">
                {t}
              </p>
            ))}
          </CarteScores>
        )}

        <CarteScores titre="Références">
          <ol className="grid gap-2.5 text-[13.5px] leading-relaxed">
            {d.references.map((r, i) => (
              <li key={i} className="text-ink">
                {r.role && <span className="mr-1.5 font-semibold text-[#78350f]">{r.role} —</span>}
                {r.texte}
                {r.pmid && (
                  <>
                    {" "}
                    <a href={`https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`} rel="noopener" target="_blank" className="font-mono text-[12px] font-semibold text-[#b45309] underline underline-offset-2">
                      PMID {r.pmid}
                    </a>
                  </>
                )}
                {r.doi && (
                  <>
                    {" "}
                    <a href={`https://doi.org/${r.doi}`} rel="noopener" target="_blank" className="font-mono text-[12px] font-semibold text-[#b45309] underline underline-offset-2">
                      DOI
                    </a>
                  </>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-[#78350f]/10 pt-3 text-[12.5px] leading-relaxed text-ink-soft">
            <b className="text-[#78350f]">Licence.</b> {d.licence}
          </p>
        </CarteScores>

        {voisins.length > 0 && (
          <CarteScores titre={`Autres instruments : ${dom.nom.toLowerCase()}`}>
            <ul className="flex flex-wrap gap-2">
              {voisins.map((v) => (
                <li key={v.slug}>
                  <Link href={`/scores/${v.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[13px] font-semibold text-[#78350f] ring-1 ring-[#b45309]/25 hover:bg-[#fffbeb]">
                    {v.sigle && <span className="font-mono text-[11.5px]">{v.sigle}</span>}
                    <span className="font-normal text-ink">{v.nom}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CarteScores>
        )}

        <ScoresFooter />
      </main>
    </div>
  );
}
