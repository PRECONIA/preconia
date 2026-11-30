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

const titreDe = (d: Score) => (d.sigle && !d.nom.toLowerCase().includes(d.sigle.toLowerCase()) ? `${d.sigle} — ${d.nom}` : d.nom);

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
    robots: { index: false, follow: false }, // module en construction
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
  const duTheme = SCORES.filter((s) => s.domaine === d.domaine);
  const k = duTheme.findIndex((s) => s.slug === d.slug);
  const prec = k > 0 ? duTheme[k - 1] : undefined;
  const suiv = k < duTheme.length - 1 ? duTheme[k + 1] : undefined;
  const voisins = duTheme.filter((s) => s.slug !== d.slug);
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
      <main className="relative z-10 mx-auto max-w-[1080px] px-5 pb-24 pt-8">
        <ScoresBreadcrumb
          items={[
            { href: "/preconia", label: "Accueil" },
            { href: "/scores", label: "PRECONIA Scores" },
            { href: `/scores#domaine-${d.domaine}`, label: dom.nom },
            { label: d.sigle ?? d.nom },
          ]}
        />

        {/* fiche d'identité de l'instrument */}
        <div className="sc-panel overflow-hidden">
          <div className="h-[3px] bg-gradient-to-r from-[#3b1a05] via-[#92400e] to-[#d97706]" />
          <div className="px-5 py-6 sm:px-7">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
              <span className="font-mono font-semibold text-[#b45309]">{d.mode === "complet" ? "Items détaillés" : "Saisie des cotations"}</span>
              <span>·</span>
              <span>{dom.nom}</span>
              {d.duree && (
                <>
                  <span>·</span>
                  <span>{d.duree}</span>
                </>
              )}
            </div>
            <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight text-[#3b1a05] sm:text-[32px]">
              {d.sigle && !d.nom.toLowerCase().includes(d.sigle.toLowerCase()) && <span className="mr-3 font-mono text-[#92400e]">{d.sigle}</span>}
              {d.nom}
            </h1>
            <p className="mt-3 max-w-[80ch] text-[14.5px] leading-relaxed text-ink">{d.resume}</p>
            <dl className="mt-4 grid gap-3 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-[#3b1a05]">Population</dt>
                <dd className="mt-0.5 text-ink-soft">{d.population}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#3b1a05]">Passation</dt>
                <dd className="mt-0.5 text-ink-soft">{d.passation}</dd>
              </div>
            </dl>
            {d.mode === "saisie" && (
              <p className="mt-4 rounded-xl bg-[#fffbeb] px-4 py-3 text-[13px] leading-relaxed text-[#78350f] ring-1 ring-[#f59e0b]/30">
                <b>Saisie des cotations.</b>{" "}
                {d.licence}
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
          </div>
        </div>

        {/* remplissage et résultat */}
        <section aria-label="Remplir l'instrument" className="mt-5">
          <ScoreForm def={d} />
        </section>

        {!!(bandes?.length || sousBandes.length || d.interpretation?.length) && (
          <CarteScores>
            <h2 className="text-xl font-semibold tracking-tight text-[#3b1a05]">Interprétation</h2>
            {d.resultat.sens && <p className="mt-2 text-[14px] text-ink-soft">{d.resultat.sens}</p>}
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

        <CarteScores>
          <h2 className="text-xl font-semibold tracking-tight text-[#3b1a05]">Références</h2>
          <ol className="mt-3 grid gap-2.5 text-[13.5px] leading-relaxed">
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
          <p className="mt-4 border-t border-[#92400e]/10 pt-3 text-[12.5px] leading-relaxed text-ink-soft">
            <b className="text-[#78350f]">Licence.</b>{" "}
            {d.licence}
          </p>
        </CarteScores>

        {voisins.length > 0 && (
          <CarteScores>
            <h2 className="text-[15px] font-semibold text-[#3b1a05]">Autres instruments — {dom.nom}</h2>
            <ul className="mt-3 grid gap-1 sm:grid-cols-2">
              {voisins.map((v) => (
                <li key={v.slug}>
                  <Link href={`/scores/${v.slug}`} className="flex items-start gap-2 rounded-lg px-1 py-1 hover:bg-[#fffbeb]">
                    <Sigle>{v.sigle ?? "—"}</Sigle>
                    <span className="text-[13px] leading-snug text-ink">{v.nom}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CarteScores>
        )}

        <nav aria-label="Instruments voisins" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
          {prec ? (
            <Link href={`/scores/${prec.slug}`} className="font-semibold text-[#92400e] hover:underline">
              ← {prec.sigle ?? prec.nom}
            </Link>
          ) : (
            <span />
          )}
          <Link href={`/scores?q=${encodeURIComponent(d.sigle ?? d.nom)}#moteur`} className="sc-btn rounded-xl px-4 py-2 font-semibold text-white">
            Rechercher un autre instrument
          </Link>
          {suiv ? (
            <Link href={`/scores/${suiv.slug}`} className="font-semibold text-[#92400e] hover:underline">
              {suiv.sigle ?? suiv.nom}{" "}→
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <ScoresFooter />
      </main>
    </div>
  );
}
