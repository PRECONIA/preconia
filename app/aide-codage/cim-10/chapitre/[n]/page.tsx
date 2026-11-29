import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarteNavy, CodageBreadcrumb, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { getCim10, slugCim } from "@/lib/codesData";

/* Une page par chapitre de la CIM-10 (22) : toutes les catégories à 3 caractères du chapitre,
   chacune reliée à sa fiche (qui liste ses sous-codes) — chemin d'exploration complet. */

export const dynamicParams = false;
export function generateStaticParams() {
  return getCim10().chapitres.map((_, i) => ({ n: String(i + 1) }));
}
export const viewport: Viewport = { themeColor: "#16324f" };

const chapCourt = (c: string) => c.split(" — ")[0];
const chapLib = (c: string) => c.split(" — ")[1] ?? c;

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params;
  const base = getCim10();
  const chap = base.chapitres[Number(n) - 1];
  if (!chap) return {};
  const nb = base.codes.filter((c) => c.chap === Number(n) - 1).length;
  const title = `CIM-10, ${chapCourt(chap)} — ${chapLib(chap)}`;
  const description = `${chapCourt(chap)} de la CIM-10-FR 2026 (${chapLib(chap)}) : ${nb} codes, catégories et sous-codes, avec une fiche par code.`;
  return {
    title: { absolute: title.length > 95 ? title.slice(0, 93) + "…" : title },
    description,
    alternates: { canonical: `/aide-codage/cim-10/chapitre/${n}` },
    openGraph: { title, description, url: `https://preconia.fr/aide-codage/cim-10/chapitre/${n}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

export default async function ChapitreCimPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const base = getCim10();
  const i = Number(n) - 1;
  const chap = base.chapitres[i];
  if (!chap) notFound();
  const cats = base.codes.filter((c) => c.chap === i && c.niveau === 3);
  const nb = base.codes.filter((c) => c.chap === i).length;
  return (
    <div className="cc-page">
      <CodageHeader current="cim10" />
      <main className="relative z-10 mx-auto max-w-[980px] px-5 pb-20 pt-8">
        <CodageBreadcrumb parent={{ href: "/aide-codage/cim-10", label: "CIM-10" }} current={chapCourt(chap)} />
        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-[#0c2740] sm:text-[32px]">{chap}</h1>
        <p className="mt-2 text-[14px] text-ink-soft">
          {cats.length} catégories, {nb} codes au total · {base.version} · cliquez une catégorie pour ses sous-codes.
        </p>
        <nav aria-label="Chapitres CIM-10" className="mt-4 flex flex-wrap gap-1.5">
          {base.chapitres.map((c, k) => (
            <Link
              key={k}
              href={`/aide-codage/cim-10/chapitre/${k + 1}`}
              title={c}
              aria-current={k === i ? "page" : undefined}
              className={`rounded-lg px-2.5 py-1 font-mono text-[12px] font-semibold ${
                k === i ? "bg-[#0c2740] text-white" : "bg-white/80 text-[#0c2740] ring-1 ring-[#1d4e7c]/15 hover:bg-[#e0f2fe]"
              }`}
            >
              {chapCourt(c).replace("Chapitre ", "")}
            </Link>
          ))}
        </nav>
        <CarteNavy>
          <ul className="divide-y divide-line-soft">
            {cats.map((c) => {
              const nbEnfants = base.enfants.get(c.code)?.length ?? 0;
              return (
                <li key={c.code}>
                  <Link href={`/aide-codage/cim-10/${slugCim(c.code)}`} className="flex items-start gap-3 py-1.5 hover:bg-[#e0f2fe]/40">
                    <span className="w-12 shrink-0 rounded bg-[#e0f2fe] px-1.5 py-0.5 text-center font-mono text-[12px] font-semibold text-[#0c4a6e]">
                      {c.code}
                      {c.marque}
                    </span>
                    <span className="min-w-0 flex-1 text-[13px] leading-snug text-ink">{c.label}</span>
                    {nbEnfants > 0 && <span className="shrink-0 text-[11.5px] text-ink-soft">{nbEnfants} sous-codes</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </CarteNavy>
        <CodageGuideFooter source="ATIH, CIM-10-FR 2026 à usage PMSI" />
      </main>
    </div>
  );
}
