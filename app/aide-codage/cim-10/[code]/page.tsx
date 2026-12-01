import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ActionsCode } from "@/components/preconia/ActionsCode";
import { LienPrescriptionVph } from "@/components/preconia/LienPrescriptionVph";
import { notFound, permanentRedirect } from "next/navigation";
import { CarteNavy, CodageBreadcrumb, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { codeDepuisSlugCim, getCim10, parentCim, slugCim, type CodeCim } from "@/lib/codesData";
import { termesCourants } from "@/lib/thesaurusMedical";

/* Une page par code CIM-10-FR (catégories, sous-catégories, extensions PMSI) : générée à la première visite puis mise en cache.
   Libellé officiel ATIH et position dans la hiérarchie (chapitre, catégorie, sous-codes,
   codes voisins), pour l'orientation du codeur et le maillage interne. */

export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}
export const viewport: Viewport = { themeColor: "#16324f" };

const NIVEAU: Record<3 | 4 | 5, string> = {
  3: "Catégorie à 3 caractères",
  4: "Sous-catégorie à 4 caractères",
  5: "Extension française à 5 caractères (usage PMSI)",
};
const chapCourt = (c: string) => c.split(" — ")[0];
/** Convention dague-astérisque de la CIM-10 (une maladie, deux codes : étiologie et manifestation). */
const MARQUE = {
  "†": {
    titre: "Code dague (†) — étiologie",
    texte:
      "Ce code désigne la maladie causale (étiologie). Lorsqu'elle se manifeste dans un organe ou un appareil, la manifestation se code en complément avec le code astérisque (*) indiqué entre parenthèses.",
  },
  "*": {
    titre: "Code astérisque (*) — manifestation",
    texte:
      "Ce code décrit la manifestation d'une maladie classée ailleurs. Il ne s'emploie pas seul : il s'associe au code dague (†) de la maladie causale, indiqué entre parenthèses dans le libellé ou défini par la catégorie.",
  },
} as const;
const chapLib = (c: string) => c.split(" — ")[1] ?? c;

function trouve(slug: string): CodeCim | undefined {
  return getCim10().parCode.get(codeDepuisSlugCim(slug));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const c = trouve(code);
  if (!c) return {};
  const base = getCim10();
  const lib = c.label.length > 75 ? c.label.slice(0, 73).trimEnd() + "…" : c.label;
  const title = `${c.code}${c.marque ?? ""} : ${lib} — code CIM-10`;
  const t = termesCourants(c.label, 4);
  const description = `Code CIM-10 ${c.code} : ${c.label}.${t.length ? ` Aussi recherché : ${t.join(", ")}.` : ""} ${NIVEAU[c.niveau]}, ${chapCourt(base.chapitres[c.chap])} (${chapLib(base.chapitres[c.chap])}). Codes voisins et sous-codes, ${base.version}.`.slice(0, 300);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/aide-codage/cim-10/${slugCim(c.code)}` },
    keywords: [c.code, `code CIM-10 ${c.code}`, `CIM 10 ${c.code}`, ...termesCourants(c.label)],
    openGraph: { title, description, url: `https://preconia.fr/aide-codage/cim-10/${slugCim(c.code)}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

function ListeCodes({ codes }: { codes: CodeCim[] }) {
  return (
    <ul className="mt-3 divide-y divide-line-soft">
      {codes.map((v) => (
        <li key={v.code}>
          <Link href={`/aide-codage/cim-10/${slugCim(v.code)}`} className="flex items-start gap-3 py-2 hover:bg-[#e0f2fe]/40">
            <span className="w-[4.5rem] shrink-0 rounded bg-[#e0f2fe] px-1.5 py-0.5 text-center font-mono text-[12px] font-semibold text-[#0c4a6e]">
              {v.code}
              {v.marque}
            </span>
            <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink">{v.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function CodeCimPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = trouve(code);
  if (!c) notFound();
  if (code !== slugCim(c.code)) permanentRedirect(`/aide-codage/cim-10/${slugCim(c.code)}`);
  const base = getCim10();
  const chapitre = base.chapitres[c.chap];
  const p = parentCim(c.code, base.parCode);
  const parent = p ? base.parCode.get(p) : undefined;
  const gp = parent ? parentCim(parent.code, base.parCode) : null;
  const grandParent = gp ? base.parCode.get(gp) : undefined;
  const enfants = base.enfants.get(c.code) ?? [];
  const freres = p ? (base.enfants.get(p) ?? []).filter((x) => x.code !== c.code) : [];
  // catégorie : catégories voisines du même chapitre
  const cats = base.codes.filter((x) => x.niveau === 3 && x.chap === c.chap);
  const iCat = cats.findIndex((x) => x.code === c.code);
  const voisinsCat = c.niveau === 3 ? cats.slice(Math.max(0, iCat - 4), iCat + 5).filter((x) => x.code !== c.code) : [];
  const url = `https://preconia.fr/aide-codage/cim-10/${slugCim(c.code)}`;
  const termes = termesCourants(c.label);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        url,
        name: `${c.code} — ${c.label}`,
        inLanguage: "fr",
        isPartOf: { "@type": "WebSite", name: "PRECONIA", url: "https://preconia.fr" },
        audience: { "@type": "MedicalAudience", audienceType: "Professionnels de santé" },
      },
      {
        "@type": "MedicalCode",
        codeValue: c.code,
        codingSystem: "ICD-10",
        name: c.label,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: "https://preconia.fr/preconia" },
          { "@type": "ListItem", position: 2, name: "Aide au codage", item: "https://preconia.fr/aide-codage" },
          { "@type": "ListItem", position: 3, name: "CIM-10", item: "https://preconia.fr/aide-codage/cim-10" },
          { "@type": "ListItem", position: 4, name: chapCourt(chapitre), item: `https://preconia.fr/aide-codage/cim-10/chapitre/${c.chap + 1}` },
          { "@type": "ListItem", position: 5, name: c.code, item: url },
        ],
      },
    ],
  };

  return (
    <div className="cc-page">
      <CodageHeader current="cim10" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <main className="relative z-10 mx-auto max-w-[880px] px-5 pb-20 pt-8">
        <CodageBreadcrumb parent={{ href: "/aide-codage/cim-10", label: "CIM-10" }} current={c.code} />
        <div className="cc-panel overflow-hidden">
          <div className="h-[3px] bg-gradient-to-r from-[#0c2740] via-[#1d4e7c] to-[#38bdf8]" />
          <div className="px-5 py-6 sm:px-7">
            <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0ea5e9]">
              Code CIM-10 · {NIVEAU[c.niveau]}
              {c.marque && ` · ${MARQUE[c.marque].titre}`}
            </div>
            <h1 className="mt-2 text-[24px] font-bold leading-tight tracking-tight text-[#0c2740] sm:text-[30px]">
              <span className="mr-3 font-mono">
                {c.code}
                {c.marque}
              </span>
              <span className="text-[19px] font-semibold sm:text-[22px]">{c.label}</span>
            </h1>
            <ActionsCode base="cim10" code={c.code} label={c.label} className="mt-4" />
            <dl className="mt-5 grid gap-2 text-[14px]">
              <div className="flex flex-wrap gap-x-2">
                <dt className="text-ink-soft">Chapitre :</dt>
                <dd>
                  <Link href={`/aide-codage/cim-10/chapitre/${c.chap + 1}`} className="font-semibold text-[#1d4e7c] underline underline-offset-2">
                    {chapitre}
                  </Link>
                </dd>
              </div>
              {grandParent && (
                <div className="flex flex-wrap gap-x-2">
                  <dt className="text-ink-soft">Catégorie :</dt>
                  <dd>
                    <Link href={`/aide-codage/cim-10/${slugCim(grandParent.code)}`} className="font-semibold text-[#1d4e7c] underline underline-offset-2">
                      {grandParent.code} — {grandParent.label}
                    </Link>
                  </dd>
                </div>
              )}
              {parent && (
                <div className="flex flex-wrap gap-x-2">
                  <dt className="text-ink-soft">{c.niveau === 5 ? "Sous-catégorie :" : "Catégorie :"}</dt>
                  <dd>
                    <Link href={`/aide-codage/cim-10/${slugCim(parent.code)}`} className="font-semibold text-[#1d4e7c] underline underline-offset-2">
                      {parent.code} — {parent.label}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
            {c.marque && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                <h2 className="text-[13px] font-semibold text-amber-900">{MARQUE[c.marque].titre}</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-amber-900/90">{MARQUE[c.marque].texte}</p>
              </div>
            )}
            {termes.length > 0 && (
              <div className="mt-5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1d4e7c]">Termes courants et synonymes</h2>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {termes.map((t) => (
                    <li key={t} className="rounded-full border border-[#38bdf8]/40 bg-[#e0f2fe]/60 px-3 py-1 text-[13px] text-[#0c2740]">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
              {base.version}. Les extensions à 5 caractères sont propres à la version française de la
              CIM-10 utilisée pour le PMSI ; vérifiez les règles de codage du guide méthodologique de l&apos;ATIH.
            </p>
          </div>
        </div>

        {/fauteuil roulant/i.test(c.label) && c.code.startsWith("Z") && <LienPrescriptionVph theme="navy" />}

        {enfants.length > 0 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Codes plus précis ({enfants.length})</h2>
            <ListeCodes codes={enfants} />
          </CarteNavy>
        )}
        {freres.length > 0 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Codes voisins de la même {c.niveau === 5 ? "sous-catégorie" : "catégorie"}</h2>
            <ListeCodes codes={freres} />
          </CarteNavy>
        )}
        {voisinsCat.length > 0 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Catégories voisines</h2>
            <ListeCodes codes={voisinsCat} />
          </CarteNavy>
        )}

        <div className="mt-6 flex flex-wrap justify-between gap-3 text-[13px]">
          <Link href={`/aide-codage/cim-10/chapitre/${c.chap + 1}`} className="font-semibold text-[#1d4e7c] hover:underline">
            ← Toutes les catégories ({chapCourt(chapitre)})
          </Link>
          <Link href="/aide-codage/cim-10" className="cc-btn rounded-xl px-4 py-2 font-semibold text-white">
            Rechercher un autre code CIM-10
          </Link>
        </div>
        <CodageGuideFooter source="ATIH, CIM-10-FR 2026 à usage PMSI" />
      </main>
    </div>
  );
}
