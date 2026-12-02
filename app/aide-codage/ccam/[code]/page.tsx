import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ActionsCode } from "@/components/preconia/ActionsCode";
import { notFound, permanentRedirect } from "next/navigation";
import { CarteNavy, CodageBreadcrumb, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { getCcam, REGROUPEMENTS, slugCcam, type ActeCcam } from "@/lib/codesData";
import { termesCourants } from "@/lib/thesaurusMedical";

/* Une page par acte CCAM (8 261) : générée à la première visite puis mise en cache (aucune page
   au build). Contenu officiel (libellé, tarifs, accord préalable, regroupement, chapitre) et
   actes voisins de la même famille de code, pour l'orientation et le maillage interne. */

export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}
export const viewport: Viewport = { themeColor: "#16324f" };

const eur = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

function trouve(slug: string): ActeCcam | undefined {
  return getCcam().parCode.get(slug.toUpperCase());
}

function resume(a: ActeCcam): string {
  const tarif = a.npc ? "non pris en charge" : a.t1 != null ? `tarif secteur 1 ${eur(a.t1)}` : "tarif non communiqué";
  const t = termesCourants(a.label, 4);
  return `Code CCAM ${a.code} : ${a.label.charAt(0).toLowerCase() + a.label.slice(1)}. ${tarif[0].toUpperCase() + tarif.slice(1)}${a.ap ? ", accord préalable requis" : ""}.${t.length ? ` Aussi recherché : ${t.join(", ")}.` : ""} Copie du code en un clic, actes de la même famille.`;
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const a = trouve(code);
  if (!a) return {};
  // le libellé d'abord : c'est ce que l'on cherche (« infiltration genou ccam »)
  const lib = a.label.length > 62 ? a.label.slice(0, 61).trimEnd().replace(/[,;:([]$/, "") + "…" : a.label;
  const title = `${lib} : code CCAM ${a.code}`;
  const description = resume(a).slice(0, 300);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/aide-codage/ccam/${slugCcam(a.code)}` },
    keywords: [a.code, `code CCAM ${a.code}`, ...termesCourants(a.label)],
    openGraph: { title, description, url: `https://preconia.fr/aide-codage/ccam/${slugCcam(a.code)}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

export default async function ActeCcamPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const a = trouve(code);
  if (!a) notFound();
  if (code !== slugCcam(a.code)) permanentRedirect(`/aide-codage/ccam/${slugCcam(a.code)}`);
  const base = getCcam();
  const chapitre = base.chapitres[a.chap] ?? "";
  // actes voisins : même début de code (4 lettres), sinon 3 lettres
  const memes = (n: number) => base.actes.filter((x) => x.code !== a.code && x.code.startsWith(a.code.slice(0, n)));
  const voisins = (memes(4).length ? memes(4) : memes(3)).slice(0, 16);
  const url = `https://preconia.fr/aide-codage/ccam/${slugCcam(a.code)}`;
  const termes = termesCourants(a.label);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        url,
        name: `${a.label} : code CCAM ${a.code}`,
        description: resume(a),
        inLanguage: "fr",
        isPartOf: { "@type": "WebSite", name: "PRECONIA", url: "https://preconia.fr" },
        audience: { "@type": "MedicalAudience", audienceType: "Professionnels de santé" },
      },
      {
        "@type": "DefinedTerm",
        termCode: a.code,
        name: a.label,
        inDefinedTermSet: { "@type": "DefinedTermSet", name: "CCAM — Classification commune des actes médicaux", url: "https://preconia.fr/aide-codage/ccam" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: "https://preconia.fr/preconia" },
          { "@type": "ListItem", position: 2, name: "Aide au codage", item: "https://preconia.fr/aide-codage" },
          { "@type": "ListItem", position: 3, name: "CCAM", item: "https://preconia.fr/aide-codage/ccam" },
          { "@type": "ListItem", position: 4, name: `Chapitre ${a.chap + 1}`, item: `https://preconia.fr/aide-codage/ccam/chapitre/${a.chap + 1}` },
          { "@type": "ListItem", position: 5, name: a.code, item: url },
        ],
      },
    ],
  };

  return (
    <div className="cc-page">
      <CodageHeader current="ccam" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <main className="relative z-10 mx-auto max-w-[880px] px-5 pb-20 pt-8">
        <CodageBreadcrumb parent={{ href: "/aide-codage/ccam", label: "CCAM" }} current={a.code} />
        <div className="cc-panel overflow-hidden">
          <div className="h-[3px] bg-gradient-to-r from-[#0c2740] via-[#1d4e7c] to-[#38bdf8]" />
          <div className="px-5 py-6 sm:px-7">
            <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0ea5e9]">Code CCAM · {base.version}</div>
            <h1 className="mt-2 text-[24px] font-bold leading-tight tracking-tight text-[#0c2740] sm:text-[30px]">
              <span className="mr-3 font-mono">{a.code}</span>
              <span className="text-[19px] font-semibold sm:text-[22px]">{a.label}</span>
            </h1>
            <ActionsCode base="ccam" code={a.code} label={a.label} className="mt-4" />

            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-white/80 px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Tarif secteur 1</dt>
                <dd className="mt-1 font-mono text-[18px] font-semibold text-[#0c2740]">
                  {a.npc ? "Non pris en charge" : a.t1 != null ? eur(a.t1) : "—"}
                </dd>
              </div>
              <div className="rounded-xl border border-line bg-white/80 px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Tarif hors secteur 1</dt>
                <dd className="mt-1 font-mono text-[18px] font-semibold text-[#0c2740]">
                  {a.npc ? "Non pris en charge" : a.t2 != null ? eur(a.t2) : "—"}
                </dd>
              </div>
              <div className="rounded-xl border border-line bg-white/80 px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Accord préalable</dt>
                <dd className={`mt-1 text-[15px] font-semibold ${a.ap ? "text-amber" : "text-ink"}`}>{a.ap ? "Requis" : "Non requis"}</dd>
              </div>
              <div className="rounded-xl border border-line bg-white/80 px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">Regroupement</dt>
                <dd className="mt-1 text-[15px] text-ink">
                  {a.regr ? (
                    <>
                      <span className="font-mono font-semibold">{a.regr}</span>
                      {REGROUPEMENTS[a.regr] && <span className="text-ink-soft"> · {REGROUPEMENTS[a.regr]}</span>}
                    </>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
            </dl>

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
            <p className="mt-5 text-[14px] leading-relaxed text-ink">
              Chapitre {a.chap + 1} de la CCAM :{" "}
              <Link href={`/aide-codage/ccam/chapitre/${a.chap + 1}`} className="font-semibold text-[#1d4e7c] underline underline-offset-2">
                {chapitre.charAt(0) + chapitre.slice(1).toLowerCase()}
              </Link>
              . Un code CCAM compte 7 caractères : 4 lettres décrivent l&apos;appareil et l&apos;organe, l&apos;action
              et la voie d&apos;abord ou la technique, puis 3 chiffres distinguent les actes d&apos;une même famille.
            </p>
          </div>
        </div>

        {voisins.length > 0 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">
              Actes de la même famille ({a.code.slice(0, voisins.some((v) => v.code.startsWith(a.code.slice(0, 4))) ? 4 : 3)}…)
            </h2>
            <ul className="mt-3 divide-y divide-line-soft">
              {voisins.map((v) => (
                <li key={v.code}>
                  <Link href={`/aide-codage/ccam/${slugCcam(v.code)}`} className="flex items-start gap-3 py-2 hover:bg-[#e0f2fe]/40">
                    <span className="shrink-0 rounded bg-[#e0f2fe] px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#0c4a6e]">{v.code}</span>
                    <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink">{v.label}</span>
                    <span className="shrink-0 font-mono text-[12.5px] text-ink-soft">{v.t1 != null ? eur(v.t1) : ""}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CarteNavy>
        )}

        <div className="mt-6 flex flex-wrap justify-between gap-3 text-[13px]">
          <Link href={`/aide-codage/ccam/chapitre/${a.chap + 1}`} className="font-semibold text-[#1d4e7c] hover:underline">
            ← Tous les actes du chapitre {a.chap + 1}
          </Link>
          <Link href="/aide-codage/ccam" className="cc-btn rounded-xl px-4 py-2 font-semibold text-white">
            Rechercher un autre acte CCAM
          </Link>
        </div>
        <CodageGuideFooter source={`${base.version}, Assurance maladie ; tarifs indicatifs`} />
      </main>
    </div>
  );
}
