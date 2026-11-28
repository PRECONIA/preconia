import type { Metadata, Viewport } from "next";
import Link from "next/link";
import {
  CarteCsar,
  CodeCsar,
  CSAR_URL,
  CsarBreadcrumb,
  CsarFooter,
  CsarHeader,
  csarJsonLd,
} from "@/components/csar/CsarChrome";
import { getCsar } from "@/lib/csarData";

/* Table de correspondance CSARR → CSAR complète (annexe 4 du guide ATIH), rendue côté serveur :
   chaque ancien code est une ligne indexable, reliée à la fiche de l'acte CSAR. */

const URL = `${CSAR_URL}/correspondance-csarr-csar`;
const TITLE = "Table de correspondance CSARR → CSAR : les 512 anciens codes et leur acte CSAR";
const DESCRIPTION =
  "Correspondance complète CSARR → CSAR (table d'aide au codage ATIH) : retrouvez pour chaque ancien code CSARR l'acte CSAR qui le remplace, les actes sans équivalent et les 9 actes CSAR nouveaux.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | PRECONIA` },
  description: DESCRIPTION,
  keywords: ["correspondance CSARR CSAR", "table de transcodage CSARR CSAR", "CSARR vers CSAR", "équivalence CSARR CSAR", "annexe 4 CSAR", "CSAR", "CSARR"],
  alternates: { canonical: "/aide-codage-csar/correspondance-csarr-csar" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#3b0764" };

export default function CorrespondancePage() {
  const base = getCsar();
  const familles = new Map<string, typeof base.csarr>();
  for (const c of base.csarr) {
    const f = c.code.slice(0, 3);
    familles.set(f, [...(familles.get(f) ?? []), c]);
  }
  const lettres = [...new Set([...familles.keys()].map((f) => f[0]))].sort();
  const ld = csarJsonLd({
    url: URL,
    name: TITLE,
    description: DESCRIPTION,
    crumbs: [
      { name: "Accueil", url: "https://preconia.fr/preconia" },
      { name: "Aide au codage CSAR", url: CSAR_URL },
      { name: "Correspondance CSARR → CSAR", url: URL },
    ],
  });

  return (
    <div className="cs-page">
      <CsarHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <main className="relative z-10 mx-auto max-w-[1080px] px-5 pb-24 pt-8">
        <CsarBreadcrumb
          items={[
            { href: "/preconia", label: "Accueil" },
            { href: "/aide-codage-csar", label: "Aide au codage CSAR" },
            { label: "Correspondance CSARR → CSAR" },
          ]}
        />
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-[#2e1065] sm:text-[36px]">
          Table de correspondance CSARR → CSAR
        </h1>
        <p className="mt-3 max-w-[75ch] text-[14.5px] leading-relaxed text-ink-soft">
          Les {base.csarr.length}{" "}codes du CSARR et l&apos;acte CSAR proposé par la table d&apos;aide au codage
          de l&apos;ATIH (annexe 4 du guide, {base.version}). Pour certains actes, un autre code CSAR peut
          mieux décrire l&apos;acte réalisé : vérifiez toujours le libellé et la description. Pour une
          liste de codes, utilisez le{" "}
          <Link href="/aide-codage-csar#transcodage" className="font-semibold text-[#5b21b6] underline underline-offset-2">
            transcodeur en lot
          </Link>
          .
        </p>

        <nav aria-label="Familles CSARR" className="mt-5 flex flex-wrap gap-1.5">
          {lettres.map((l) => (
            <a key={l} href={`#${l}`} className="rounded-lg bg-white/80 px-2.5 py-1 font-mono text-[12.5px] font-semibold text-[#2e1065] ring-1 ring-[#5b21b6]/15 hover:bg-[#2e1065] hover:text-white">
              {l}
            </a>
          ))}
          <a href="#nouveaux" className="rounded-lg bg-white/80 px-2.5 py-1 text-[12.5px] font-semibold text-[#4c1d95] ring-1 ring-[#7c3aed]/25">
            Actes nouveaux
          </a>
        </nav>

        {lettres.map((l) => (
          <CarteCsar key={l} id={l}>
            <h2 className="text-[15px] font-semibold text-[#2e1065]">Codes CSARR en {l}</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-[13px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-[0.12em] text-[#5b21b6]">
                    <th className="w-[90px] border-b border-line-soft px-2 py-2 font-semibold">CSARR</th>
                    <th className="border-b border-line-soft px-2 py-2 font-semibold">Libellé CSARR</th>
                    <th className="w-[80px] border-b border-line-soft px-2 py-2 font-semibold">CSAR</th>
                    <th className="border-b border-line-soft px-2 py-2 font-semibold">Acte CSAR</th>
                  </tr>
                </thead>
                <tbody>
                  {[...familles.entries()]
                    .filter(([f]) => f[0] === l)
                    .flatMap(([, codes]) => codes)
                    .map((c) => {
                      const a = c.csar ? base.byCode.get(c.csar) : null;
                      return (
                        <tr key={c.code} id={c.code.replace("+", "")} className="align-top">
                          <td className="border-b border-line-soft px-2 py-1.5 font-mono font-semibold text-[#334155]">{c.code}</td>
                          <td className="border-b border-line-soft px-2 py-1.5 text-ink-soft">{c.label}</td>
                          <td className="border-b border-line-soft px-2 py-1.5">
                            {a ? (
                              <Link href={`/aide-codage-csar/${a.slug}`}>
                                <CodeCsar code={a.code} className="hover:bg-[#ddd6fe]" />
                              </Link>
                            ) : (
                              <span className="rounded bg-amber-tint px-1.5 py-0.5 text-[11px] font-semibold text-amber">aucun</span>
                            )}
                          </td>
                          <td className="border-b border-line-soft px-2 py-1.5 text-ink">
                            {a ? a.label : "Sans équivalent : acte non retenu comme acte de réadaptation"}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </CarteCsar>
        ))}

        <CarteCsar id="nouveaux">
          <h2 className="text-[15px] font-semibold text-[#2e1065]">Les {base.nouveaux.length} actes CSAR sans antécédent CSARR</h2>
          <ul className="mt-3 grid gap-1 sm:grid-cols-2">
            {base.nouveaux.map((c) => {
              const a = base.byCode.get(c)!;
              return (
                <li key={c}>
                  <Link href={`/aide-codage-csar/${a.slug}`} className="flex items-start gap-2 rounded-lg px-1 py-1 hover:bg-[#f5f3ff]">
                    <CodeCsar code={c} />
                    <span className="text-[13px] leading-snug text-ink">{a.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </CarteCsar>
        <CsarFooter version={base.version} />
      </main>
    </div>
  );
}
