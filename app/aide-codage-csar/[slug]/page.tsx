import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ActionsCode } from "@/components/preconia/ActionsCode";
import { LienPrescriptionVph } from "@/components/preconia/LienPrescriptionVph";
import { notFound } from "next/navigation";
import { CsarActBody } from "@/components/csar/CsarActBody";
import {
  CarteCsar,
  CodeCsar,
  CSAR_URL,
  CsarBreadcrumb,
  CsarFooter,
  CsarHeader,
  csarJsonLd,
} from "@/components/csar/CsarChrome";
import { CsarComposer } from "@/components/csar/CsarComposer";
import { getCsar } from "@/lib/csarData";

/* Une fiche statique par acte CSAR (146) : contenu officiel de l'annexe 1 du guide ATIH,
   modulateurs autorisés (annexe 3), anciens codes CSARR (annexe 4) — indexable et partageable. */

export const dynamicParams = false;

export function generateStaticParams() {
  return getCsar().acts.map((a) => ({ slug: a.slug }));
}

export const viewport: Viewport = { themeColor: "#3b0764" };

function description(slug: string): string {
  const a = getCsar().acts.find((x) => x.slug === slug)!;
  const ex = a.csarr.length ? ` Remplace ${a.csarr.length} code${a.csarr.length > 1 ? "s" : ""} CSARR (${a.csarr.slice(0, 3).map((c) => c.code).join(", ")}${a.csarr.length > 3 ? "…" : ""}).` : " Acte nouveau du CSAR.";
  const s = `Code CSAR ${a.code} — ${a.label} : définition, contenu, modulateurs autorisés, exclusions et règles de codage.${ex}`;
  return s.length > 300 ? s.slice(0, 297) + "…" : s;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getCsar().acts.find((x) => x.slug === slug);
  if (!a) return {};
  const title = `${a.code} — ${a.label} | Code CSAR`;
  const desc = description(slug);
  return {
    title: { absolute: title.length > 120 ? `${a.code} — ${a.label} (CSAR)` : title },
    description: desc,
    keywords: [a.code, `${a.code} CSAR`, `code CSAR ${a.code}`, ...a.csarr.slice(0, 8).map((c) => c.code), "CSAR", "CSARR", a.chapitreLabel],
    alternates: { canonical: `/aide-codage-csar/${a.slug}` },
    openGraph: { title, description: desc, url: `${CSAR_URL}/${a.slug}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
    twitter: { card: "summary", title, description: desc },
  };
}

export default async function CsarActePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = getCsar();
  const i = base.acts.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const a = base.acts[i];
  const voisins = base.acts.filter((x) => x.chapitre === a.chapitre && x.code !== a.code);
  const prec = base.acts[i - 1];
  const suiv = base.acts[i + 1];
  const url = `${CSAR_URL}/${a.slug}`;
  const ld = csarJsonLd({
    url,
    name: `${a.code} — ${a.label}`,
    description: description(slug),
    crumbs: [
      { name: "Accueil", url: "https://preconia.fr/preconia" },
      { name: "Aide au codage CSAR", url: CSAR_URL },
      { name: `Chapitre ${a.chapitre}`, url: `${CSAR_URL}#chapitres` },
      { name: a.code, url },
    ],
    extra: [
      {
        "@type": "DefinedTerm",
        "@id": url + "#acte",
        termCode: a.code,
        name: a.label,
        description: (a.definition || a.description).replace(/\n/g, " ").slice(0, 500),
        inDefinedTermSet: { "@type": "DefinedTermSet", "@id": CSAR_URL + "#csar", name: "CSAR — Catalogue spécifique des actes de réadaptation" },
        alternateName: a.csarr.map((c) => c.code),
      },
    ],
  });

  return (
    <div className="cs-page">
      <CsarHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <main className="relative z-10 mx-auto max-w-[920px] px-5 pb-24 pt-8">
        <CsarBreadcrumb
          items={[
            { href: "/preconia", label: "Accueil" },
            { href: "/aide-codage-csar", label: "Aide au codage CSAR" },
            { href: "/aide-codage-csar#chapitres", label: `Chapitre ${a.chapitre}` },
            { label: a.code },
          ]}
        />
        <div className="cs-panel overflow-hidden">
          <div className="h-[3px] bg-gradient-to-r from-[#2e1065] via-[#5b21b6] to-[#7c3aed]" />
          <div className="px-5 py-6 sm:px-7">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
              <span className="font-mono font-semibold text-[#7c3aed]">Code CSAR</span>
              <span>·</span>
              <span>
                Chapitre {a.chapitre} — {a.chapitreLabel}
              </span>
              <span>·</span>
              <span>{a.objectifLabel}</span>
            </div>
            <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight text-[#2e1065] sm:text-[32px]">
              <span className="mr-3 font-mono text-[#4c1d95]">{a.code}</span>
              {a.label}
            </h1>
            <ActionsCode base="csar" code={a.code} label={a.label} theme="violet" className="mt-4" />
            <div className="mt-6">
              <CsarActBody
                act={a}
                base={base}
                titreNiveau="h2"
                codeLink={(c) => {
                  const x = base.byCode.get(c)!;
                  return (
                    <Link href={`/aide-codage-csar/${x.slug}`} className="shrink-0">
                      <CodeCsar code={c} className="hover:bg-[#ddd6fe]" />
                    </Link>
                  );
                }}
              />
            </div>
            <div className="mt-6">
              <CsarComposer act={a} modulateurs={base.modulateurs} />
            </div>
          </div>
        </div>

        {/fauteuil roulant/i.test(a.label) && <LienPrescriptionVph theme="violet" />}

        <CarteCsar>
          <h2 className="text-[15px] font-semibold text-[#2e1065]">
            Autres actes du chapitre {a.chapitre} — {a.chapitreLabel}
          </h2>
          <ul className="mt-3 grid gap-1 sm:grid-cols-2">
            {voisins.map((v) => (
              <li key={v.code}>
                <Link href={`/aide-codage-csar/${v.slug}`} className="flex items-start gap-2 rounded-lg px-1 py-1 hover:bg-[#f5f3ff]">
                  <CodeCsar code={v.code} />
                  <span className="text-[13px] leading-snug text-ink">{v.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </CarteCsar>

        <nav aria-label="Actes voisins" className="mt-5 flex flex-wrap justify-between gap-3 text-[13px]">
          {prec ? (
            <Link href={`/aide-codage-csar/${prec.slug}`} className="font-semibold text-[#5b21b6] hover:underline">
              ← {prec.code}
            </Link>
          ) : (
            <span />
          )}
          <Link href={`/aide-codage-csar?q=${a.code}#moteur`} className="cs-btn rounded-xl px-4 py-2 font-semibold text-white">
            Rechercher un autre acte
          </Link>
          {suiv ? (
            <Link href={`/aide-codage-csar/${suiv.slug}`} className="font-semibold text-[#5b21b6] hover:underline">
              {suiv.code}{" "}→
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <CsarFooter version={base.version} />
      </main>
    </div>
  );
}
