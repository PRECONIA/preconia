import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarteNavy, CodageBreadcrumb, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { getCcam, slugCcam } from "@/lib/codesData";

/* Une page par chapitre de la CCAM (19) : liste de tous les actes du chapitre avec un lien vers
   leur fiche — chemin d'exploration complet pour les moteurs (hub → chapitre → acte). */

export const dynamicParams = false;
export function generateStaticParams() {
  return getCcam().chapitres.map((_, i) => ({ n: String(i + 1) }));
}
export const viewport: Viewport = { themeColor: "#16324f" };

const eur = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const joli = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params;
  const base = getCcam();
  const i = Number(n) - 1;
  const chap = base.chapitres[i];
  if (!chap) return {};
  const nb = base.actes.filter((a) => a.chap === i).length;
  const title = `CCAM chapitre ${n} — ${joli(chap)} : ${nb} actes`;
  const description = `Liste des ${nb} actes CCAM du chapitre ${n} (${joli(chap)}) : code, libellé et tarif secteur 1, avec une fiche par acte.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/aide-codage/ccam/chapitre/${n}` },
    openGraph: { title, description, url: `https://preconia.fr/aide-codage/ccam/chapitre/${n}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

export default async function ChapitreCcamPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const base = getCcam();
  const i = Number(n) - 1;
  const chap = base.chapitres[i];
  if (!chap) notFound();
  const actes = base.actes.filter((a) => a.chap === i).sort((x, y) => x.code.localeCompare(y.code));
  return (
    <div className="cc-page">
      <CodageHeader current="ccam" />
      <main className="relative z-10 mx-auto max-w-[980px] px-5 pb-20 pt-8">
        <CodageBreadcrumb parent={{ href: "/aide-codage/ccam", label: "CCAM" }} current={`Chapitre ${n}`} />
        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-[#0c2740] sm:text-[32px]">
          CCAM — chapitre {n} : {joli(chap)}
        </h1>
        <p className="mt-2 text-[14px] text-ink-soft">
          {actes.length} actes · {base.version} · cliquez un acte pour sa fiche (tarifs, accord préalable, actes voisins).
        </p>
        <nav aria-label="Chapitres CCAM" className="mt-4 flex flex-wrap gap-1.5">
          {base.chapitres.map((c, k) => (
            <Link
              key={k}
              href={`/aide-codage/ccam/chapitre/${k + 1}`}
              title={joli(c)}
              aria-current={k === i ? "page" : undefined}
              className={`rounded-lg px-2.5 py-1 font-mono text-[12px] font-semibold ${
                k === i ? "bg-[#0c2740] text-white" : "bg-white/80 text-[#0c2740] ring-1 ring-[#1d4e7c]/15 hover:bg-[#e0f2fe]"
              }`}
            >
              {k + 1}
            </Link>
          ))}
        </nav>
        <CarteNavy>
          <ul className="divide-y divide-line-soft">
            {actes.map((a) => (
              <li key={a.code}>
                <Link href={`/aide-codage/ccam/${slugCcam(a.code)}`} className="flex items-start gap-3 py-1.5 hover:bg-[#e0f2fe]/40">
                  <span className="shrink-0 rounded bg-[#e0f2fe] px-1.5 py-0.5 font-mono text-[12px] font-semibold text-[#0c4a6e]">{a.code}</span>
                  <span className="min-w-0 flex-1 text-[13px] leading-snug text-ink">{a.label}</span>
                  <span className="shrink-0 font-mono text-[12px] text-ink-soft">{a.t1 != null ? eur(a.t1) : ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </CarteNavy>
        <CodageGuideFooter source={`${base.version}, Assurance maladie ; tarifs indicatifs`} />
      </main>
    </div>
  );
}
