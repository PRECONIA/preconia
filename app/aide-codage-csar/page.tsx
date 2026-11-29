import type { Metadata, Viewport } from "next";
import Link from "next/link";
import {
  CarteCsar,
  CodeCsar,
  CSAR_URL,
  CsarFooter,
  CsarHeader,
  csarJsonLd,
} from "@/components/csar/CsarChrome";
import { CsarSearch } from "@/components/csar/CsarSearch";
import { CompteARebours } from "@/components/csar/CompteARebours";
import { CsarTranscodeur } from "@/components/csar/CsarTranscodeur";
import { BoutonDemo, DEMO_AFFICHE, DEMO_VIDEO } from "@/components/csar/CsarDemo";
import { CSAR_FAQ, CSAR_KEYWORDS, CSAR_METIERS } from "@/components/csar/csarSeo";
import { AUTEUR_JSONLD } from "@/components/preconia/SignatureEncart";
import { getCsar } from "@/lib/csarData";

const TITLE = "Codage CSAR 2026 : moteur de recherche des 146 actes de réadaptation (ex-CSARR)";
const DESCRIPTION =
  "Trouvez instantanément le bon code CSAR : recherche par mot-clé, ancien code CSARR ou modulateur, table de correspondance CSARR → CSAR, modulateurs autorisés et règles de codage. Gratuit, pour les rééducateurs des SMR et les intervenants libéraux.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | PRECONIA` },
  description: DESCRIPTION,
  keywords: CSAR_KEYWORDS,
  alternates: { canonical: "/aide-codage-csar" },
  openGraph: {
    title: "PRECONIA Aide au codage CSAR — les 146 actes de réadaptation, CSARR → CSAR",
    description: DESCRIPTION,
    url: CSAR_URL,
    siteName: "PRECONIA",
    type: "website",
    locale: "fr_FR",
  },
  twitter: {
    card: "summary_large_image",
    title: "PRECONIA Aide au codage CSAR",
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = { themeColor: "#3b0764" };

export default function CsarHub() {
  const base = getCsar();
  const parChapitre = base.chapitres.map(([c, l]) => ({ c, l, acts: base.acts.filter((a) => a.chapitre === c) }));
  const ld = csarJsonLd({
    url: CSAR_URL,
    name: TITLE,
    description: DESCRIPTION,
    crumbs: [
      { name: "Accueil", url: "https://preconia.fr/preconia" },
      { name: "Aide au codage CSAR", url: CSAR_URL },
    ],
    faq: CSAR_FAQ,
    extra: [
      {
        // démonstration vidéo (motion design) : éligible aux résultats vidéo de Google
        "@type": "VideoObject",
        name: "PRECONIA Aide au codage CSAR : la démonstration en 75 secondes",
        description:
          "Comment rechercher un acte CSAR en langage courant, transcoder ses anciens codes CSARR et composer le codage complet (modulateurs, modalités) avant le passage au CSAR le 1er janvier 2027.",
        thumbnailUrl: `https://preconia.fr${DEMO_AFFICHE}`,
        contentUrl: `https://preconia.fr${DEMO_VIDEO}`,
        uploadDate: "2026-11-29",
        duration: "PT1M15S",
        inLanguage: "fr",
      },
      {
        "@type": "WebApplication",
        name: "PRECONIA Aide au codage CSAR",
        url: CSAR_URL,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
        inLanguage: "fr",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        author: AUTEUR_JSONLD,
        description:
          "Moteur de recherche du Catalogue spécifique des actes de réadaptation (CSAR) : 146 actes, 512 anciens codes CSARR transcodés, modulateurs et règles de codage.",
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${CSAR_URL}?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "DefinedTermSet",
        "@id": CSAR_URL + "#csar",
        name: "CSAR — Catalogue spécifique des actes de réadaptation",
        description: `${base.version}, ATIH`,
        url: CSAR_URL,
      },
    ],
  });

  return (
    <div className="cs-page">
      <CsarHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <main className="relative z-10 mx-auto max-w-[1080px] px-5 pb-24 pt-12 sm:pt-16">
        <div className="text-center">
          <div className="cc-rise font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7c3aed]">
            ▸ PRECONIA · Aide au codage CSAR
          </div>
          <h1
            className="cc-rise mx-auto mt-4 max-w-[22ch] text-[32px] font-bold leading-[1.08] tracking-tight text-[#2e1065] sm:text-[44px]"
            style={{ "--cc-rise-i": 1 } as React.CSSProperties}
          >
            Codage CSAR des actes de réadaptation
          </h1>
          <p
            className="cc-rise mx-auto mt-4 max-w-[64ch] text-[15px] leading-relaxed text-ink-soft"
            style={{ "--cc-rise-i": 2 } as React.CSSProperties}
          >
            Les <b className="font-semibold text-[#2e1065]">146 actes du CSAR</b>{" "}en recherche instantanée :
            mot-clé, <b className="font-semibold text-[#2e1065]">ancien code CSARR</b>, code CIF ou modulateur.
            Le CSAR remplace le CSARR pour le codage des actes à partir du{" "}
            <b className="font-semibold text-[#2e1065]">1er janvier 2027</b>.
          </p>
          <div
            className="cc-rise mt-6 flex flex-wrap items-center justify-center gap-3"
            style={{ "--cc-rise-i": 3 } as React.CSSProperties}
          >
            <a href="#transcodage" className="cs-transco-cta inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[14px] font-semibold text-white">
              Transcoder mes codes CSARR <span aria-hidden>→</span>
            </a>
            <a href="#moteur" className="inline-flex items-center rounded-xl bg-white/80 px-5 py-3 text-[14px] font-semibold text-[#4c1d95] ring-1 ring-[#7c3aed]/25 hover:bg-white">
              Rechercher un acte
            </a>
            <BoutonDemo className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-5 py-3 text-[14px] font-semibold text-[#4c1d95] ring-1 ring-[#7c3aed]/25 hover:bg-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" />
              </svg>
              Voir la démo (1 min 15)
            </BoutonDemo>
          </div>
        </div>

        {/* moteur */}
        <section
          id="moteur"
          aria-label="Moteur de recherche CSAR"
          className="cc-rise cs-panel mt-8 scroll-mt-28 overflow-hidden"
          style={{ "--cc-rise-i": 3 } as React.CSSProperties}
        >
          <div className="h-[3px] bg-gradient-to-r from-[#2e1065] via-[#5b21b6] to-[#7c3aed]" />
          <div className="cs-band-hero px-5 py-4 sm:px-6">
            <h2 className="text-lg font-semibold text-white">Rechercher un acte CSAR</h2>
            <p className="mt-1 text-sm leading-relaxed text-white/90">
              {base.version}{" "}(ATIH) · thésaurus du terrain (« rééducation », « kiné », « fausse route »,
              « balnéo ») · fautes de frappe tolérées · modulateurs autorisés et compositeur de codage.
            </p>
          </div>
          <div className="px-4 py-6 sm:px-6">
            <CsarSearch />
          </div>
        </section>

        {/* transcodeur */}
        <section id="transcodage" aria-label="Transcodage CSARR → CSAR" className="cs-halo mt-8 scroll-mt-28">
          <div className="cs-transco px-5 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[11.5px] font-semibold text-[#f5d0fe] ring-1 ring-white/20">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e879f9]" aria-hidden />
                CSAR obligatoire au 1er janvier 2027
                <CompteARebours cible="2027-01-01T00:00:00+01:00" className="rounded-full bg-[#e879f9] px-2 py-0.5 font-mono text-[11px] text-[#2e1065]" />
              </span>
              <span className="rounded-full bg-white/8 px-3 py-1 text-[11.5px] font-medium text-white/75 ring-1 ring-white/10">
                {base.csarr.length}{" "}codes CSARR · table officielle ATIH
              </span>
            </div>

            <h2 className="mt-4 text-[26px] font-bold leading-tight tracking-tight sm:text-[32px]">
              Transcodez vos codes{" "}
              <span className="font-mono text-[#e9d5ff]">CSARR</span>{" "}
              <span className="text-[#e879f9]" aria-hidden>→</span>{" "}
              <span className="font-mono text-[#f5d0fe]">CSAR</span>
            </h2>
            <p className="mt-2 max-w-[68ch] text-[14.5px] leading-relaxed text-white/80">
              Collez une liste, un export de logiciel ou un tableau : chaque ancien code est remplacé
              instantanément par l&apos;acte CSAR proposé par l&apos;ATIH. Traitement local, rien n&apos;est envoyé.
            </p>

            <ol className="mt-5 grid gap-2 sm:grid-cols-3">
              {[
                ["1", "Collez vos codes CSARR", "liste, export, tableau"],
                ["2", "Correspondance ATIH", "annexe 4 du guide CSAR"],
                ["3", "Copiez vos codes CSAR", "tableau prêt à coller"],
              ].map(([n, t, d]) => (
                <li key={n} className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2.5 ring-1 ring-white/12">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e879f9] to-[#a855f7] font-mono text-[13px] font-bold text-[#2e1065]">
                    {n}
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[13px] font-semibold">{t}</span>
                    <span className="block text-[11.5px] text-white/65">{d}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-5 rounded-2xl bg-white p-4 text-ink shadow-[0_18px_40px_-18px_rgba(20,6,46,0.8)] sm:p-5">
              <CsarTranscodeur />
            </div>

            <p className="mt-4 text-[12.5px] text-white/70">
              Besoin de parcourir toutes les correspondances ?{" "}
              <Link href="/aide-codage-csar/correspondance-csarr-csar" className="font-semibold text-[#f5d0fe] underline underline-offset-2 hover:text-white">
                Table de correspondance CSARR → CSAR complète
              </Link>
            </p>
          </div>
        </section>

        {/* présentation */}
        <CarteCsar>
          <h2 className="text-xl font-semibold tracking-tight text-[#2e1065]">Le CSAR en bref</h2>
          <div className="mt-3 grid gap-5 text-[14px] leading-relaxed text-ink md:grid-cols-2">
            <div>
              <p>
                Le <b>Catalogue spécifique des actes de réadaptation (CSAR)</b>{" "}décrit les actes de
                réadaptation des établissements de <b>soins médicaux et de réadaptation (SMR)</b>{" "}pour le
                recueil PMSI. Issu de la simplification du CSARR, il ramène <b>512 actes à 146</b>.
              </p>
              <p className="mt-3">
                Le libellé repose sur deux axes : la <b>fonction</b>{" "}(issue de la CIF) et l&apos;
                <b>objectif</b>{" "}de l&apos;acte. Disparaissent la temporalité des évaluations (initiale,
                intermédiaire, finale), la distinction individuel / collectif dans le libellé, le
                nombre réel de patients et le nombre d&apos;intervenants.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#2e1065]">Lire un code : 5 caractères</h3>
              <p className="mt-1">
                <CodeCsar code="07S07" /> = chapitre <b>07</b> (appareil locomoteur) · objectif{" "}
                <b>S</b> (séance) · compteur <b>07</b>.
              </p>
              <ul className="mt-2 grid grid-cols-2 gap-1 text-[13px]">
                {Object.entries(base.objectifs).map(([k, v]) => (
                  <li key={k}>
                    <span className="mr-1.5 font-mono font-semibold text-[#4c1d95]">{k}</span>
                    {v}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[13px] text-ink-soft">
                M n&apos;existe qu&apos;au chapitre 09 (appareillage), P qu&apos;au chapitre 11 (activités et
                participation).
              </p>
            </div>
          </div>
        </CarteCsar>

        {/* modulateurs */}
        <CarteCsar id="modulateurs">
          <h2 className="text-xl font-semibold tracking-tight text-[#2e1065]">Modulateurs et modalités du CSAR</h2>
          <p className="mt-2 max-w-[75ch] text-[14px] leading-relaxed text-ink-soft">
            Chaque acte n&apos;autorise que certains modulateurs (annexe 3 du guide) : le moteur les
            affiche acte par acte et le compositeur ne propose que les combinaisons permises.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {["Temps", "Lieu", "Technicité"].map((t) => (
              <div key={t}>
                <h3 className="text-[13px] font-semibold text-[#2e1065]">
                  {t === "Technicité" ? "Technicité (plateaux techniques spécialisés)" : t}
                </h3>
                <ul className="mt-1.5 space-y-1 text-[13px] leading-snug text-ink">
                  {base.modulateurs
                    .filter((m) => m.type === t)
                    .map((m) => (
                      <li key={m.code} className="flex gap-2">
                        <span className="w-7 shrink-0 font-mono font-semibold text-[#6b21a8]">{m.code}</span>
                        <span>{m.label}</span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-ink">
            <b>Niveau / module de technicité</b> (1 ou 2) : uniquement avec QS, QQ ou QC.{" "}
            <b>Modalité collective</b> : {base.acts.filter((a) => a.collective).length}{" "}actes éligibles, l&apos;acte
            est codé pour chaque patient. <b>Modalité pluriprofessionnelle</b>{" "}: possible pour tous les
            actes, codée par le seul professionnel responsable de l&apos;acte.
          </p>
        </CarteCsar>

        {/* métiers */}
        <CarteCsar id="metiers">
          <h2 className="text-xl font-semibold tracking-tight text-[#2e1065]">Codage CSAR par métier de la réadaptation</h2>
          <p className="mt-2 max-w-[75ch] text-[14px] leading-relaxed text-ink-soft">
            En SMR, les salariés comme les <b>intervenants libéraux externes</b>{" "}décrivent leurs actes en
            CSAR, avec leur code intervenant. Actes les plus souvent mobilisés :
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {CSAR_METIERS.map((m) => (
              <div key={m.metier} className="rounded-xl border border-[#5b21b6]/15 bg-white/70 p-4">
                <h3 className="text-[14px] font-semibold text-[#2e1065]">
                  {m.metier}{" "}
                  <span className="ml-1 rounded bg-[#f3e8ff] px-1.5 py-0.5 font-mono text-[11px] text-[#6b21a8]">
                    intervenant {m.code}
                  </span>
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{m.texte}.</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.actes.map((c) => {
                    const a = base.byCode.get(c)!;
                    return (
                      <Link key={c} href={`/aide-codage-csar/${a.slug}`} title={a.label} className="rounded bg-[#ede9fe] px-1.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#4c1d95] hover:bg-[#ddd6fe]">
                        {c}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
            Vous exercez en cabinet ou à domicile, hors SMR ? Vos actes relèvent de la NGAP :{" "}
            <Link href="/aide-codage/ngap" className="font-semibold text-[#5b21b6] underline underline-offset-2">
              aide au codage NGAP
            </Link>{" "}
            (AMK, AMO, AMY…).
          </p>
        </CarteCsar>

        {/* les 146 actes */}
        <CarteCsar id="chapitres">
          <h2 className="text-xl font-semibold tracking-tight text-[#2e1065]">Les 146 actes du CSAR par chapitre</h2>
          <div className="mt-4 grid gap-2">
            {parChapitre.map((ch) => (
              <details key={ch.c} className="group rounded-xl border border-[#5b21b6]/15 bg-white/70 open:bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                  <h3 className="text-[14px] font-semibold text-[#2e1065]">
                    <span className="mr-2 font-mono text-[#7c3aed]">{ch.c}</span>
                    {ch.l}
                  </h3>
                  <span className="shrink-0 text-[12px] text-ink-soft">
                    {ch.acts.length} actes <span className="ml-1 inline-block transition-transform group-open:rotate-180">▾</span>
                  </span>
                </summary>
                <ul className="grid gap-1 px-4 pb-4">
                  {ch.acts.map((a) => (
                    <li key={a.code}>
                      <Link href={`/aide-codage-csar/${a.slug}`} className="group/a flex items-start gap-2.5 rounded-lg px-1 py-1 hover:bg-[#f5f3ff]">
                        <CodeCsar code={a.code} />
                        <span className="text-[13.5px] leading-snug text-ink group-hover/a:text-[#2e1065]">{a.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </CarteCsar>

        {/* FAQ */}
        <CarteCsar id="faq">
          <h2 className="text-xl font-semibold tracking-tight text-[#2e1065]">Questions fréquentes sur le CSAR</h2>
          <div className="mt-3 divide-y divide-line-soft">
            {CSAR_FAQ.map((f) => (
              <div key={f.q} className="py-3">
                <h3 className="text-[14.5px] font-semibold text-[#2e1065]">{f.q}</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-ink">{f.a}</p>
              </div>
            ))}
          </div>
        </CarteCsar>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href="/aide-codage" className="group rounded-xl border border-[#5b21b6]/20 bg-white/70 p-4 hover:border-[#a855f7]">
            <div className="text-sm font-semibold text-ink group-hover:text-[#2e1065]">
              PRECONIA Aide au codage <span className="text-[#a855f7]">→</span>
            </div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">CIM-10, CCAM, NGAP et LPP dans un seul moteur.</div>
          </Link>
          <Link href="/preconia" className="group rounded-xl border border-[#5b21b6]/20 bg-white/70 p-4 hover:border-[#a855f7]">
            <div className="text-sm font-semibold text-ink group-hover:text-[#2e1065]">
              PRECONIA — préconisation des fauteuils roulants <span className="text-[#a855f7]">→</span>
            </div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
              Du profil fonctionnel à la catégorie LPPR, après l&apos;évaluation 09E07 / 09E08.
            </div>
          </Link>
        </div>

        <CsarFooter version={base.version} />
      </main>
    </div>
  );
}
