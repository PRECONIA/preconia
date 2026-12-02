import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ActionsCode } from "@/components/preconia/ActionsCode";
import { LienPrescriptionVph } from "@/components/preconia/LienPrescriptionVph";
import { notFound, permanentRedirect } from "next/navigation";
import { CarteNavy, CodageBreadcrumb, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { codeDepuisSlugCim, getCim10, MAJ_BASES, parentCim, slugCim, type CodeCim } from "@/lib/codesData";
import { termesCourants } from "@/lib/thesaurusMedical";

/* Une page par code CIM-10-FR (catégories, sous-catégories, extensions PMSI) : générée à la première visite puis mise en cache.
   Titre qui commence par le libellé (ce que l'on tape : « douleur thoracique cim 10 »), libellé
   officiel ATIH, bloc « Choisir le bon code » (toute la catégorie, code courant surligné),
   questions fréquentes calculées (sous-codes, règle des symptômes du chapitre XVIII, causes
   externes, convention dague-astérisque), signature et date de mise à jour de la base. */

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

/** « 2026-11-29 » → « 29/11/2026 ». */
const dateFr = (iso: string) => iso.split("-").reverse().join("/");
/** Libellé en minuscule initiale (« Douleur thoracique » → « douleur thoracique »), sigles gardés. */
const minuscule = (t: string) => (/^[A-Z0-9]{2,}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
/** Libellé abrégé pour un titre ou une liste. */
const court = (t: string, n: number) => {
  if (t.length <= n) return t;
  const x = t.slice(0, n - 1);
  const i = x.lastIndexOf(" ");
  return (i > n * 0.6 ? x.slice(0, i) : x).replace(/[\s,;:([-]+$/, "") + "…";
};

const CHAP_SYMPTOMES = 17; // chapitre XVIII (R00-R99)
const CHAP_CAUSES_EXTERNES = 19; // chapitre XX (V01-Y98)

/** Catégorie à 3 caractères d'un code (lui-même s'il en est une). */
function categorieDe(c: CodeCim): CodeCim {
  const base = getCim10();
  return base.parCode.get(c.code.split(".")[0]) ?? c;
}

/** Famille du code : la catégorie et tous ses descendants, dans l'ordre (au plus `max`). */
function famille(c: CodeCim, max = 40): CodeCim[] {
  const base = getCim10();
  const cat = categorieDe(c);
  const out: CodeCim[] = [cat];
  const ajoute = (code: string) => {
    for (const e of base.enfants.get(code) ?? []) {
      out.push(e);
      ajoute(e.code);
    }
  };
  ajoute(cat.code);
  if (out.length <= max) return out;
  // grande catégorie : la catégorie, les sous-catégories, et les extensions du code courant
  return out.filter((x) => x.niveau <= 4 || parentCim(x.code, base.parCode) === parentCim(c.code, base.parCode) || x.code === c.code).slice(0, max);
}

function faqCode(c: CodeCim) {
  const base = getCim10();
  const chap = base.chapitres[c.chap];
  const enfants = base.enfants.get(c.code) ?? [];
  const p = parentCim(c.code, base.parCode);
  const parent = p ? base.parCode.get(p) : undefined;
  const faq: { q: string; a: string }[] = [];
  let a = `Le code CIM-10 est ${c.code}${c.marque ?? ""} (« ${c.label} »), ${NIVEAU[c.niveau].charAt(0).toLowerCase() + NIVEAU[c.niveau].slice(1)} du ${chapCourt(chap).replace(/^Chapitre/, "chapitre")} (${minuscule(chapLib(chap))}).`;
  if (enfants.length)
    a += ` Il se précise en ${enfants.length} code${enfants.length > 1 ? "s" : ""} (${enfants
      .slice(0, 4)
      .map((e) => e.code)
      .join(", ")}${enfants.length > 4 ? "…" : ""}) : retenez le plus précis qui correspond à la situation.`;
  else if (parent) a += ` Il appartient à la ${c.niveau === 5 ? "sous-catégorie" : "catégorie"} ${parent.code} (${parent.label}).`;
  faq.push({ q: `Quel est le code CIM-10 de « ${minuscule(c.label)} » ?`, a });
  if (c.niveau === 3 && enfants.length)
    faq.push({
      q: `Peut-on utiliser le code ${c.code} seul ?`,
      a: `La catégorie ${c.code} est subdivisée : on code au niveau le plus précis disponible, c'est-à-dire l'une de ses ${enfants.length} sous-catégories (par exemple ${enfants[0].code}, ${minuscule(enfants[0].label)}), voire une extension à 5 caractères lorsque la version française en prévoit pour le PMSI.`,
    });
  if (c.chap === CHAP_SYMPTOMES)
    faq.push({
      q: `Quand coder un symptôme comme « ${minuscule(c.label)} » ?`,
      a: `Ce code relève du chapitre XVIII (symptômes, signes et résultats anormaux). Selon la CIM-10, ces codes s'emploient lorsqu'aucun diagnostic plus précis n'a pu être porté, pour un symptôme transitoire ou dont la cause n'a pu être établie, ou dans l'attente d'un diagnostic. Si une maladie expliquant le symptôme est diagnostiquée, c'est elle que l'on code. Pour le choix du diagnostic principal en PMSI, se reporter au guide méthodologique de l'ATIH.`,
    });
  if (c.chap === CHAP_CAUSES_EXTERNES)
    faq.push({
      q: `Le code ${c.code} s'utilise-t-il seul ?`,
      a: `Non : les codes du chapitre XX (causes externes de morbidité et de mortalité) décrivent les circonstances (chute, accident, agression…). Ils complètent le code de la lésion ou de l'affection elle-même, le plus souvent issu du chapitre XIX (lésions traumatiques, empoisonnements).`,
    });
  if (c.marque) faq.push({ q: `Comment utiliser un ${MARQUE[c.marque].titre.split(" — ")[0].toLowerCase()} ?`, a: MARQUE[c.marque].texte });
  return faq;
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const c = trouve(code);
  if (!c) return {};
  const base = getCim10();
  // le libellé d'abord : c'est ce que l'on tape (« douleur thoracique cim 10 »)
  const title = `${court(c.label, 62)} : code CIM-10 ${c.code}${c.marque ?? ""}`;
  const t = termesCourants(c.label, 3);
  const cat = categorieDe(c);
  const autres = famille(c, 12)
    .filter((x) => x.code !== c.code && x.code !== cat.code)
    .map((x) => `${x.code} ${minuscule(court(x.label, 38))}`);
  // description assemblée par morceaux entiers, sous 300 caractères (jamais coupée en plein mot)
  const morceaux = [
    `Code CIM-10 ${c.code} : ${minuscule(c.label)}.`,
    t.length ? `Aussi recherché : ${t.join(", ")}.` : "",
    autres.length
      ? `Autres codes ${cat.code} : ${autres.slice(0, 3).join(" ; ")}${autres.length > 3 ? (autres[2].endsWith("…") ? "" : "…") : autres[autres.length - 1].endsWith("…") ? "" : "."}`
      : "",
    `Copie du code en un clic, ${base.version}.`,
  ].filter(Boolean);
  let description = "";
  for (const m of morceaux) if ((description + " " + m).trim().length <= 300) description = (description + " " + m).trim();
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
  const fam = famille(c);
  const cat = categorieDe(c);
  const faq = faqCode(c);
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
        name: `${c.label} : code CIM-10 ${c.code}`,
        inLanguage: "fr",
        dateModified: MAJ_BASES.cim10,
        author: { "@type": "Person", name: "Dr Thomas Bredel", jobTitle: "Médecin de médecine physique et de réadaptation" },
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
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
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
            <p className="mt-5 border-t border-line-soft pt-3 text-[12px] leading-relaxed text-ink-soft">
              Libellé officiel : ATIH, {base.version} · base mise à jour le {dateFr(MAJ_BASES.cim10)} · outil conçu par le{" "}
              <b className="font-semibold text-ink">Dr Thomas Bredel</b>, médecin MPR. Les extensions à 5 caractères sont propres à
              la version française utilisée pour le PMSI ; vérifiez les règles du guide méthodologique de l&apos;ATIH.
            </p>
          </div>
        </div>

        {fam.length > 1 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Choisir le bon code</h2>
            <p className="mt-1 text-[13px] text-ink-soft">
              Les codes CIM-10 de la catégorie <span className="font-mono font-semibold text-ink">{cat.code}</span> —{" "}
              {cat.label}
              {fam.length >= 40 ? " (extrait)" : ""} :
            </p>
            <ul className="mt-3 divide-y divide-line-soft">
              {fam.map((v) => {
                const ici = v.code === c.code;
                return (
                  <li key={v.code} style={{ paddingLeft: `${(v.niveau - 3) * 1.25}rem` }}>
                    {ici ? (
                      <div aria-current="page" className="flex items-start gap-3 rounded-lg bg-[#e0f2fe]/70 px-1.5 py-2">
                        <span className="w-[4.5rem] shrink-0 rounded bg-[#0c2740] px-1.5 py-0.5 text-center font-mono text-[12px] font-semibold text-white">
                          {v.code}
                          {v.marque}
                        </span>
                        <span className="min-w-0 flex-1 text-[13.5px] font-semibold leading-snug text-[#0c2740]">{v.label}</span>
                        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-[#0ea5e9]">ce code</span>
                      </div>
                    ) : (
                      <Link href={`/aide-codage/cim-10/${slugCim(v.code)}`} className="flex items-start gap-3 px-1.5 py-2 hover:bg-[#e0f2fe]/40">
                        <span className="w-[4.5rem] shrink-0 rounded bg-[#e0f2fe] px-1.5 py-0.5 text-center font-mono text-[12px] font-semibold text-[#0c4a6e]">
                          {v.code}
                          {v.marque}
                        </span>
                        <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink">{v.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </CarteNavy>
        )}

        {/fauteuil roulant/i.test(c.label) && c.code.startsWith("Z") && <LienPrescriptionVph theme="navy" />}

        <CarteNavy>
          <h2 className="text-[15px] font-semibold text-[#0c2740]">Questions fréquentes</h2>
          <div className="mt-2 divide-y divide-line-soft">
            {faq.map((f, i) => (
              <details key={f.q} open={i === 0} className="group py-2.5">
                <summary className="cursor-pointer list-none text-sm font-semibold text-ink transition-colors hover:text-[#0c2740]">
                  <span className="mr-1.5 inline-block text-[#0ea5e9] transition-transform group-open:rotate-90">›</span>
                  {f.q}
                </summary>
                <p className="mt-1.5 pl-4 text-justify text-[13.5px] leading-relaxed text-ink-soft" lang="fr">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </CarteNavy>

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
