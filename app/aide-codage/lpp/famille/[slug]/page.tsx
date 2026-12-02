import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarteNavy, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { CopieCodes } from "@/components/preconia/CopieCodes";
import { FilLpp, LigneCode, codesDeFamille, filLpp, lppJsonLd, statsCodes } from "@/components/preconia/LppChrome";
import {
  CHIFFRES_ROMAINS,
  aSaPage,
  eur,
  famillePubliee,
  fabricantsDetailles,
  hrefFamille,
  hrefTitre,
  titreFamille,
  type ArbreLpp,
  type CodeLpp,
  type FamilleLpp,
} from "@/lib/lppArbre";
import { dateFr, getLpp } from "@/lib/lppData";

/* Une page par famille de la LPP (chapitre, section, sous-section — voir lib/lppArbre.ts) :
   codes en vigueur dans l'ordre officiel, désignation, tarif, accord préalable, déclinaisons par
   fabricant ; sous-familles, familles voisines et questions fréquentes calculées sur la base. */

export const dynamicParams = false;
export function generateStaticParams() {
  return [...getLpp().parSlug.keys()].map((slug) => ({ slug }));
}
export const viewport: Viewport = { themeColor: "#16324f" };

/** Comparaison d'intitulés sans casse, accents ni ponctuation. */
const normaliser = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();

/** « Orthèses plantaires » → « orthèses plantaires » ; garde les sigles (« RBEU : … »). */
const minuscule = (t: string) => (/^[A-Z0-9]{2,}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

/** Familles publiées les plus proches sous une famille (en traversant les nœuds sans page). */
function sousFamilles(arbre: ArbreLpp, fam: FamilleLpp): FamilleLpp[] {
  const out: FamilleLpp[] = [];
  for (const e of fam.enfants) {
    const f = arbre.familles.get(e);
    if (!f) continue;
    if (f.page) out.push(f);
    else out.push(...sousFamilles(arbre, f));
  }
  return out;
}

function resume(arbre: ArbreLpp, fam: FamilleLpp) {
  const s = statsCodes(codesDeFamille(arbre, fam.path));
  const titre = Number(fam.path.split(".")[0]);
  const fourchette = s.min != null && s.max != null ? (s.min === s.max ? `tarif ${eur(s.min)}` : `tarifs de ${eur(s.min)} à ${eur(s.max)}`) : "tarifs sur devis";
  return {
    s,
    titre,
    description: `${fam.titre} : ${s.total.toLocaleString("fr-FR")} code${s.total > 1 ? "s" : ""} LPP en vigueur (Titre ${CHIFFRES_ROMAINS[titre]}) — désignations officielles, ${fourchette}${s.ap ? `, ${s.ap} soumis à accord préalable` : ""}. Copie du code en un clic.`,
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const arbre = getLpp();
  const fam = arbre.parSlug.get(slug);
  if (!fam) return {};
  const { description } = resume(arbre, fam);
  const title = `${fam.titre} : codes LPP et tarifs`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: hrefFamille(fam) },
    keywords: [`code LPP ${minuscule(fam.titre)}`, `LPP ${minuscule(fam.titre)}`, "code LPP", "tarif LPP"],
    openGraph: { title, description, url: `https://preconia.fr${hrefFamille(fam)}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

export default async function FamilleLppPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const arbre = getLpp();
  const fam = arbre.parSlug.get(slug);
  if (!fam) notFound();
  const { s, titre, description } = resume(arbre, fam);
  const hote = `famille:${fam.path}`;
  const detailles = fabricantsDetailles(arbre, hote);
  // codes présentés ici, plus les codes du Titre IV qui ont leur propre page (listés avec un lien)
  const surPage = arbre.codes.filter((c) => c.hote === hote || (aSaPage(c) && famillePubliee(arbre, c.fam)?.path === fam.path));
  // codes affichés en ligne : principaux, et codes fabricant dont le générique n'est pas sur la page
  // (ceux dont il l'est sont regroupés sous lui, ou seulement comptés si la page est trop lourde)
  const ici = new Set(surPage.map((c) => c.code));
  const lignes = surPage.filter((c) => !c.gen || !ici.has(c.gen));
  const groupes = new Map<string, CodeLpp[]>();
  for (const c of lignes) groupes.set(c.fam, [...(groupes.get(c.fam) ?? []), c]);
  const variantes = (c: CodeLpp) => (arbre.fabricants.get(c.code) ?? []).filter((v) => v.hote === hote);
  const sous = sousFamilles(arbre, fam);
  const parent = fam.parent ? arbre.familles.get(fam.parent) : undefined;
  const voisines = parent ? sousFamilles(arbre, parent).filter((f) => f.path !== fam.path) : [];
  const etapes = filLpp(arbre, fam.parent, titre);
  const url = `https://preconia.fr${hrefFamille(fam)}`;
  const nomMin = minuscule(fam.titre);
  const exemples = surPage.filter((c) => !c.gen).slice(0, 3);
  const faq = [
    {
      q: `Quel code LPP choisir pour « ${nomMin} » ?`,
      a: `La LPP compte ${s.total.toLocaleString("fr-FR")} code${s.total > 1 ? "s" : ""} en vigueur dans cette famille${
        exemples.length ? `, par exemple ${exemples.map((c) => `${c.code} (${c.label.toLowerCase()})`).join(", ")}` : ""
      }. Retenez le code dont la désignation correspond exactement au produit délivré ; lorsqu'un produit a reçu un code individuel de fabricant, c'est ce code qui est porté sur la facture.`,
    },
    {
      q: `Faut-il un accord préalable ?`,
      a: s.ap
        ? `Oui pour ${s.ap} des ${s.total} codes (signalés « accord préalable ») : leur prise en charge est subordonnée à l'entente préalable de l'Assurance maladie. Les autres codes de la famille n'en requièrent pas.`
        : `Non : aucun code de cette famille n'est soumis à entente préalable dans la base LPP en vigueur.`,
    },
    {
      q: `Quels sont les tarifs ?`,
      a:
        s.min != null && s.max != null
          ? `Les tarifs de responsabilité vont de ${eur(s.min)} à ${eur(s.max)} selon le code${s.devis ? ` ; ${s.devis} code${s.devis > 1 ? "s sont" : " est"} pris en charge sur devis` : ""}. Ils servent de base au remboursement ; seule la base officielle de l'Assurance maladie fait foi.`
          : `Les codes de cette famille sont pris en charge sur devis.`,
    },
  ];

  return (
    <div className="cc-page">
      <CodageHeader current="lpp" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(lppJsonLd({ url, name: `${fam.titre} : codes LPP`, description, etapes, courant: fam.titre, faq })),
        }}
      />
      <main className="relative z-10 mx-auto max-w-[980px] px-5 pb-20 pt-8">
        <FilLpp etapes={etapes} courant={fam.titre} />
        <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0ea5e9]">
          Codes LPP · Titre {CHIFFRES_ROMAINS[titre]}
          {parent && parent.depth >= 2 ? ` · ${parent.titre}` : ""}
        </div>
        <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight text-[#0c2740] sm:text-[32px]">{fam.titre}</h1>
        <p className="mt-3 max-w-[75ch] text-[14.5px] leading-relaxed text-ink-soft">
          <b className="text-ink">
            {s.total.toLocaleString("fr-FR")} code{s.total > 1 ? "s" : ""} LPP en vigueur
          </b>{" "}
          au {dateFr(arbre.enVigueurAu)}
          {s.fabricant > 0 && (
            <>
              {" "}: {s.principaux.toLocaleString("fr-FR")} code{s.principaux > 1 ? "s" : ""} de référence et{" "}
              {s.fabricant.toLocaleString("fr-FR")} code{s.fabricant > 1 ? "s" : ""} propre{s.fabricant > 1 ? "s" : ""} à un fabricant
            </>
          )}
          .{" "}
          {s.min != null && s.max != null && (
            <>
              Tarifs de responsabilité{" "}
              {s.min === s.max ? (
                <>de {eur(s.min)}</>
              ) : (
                <>
                  de {eur(s.min)} à {eur(s.max)}
                </>
              )}
              {s.devis > 0 && <> ; {s.devis} sur devis</>}.{" "}
            </>
          )}
          {s.ap > 0 ? (
            <>
              <b className="text-ink">{s.ap}</b>{" "}code{s.ap > 1 ? "s" : ""} soumis à accord préalable.
            </>
          ) : (
            <>Aucun accord préalable.</>
          )}{" "}
          {normaliser(fam.officiel) !== normaliser(fam.titre) && (
            <>
              Intitulé officiel : <span className="text-[12.5px] uppercase tracking-wide">{fam.officiel}</span>.
            </>
          )}
        </p>

        {sous.length > 0 && (
          <section className="mt-6">
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Sous-familles</h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {sous.map((f) => {
                const st = statsCodes(codesDeFamille(arbre, f.path));
                return (
                  <li key={f.path}>
                    <Link
                      href={hrefFamille(f)}
                      className="group flex h-full flex-col rounded-xl border border-[#1d4e7c]/20 bg-white/75 px-4 py-3 transition-colors hover:border-[#0ea5e9]"
                    >
                      <span className="text-[14px] font-semibold leading-snug text-ink group-hover:text-[#0c2740]">
                        {f.titre} <span className="text-[#0ea5e9]">→</span>
                      </span>
                      <span className="mt-1 text-[12px] text-ink-soft">
                        {st.total.toLocaleString("fr-FR")} code{st.total > 1 ? "s" : ""}
                        {st.min != null && st.max != null && (st.min === st.max ? ` · ${eur(st.min)}` : ` · ${eur(st.min)} à ${eur(st.max)}`)}
                        {st.ap > 0 ? ` · ${st.ap} avec accord préalable` : ""}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {lignes.length > 0 && (
          <CarteNavy>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-[#0c2740]">
                {sous.length ? "Autres codes de la famille" : "Codes de la famille"}
              </h2>
              <span className="text-[11.5px] text-ink-soft">Cliquez un code pour le copier · tarif de responsabilité</span>
            </div>
            {!detailles && (
              <p className="mt-2 rounded-lg bg-[#f0f9ff] px-3 py-2 text-[12.5px] leading-relaxed text-ink-soft">
                Famille très fournie : les {s.fabricant.toLocaleString("fr-FR")} codes propres à un fabricant ne sont pas détaillés ici.
                Retrouvez-les par marque dans le{" "}
                <Link href="/aide-codage/lpp" className="font-semibold text-[#1d4e7c] underline underline-offset-2">
                  moteur de recherche LPP
                </Link>
                .
              </p>
            )}
            <CopieCodes>
              {[...groupes].map(([path, codes]) => (
                <div key={path} className="mt-3">
                  {path !== fam.path && (
                    <h3 className="mt-4 border-b border-line-soft pb-1 text-[13px] font-semibold text-[#1d4e7c]">
                      {titreFamille(path, arbre.familles.get(path)?.officiel ?? "")}
                    </h3>
                  )}
                  <ul className="divide-y divide-line-soft">
                    {codes.map((c) => (
                      <LigneCode
                        key={c.code}
                        c={c}
                        arbre={arbre}
                        variantes={detailles ? variantes(c) : undefined}
                        nbVariantes={(arbre.fabricants.get(c.code) ?? []).length}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </CopieCodes>
          </CarteNavy>
        )}

        <CarteNavy>
          <h2 className="text-[15px] font-semibold text-[#0c2740]">Questions fréquentes</h2>
          <div className="mt-2 divide-y divide-line-soft">
            {faq.map((f) => (
              <details key={f.q} className="group py-2.5">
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

        {voisines.length > 0 && (
          <nav aria-label="Familles voisines" className="mt-6">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1d4e7c]">
              {parent && parent.depth >= 2 ? `Dans « ${parent.titre} »` : `Dans le Titre ${CHIFFRES_ROMAINS[titre]}`}
            </h2>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {voisines.map((f) => (
                <li key={f.path}>
                  <Link
                    href={hrefFamille(f)}
                    className="inline-block rounded-lg bg-white/80 px-2.5 py-1 text-[12.5px] text-[#0c2740] ring-1 ring-[#1d4e7c]/15 hover:bg-[#e0f2fe]"
                  >
                    {f.titre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="mt-6 flex flex-wrap justify-between gap-3 text-[13px]">
          <Link href={parent && parent.page ? hrefFamille(parent) : hrefTitre(titre)} className="font-semibold text-[#1d4e7c] hover:underline">
            ← {parent && parent.page ? parent.titre : `Titre ${CHIFFRES_ROMAINS[titre]} de la LPP`}
          </Link>
          <Link href="/aide-codage/lpp" className="cc-btn rounded-xl px-4 py-2 font-semibold text-white">
            Rechercher un code LPP
          </Link>
        </div>
        <CodageGuideFooter source={`${arbre.version}, Assurance maladie ; tarifs indicatifs`} />
      </main>
    </div>
  );
}
