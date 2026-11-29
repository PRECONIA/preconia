/* Page de destination d'un document officiel du parcours VPH (fiche d'évaluation des besoins,
   fiche de préconisation, certificat de validation d'essai) : à quoi il sert, qui le remplit,
   ce qu'il contient, et le PDF officiel rendu remplissable dans le navigateur. Rendu serveur.
   Le contenu vient de lib/guidesVph.ts ; les règles par catégorie de data/devices.json. */

import type { Metadata } from "next";
import Link from "next/link";
import { AuteurDate, Breadcrumb, Carte, FaqVph, RelatedLinks, seoPageJsonLd } from "@/components/preconia/SeoPageChrome";
import { AUTEUR_JSONLD } from "@/components/preconia/SignatureEncart";
import { SiteHeader } from "@/components/preconia/SiteHeader";
import { evaluators } from "@/lib/data";
import {
  AUTEUR_VPH,
  AVEC_FICHES,
  DOCUMENTS_VPH,
  MAJ_GUIDES_VPH,
  MAJ_GUIDES_VPH_FR,
  SANS_FICHE,
  documentVph,
} from "@/lib/guidesVph";

const H2 = "text-lg font-semibold tracking-tight";
const P = "mt-2 text-justify text-sm leading-relaxed text-ink-soft hyphens-auto";
const lien = "font-semibold text-petrol underline-offset-2 hover:underline";
const GUIDE = { href: "/prescription-fauteuil-roulant", label: "Prescription d'un fauteuil roulant" };

export function documentVphMetadata(slug: string): Metadata {
  const d = documentVph(slug);
  const url = `https://preconia.fr/${d.slug}`;
  return {
    title: { absolute: `${d.title} | PRECONIA` },
    description: d.description,
    alternates: { canonical: `/${d.slug}` },
    openGraph: { title: d.title, description: d.description, url, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

function Puce({ code, titre }: { code: string; titre: string }) {
  return (
    <li title={titre} className="rounded-md bg-petrol-tint/60 px-2 py-0.5 font-mono text-[12px] font-semibold text-petrol-deep">
      {code}
    </li>
  );
}

export function DocumentVphPage({ slug }: { slug: string }) {
  const d = documentVph(slug);
  const url = `https://preconia.fr/${d.slug}`;
  const certificat = d.slug === "certificat-validation-essai-vph";
  const autres = DOCUMENTS_VPH.filter((x) => x.slug !== d.slug);
  const parCompetent = AVEC_FICHES.filter((x) => x.eval === "competent");
  const parEquipe = AVEC_FICHES.filter((x) => x.eval === "equipe");
  const jsonLd = seoPageJsonLd({
    url,
    name: d.title,
    description: d.description,
    breadcrumb: d.court,
    parent: { name: GUIDE.label, url: `https://preconia.fr${GUIDE.href}` },
    author: AUTEUR_JSONLD,
    dateModified: MAJ_GUIDES_VPH,
    faq: d.faq,
  });

  return (
    <>
      <SiteHeader />
      <main className="pg-cascade relative z-10 mx-auto max-w-[880px] px-5 pb-16 pt-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Breadcrumb parent={GUIDE} current={d.court} />

        <header>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-petrol">
            ▸ Document officiel · {d.etape.startsWith("Étape") ? `${d.etape} du parcours de prescription` : d.etape}
          </div>
          <h1 className="mt-2 text-3xl font-bold leading-[1.1] tracking-tight">{d.h1}</h1>
          <AuteurDate nom={AUTEUR_VPH.nom} qualite={AUTEUR_VPH.qualite} date={MAJ_GUIDES_VPH_FR} />
          <p className={P} lang="fr">
            {d.intro}
          </p>
        </header>

        {/* le document à remplir */}
        <div className="mt-5 rounded-2xl border border-petrol/25 bg-petrol-tint/35 p-4">
          <a
            href={d.pdf}
            target="_blank"
            rel="noopener"
            className="pc-btn-primary group flex items-center gap-3.5 rounded-2xl px-5 py-4 text-white shadow-[0_16px_32px_-14px_rgba(7,63,60,0.75)] transition-transform hover:-translate-y-0.5"
          >
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/75">
                Modèle officiel · PDF à remplir
              </span>
              <span className="mt-0.5 block text-[16px] font-bold">Ouvrir le document : {d.court.toLowerCase()}</span>
              <span className="mt-1 block text-[12px] text-white/85">
                S&apos;ouvre dans un nouvel onglet et se remplit dans le navigateur, puis s&apos;enregistre ou s&apos;imprime.
              </span>
            </span>
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-white/80" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </a>
          <p className="mt-3 flex gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[12px] leading-snug text-amber-900">
            <span aria-hidden className="font-bold">
              ⚠
            </span>
            <span>
              <b>Aucune donnée d&apos;identification à l&apos;écran.</b>{" "}L&apos;identité du patient et du
              prescripteur, les dates, les signatures et le cachet ne sont pas remplissables : complétez-les à
              la main, après impression. Rien de ce que vous saisissez n&apos;est envoyé à PRECONIA.
            </span>
          </p>
        </div>

        <Carte>
          <h2 className={H2}>À quoi sert ce document ?</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
            {d.role.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Carte>

        <Carte>
          <h2 className={H2}>{certificat ? "Pour quels fauteuils ?" : "Pour quels fauteuils, et qui le remplit ?"}</h2>
          {certificat ? (
            <p className={P} lang="fr">
              Le modèle officiel vise <b>tout type de VPH à l&apos;exception des FMP et FMPR</b>{" "}(fauteuils
              manuels non modulaires). Il est complété à l&apos;issue de l&apos;essai : le distributeur y appose
              son cachet, l&apos;assuré atteste que l&apos;essai est concluant. Pour un fauteuil électrique ou un
              scooter, l&apos;essai est précédé d&apos;un essai d&apos;aptitude à la conduite, en présence d&apos;une
              équipe pluridisciplinaire, attesté par un certificat distinct.
            </p>
          ) : (
            <>
              <p className={P} lang="fr">Catégories soumises à la fiche, à l&apos;achat et en location longue durée :</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {AVEC_FICHES.map((x) => (
                  <Puce key={x.code} code={x.code} titre={x.name} />
                ))}
              </ul>
              <p className={P} lang="fr">
                <b>Qui la remplit ?</b>{" "}Pour {parCompetent.map((x) => x.code).join(", ")} : le prescripteur
                habilité pour la catégorie. Pour{" "}
                {parEquipe.map((x) => x.code).join(", ")} : une{" "}
                {evaluators.equipe.replace(/^Équipe/, "équipe").replace(/\s*\(arrêté.*\)$/, "")}.
              </p>
              <p className={P} lang="fr">
                Non concernés : {SANS_FICHE.map((x) => `${x.code} (${x.name.toLowerCase()})`).join(", ")}, dont la
                prescription est simple, ainsi que la location courte durée.
              </p>
            </>
          )}
        </Carte>

        <Carte>
          <h2 className={H2}>Ce que contient le document</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
            {d.contenu.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </Carte>

        <Carte>
          <h2 className={H2}>Remplir le document dans le navigateur</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
            <li>Ouvrez le PDF : il s&apos;affiche dans un nouvel onglet (Chrome, Edge, Firefox, Safari) ou dans votre lecteur PDF.</li>
            <li>Cochez les cases et complétez les champs ; dans les zones de plusieurs lignes, le texte passe à la ligne automatiquement.</li>
            <li>Enregistrez une copie sur votre poste ou imprimez directement.</li>
            <li>Complétez à la main l&apos;identité, les dates, les signatures et, le cas échéant, le cachet.</li>
          </ol>
          <p className={P} lang="fr">
            Le document est lu et rempli sur votre poste : PRECONIA ne stocke ni ne reçoit aucune donnée. Pour
            préparer le contenu clinique, le{" "}
            <Link href="/preconia" className={lien}>
              parcours guidé de PRECONIA
            </Link>{" "}
            indique la catégorie, les adjonctions facturables et leurs codes LPP, et les forfaits de positionnement.
          </p>
        </Carte>

        <FaqVph faq={d.faq} />

        <h2 className="mt-8 text-lg font-semibold tracking-tight">Les autres documents du parcours</h2>
        <RelatedLinks
          links={[
            ...autres.map((x) => ({
              href: `/${x.slug}`,
              title: x.court,
              desc: x.description.split(" : ")[0] + ".",
            })),
            {
              href: GUIDE.href,
              title: "Guide : prescription d'un fauteuil roulant",
              desc: "Qui prescrit selon la catégorie, le parcours d'évaluation et d'essais, achat ou location, remboursement.",
            },
            {
              href: "/preconia",
              title: "Aide à la prescription des fauteuils roulants",
              desc: "Le parcours guidé gratuit de PRECONIA : catégorie LPPR, codes LPP, adjonctions, PAP et fiche récapitulative.",
            },
          ]}
        />

        <p className="mt-6 text-[11px] leading-relaxed text-ink-soft/70" lang="fr">
          Modèle officiel publié par le ministère chargé des personnes handicapées ; mise en page d&apos;origine
          conservée, champs de saisie ajoutés par PRECONIA. Contenu informatif à destination des professionnels de
          santé, adossé à l&apos;arrêté du 6 février 2025 ; aide à la décision non opposable — seuls les textes
          officiels font foi.
        </p>
      </main>
    </>
  );
}
