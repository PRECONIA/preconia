import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarteNavy, CodageGuideFooter, CodageHeader } from "@/components/preconia/CodageSeoChrome";
import { CopieCodes } from "@/components/preconia/CopieCodes";
import { FilLpp, LigneCode, codesDeFamille, lppJsonLd, statsCodes } from "@/components/preconia/LppChrome";
import { CHIFFRES_ROMAINS, aSaPage, eur, famillePubliee, hrefFamille, hrefTitre, type ArbreLpp, type FamilleLpp } from "@/lib/lppArbre";
import { TITRES_LPP } from "@/lib/lppFamilles";
import { dateFr, getLpp } from "@/lib/lppData";

/* Une page par titre de la LPP (5) : chapitres, sections et sous-sections avec leurs effectifs,
   liens vers les pages de famille — chemin d'exploration complet hub → titre → famille → code. */

export const dynamicParams = false;
export function generateStaticParams() {
  return [1, 2, 3, 4, 5].map((n) => ({ n: String(n) }));
}
export const viewport: Viewport = { themeColor: "#16324f" };

function enfants(arbre: ArbreLpp, f: FamilleLpp): FamilleLpp[] {
  return f.enfants.map((e) => arbre.familles.get(e)).filter((x): x is FamilleLpp => !!x && x.total > 0);
}

function Noeud({ f }: { f: FamilleLpp }) {
  const nb = f.total.toLocaleString("fr-FR");
  return f.page ? (
    <Link href={hrefFamille(f)} className="cc-ligne-famille">
      {f.titre}
      <small>{nb}</small>
    </Link>
  ) : (
    <span className="cc-ligne-famille">
      {f.titre}
      <small>{nb}</small>
    </span>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params;
  const arbre = getLpp();
  const fam = arbre.familles.get(n);
  if (!fam) return {};
  const title = `LPP Titre ${CHIFFRES_ROMAINS[Number(n)]} : ${TITRES_LPP[n] ?? fam.titre} — codes et tarifs`;
  const description = `Les ${fam.total.toLocaleString("fr-FR")} codes en vigueur du Titre ${CHIFFRES_ROMAINS[Number(n)]} de la LPP (${(
    TITRES_LPP[n] ?? fam.titre
  ).toLowerCase()}), classés par chapitre et section : désignations officielles, tarifs, accord préalable.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: hrefTitre(Number(n)) },
    openGraph: { title, description, url: `https://preconia.fr${hrefTitre(Number(n))}`, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
  };
}

export default async function TitreLppPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const arbre = getLpp();
  const fam = arbre.familles.get(n);
  if (!fam) notFound();
  const t = Number(n);
  const s = statsCodes(codesDeFamille(arbre, n));
  const chapitres = enfants(arbre, fam);
  // codes sans famille publiée : présentés ici (ceux du Titre IV qui ont leur fiche y sont liés)
  const orphelins = arbre.codes.filter(
    (c) => c.hote === `titre:${t}` || (c.titre === t && aSaPage(c) && !famillePubliee(arbre, c.fam)),
  );
  const nom = TITRES_LPP[n] ?? fam.titre;
  const url = `https://preconia.fr${hrefTitre(t)}`;
  const etapes = [
    { href: "/aide-codage", label: "Aide au codage" },
    { href: "/aide-codage/lpp", label: "LPP" },
  ];

  return (
    <div className="cc-page">
      <CodageHeader current="lpp" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            lppJsonLd({ url, name: `LPP Titre ${CHIFFRES_ROMAINS[t]} — ${nom}`, description: nom, etapes, courant: `Titre ${CHIFFRES_ROMAINS[t]}` }),
          ),
        }}
      />
      <main className="relative z-10 mx-auto max-w-[980px] px-5 pb-20 pt-8">
        <FilLpp etapes={etapes} courant={`Titre ${CHIFFRES_ROMAINS[t]}`} />
        <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0ea5e9]">Liste des produits et prestations</div>
        <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight text-[#0c2740] sm:text-[32px]">
          LPP Titre {CHIFFRES_ROMAINS[t]} : {nom}
        </h1>
        <p className="mt-3 max-w-[75ch] text-[14.5px] leading-relaxed text-ink-soft">
          <b className="text-ink">{s.total.toLocaleString("fr-FR")} codes en vigueur</b>{" "}au {dateFr(arbre.enVigueurAu)}
          {s.fabricant > 0 && (
            <>
              {" "}— {s.principaux.toLocaleString("fr-FR")} codes de référence et {s.fabricant.toLocaleString("fr-FR")} codes propres à un
              fabricant
            </>
          )}
          {s.ap > 0 && <>, dont {s.ap.toLocaleString("fr-FR")} soumis à accord préalable</>}. Choisissez une famille pour voir ses codes,
          leurs désignations officielles et leurs tarifs.
        </p>

        {t === 4 && (
          <div className="mt-5 rounded-2xl border border-petrol/25 bg-white/80 px-5 py-4 text-[13.5px] leading-relaxed text-ink">
            <b>Fauteuils roulants et VPH.</b> Depuis l&apos;arrêté du 6 février 2025, les VPH relèvent d&apos;une nomenclature rénovée :
            catégories (FRM, FRE, FREP…), classes, prescripteurs habilités, adjonctions, forfaits de mise à disposition, location et VPH
            remis en bon état d&apos;usage. Chaque code de référence a sa fiche, enrichie des données de préconisation de PRECONIA. Le
            01/12/2026, 681 codes de l&apos;ancienne nomenclature sont arrivés à échéance ; seuls quelques-uns restent inscrits (rubriques
            « ancienne nomenclature » ci-dessous).{" "}
            <Link href="/preconia" className="font-semibold text-petrol underline underline-offset-2">
              Préconiser un VPH avec PRECONIA →
            </Link>
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {chapitres.map((c) => {
            const st = statsCodes(codesDeFamille(arbre, c.path));
            return (
              <section key={c.path} className="cc-panel overflow-hidden">
                <div className="h-[3px] bg-gradient-to-r from-[#1d4e7c] to-[#0ea5e9]" />
                <div className="px-5 py-4">
                  <h2 className="text-[16.5px] font-semibold leading-snug">
                    {c.page ? (
                      <Link href={hrefFamille(c)} className="text-[#0c2740] underline-offset-2 hover:underline">
                        {c.titre} <span className="text-[#0ea5e9]">→</span>
                      </Link>
                    ) : (
                      <span className="text-[#0c2740]">{c.titre}</span>
                    )}
                  </h2>
                  <p className="mt-1 text-[12px] text-ink-soft">
                    {st.total.toLocaleString("fr-FR")} code{st.total > 1 ? "s" : ""}
                    {st.min != null && st.max != null && (st.min === st.max ? ` · ${eur(st.min)}` : ` · ${eur(st.min)} à ${eur(st.max)}`)}
                  </p>
                  {enfants(arbre, c).length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {enfants(arbre, c).map((s3) => (
                        <li key={s3.path}>
                          <Noeud f={s3} />
                          {enfants(arbre, s3).some((s4) => s4.page) && (
                            <ul className="ml-3 mt-1 space-y-0.5 border-l-2 border-[#bae6fd] pl-2.5 text-[13px] leading-snug">
                              {enfants(arbre, s3).map((s4) => (
                                <li key={s4.path}>
                                  {s4.page ? (
                                    <Link href={hrefFamille(s4)} className="font-medium text-[#1d4e7c] underline-offset-2 hover:underline">
                                      {s4.titre}
                                    </Link>
                                  ) : (
                                    <span className="text-ink">{s4.titre}</span>
                                  )}
                                  <span className="text-ink-soft"> · {s4.total.toLocaleString("fr-FR")}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {orphelins.length > 0 && (
          <CarteNavy>
            <h2 className="text-[15px] font-semibold text-[#0c2740]">Autres codes du Titre {CHIFFRES_ROMAINS[t]}</h2>
            <p className="mt-1 text-[12.5px] text-ink-soft">Codes isolés dans leur rubrique (moins de trois codes en vigueur).</p>
            <CopieCodes>
              <ul className="mt-2 divide-y divide-line-soft">
                {orphelins.map((c) => (
                  <LigneCode key={c.code} c={c} arbre={arbre} nbVariantes={(arbre.fabricants.get(c.code) ?? []).length} />
                ))}
              </ul>
            </CopieCodes>
          </CarteNavy>
        )}

        <nav aria-label="Titres de la LPP" className="mt-6 flex flex-wrap gap-1.5">
          {[1, 2, 3, 4, 5].map((k) => (
            <Link
              key={k}
              href={hrefTitre(k)}
              aria-current={k === t ? "page" : undefined}
              className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold ${
                k === t ? "bg-[#0c2740] text-white" : "bg-white/80 text-[#0c2740] ring-1 ring-[#1d4e7c]/15 hover:bg-[#e0f2fe]"
              }`}
            >
              Titre {CHIFFRES_ROMAINS[k]}
            </Link>
          ))}
          <Link href="/aide-codage/lpp" className="cc-btn ml-auto rounded-xl px-4 py-1.5 text-[13px] font-semibold text-white">
            Rechercher un code LPP
          </Link>
        </nav>
        <CodageGuideFooter source={`${arbre.version}, Assurance maladie ; tarifs indicatifs`} />
      </main>
    </div>
  );
}
