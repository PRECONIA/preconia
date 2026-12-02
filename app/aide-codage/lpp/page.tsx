import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CodageEngineCard } from "@/components/preconia/CodageEngineCard";
import {
  CarteNavy,
  CodageBreadcrumb,
  CodageGuideFooter,
  CodageHeader,
  RelatedNavy,
  codageJsonLd,
} from "@/components/preconia/CodageSeoChrome";
import { codesDeFamille, statsCodes } from "@/components/preconia/LppChrome";
import { CHIFFRES_ROMAINS, hrefFamille, hrefTitre } from "@/lib/lppArbre";
import { TITRES_LPP } from "@/lib/lppFamilles";
import { dateFr, getLpp } from "@/lib/lppData";

const URL = "https://preconia.fr/aide-codage/lpp";
const TITLE = "Code LPP (LPPR) : recherche par code ou produit, tarifs et liste";
const NB = getLpp().codes.length.toLocaleString("fr-FR");
const AU = dateFr(getLpp().enVigueurAu);
const DESCRIPTION = `Trouvez un code LPP par code, produit ou marque : ${NB} codes en vigueur au ${AU} avec tarif et accord préalable, classés par titre et famille — pansements, orthèses, optique, aides auditives, fauteuils roulants.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/aide-codage/lpp" },
  keywords: [
    "code LPP",
    "codage LPP",
    "code LPPR",
    "base LPP",
    "liste LPP",
    "recherche code LPP",
    "liste des produits et prestations",
    "LPPR",
    "dispositif médical remboursable",
    "code LPP fauteuil roulant",
  ],
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
};
export const viewport: Viewport = { themeColor: "#16324f" };

const FAQ = [
  {
    q: "Qu'est-ce que la LPP ?",
    a: "La Liste des produits et prestations (article L. 165-1 du code de la sécurité sociale) recense les dispositifs médicaux, aides techniques et prestations associées pris en charge par l'Assurance maladie : pansements, orthèses et prothèses, optique, aides auditives, dispositifs implantables, véhicules pour handicapés physiques, etc.",
  },
  {
    q: "Code LPP ou code LPPR : quelle différence ?",
    a: "Aucune : LPPR (liste des produits et prestations remboursables) et LPP désignent la même liste. Chaque produit ou prestation y est identifié par un code à 7 chiffres, celui qui figure sur l'ordonnance de délivrance et sur la facture.",
  },
  {
    q: "Comment est organisée la LPP ?",
    a: "En cinq titres : le Titre I couvre les dispositifs médicaux pour traitements à domicile, l'aide à la vie, la nutrition et les pansements ; le Titre II les orthèses et prothèses externes (dont l'optique et les aides auditives) ; le Titre III les dispositifs médicaux implantables et greffons ; le Titre IV les véhicules pour handicapés physiques (fauteuils roulants) ; le Titre V d'autres dispositifs invasifs. Chaque titre se divise en chapitres, sections et sous-sections : ce sont les familles proposées ci-dessous.",
  },
  {
    q: "Qu'est-ce qu'un code fabricant ?",
    a: "Les produits décrits par une ligne générique de la LPP reçoivent un code individuel par fabricant (ou par distributeur) : un même fauteuil roulant manuel modulaire a ainsi un code de référence et des dizaines de codes propres à chaque marque. C'est le code individuel qui est porté sur la facture ; le moteur et les pages de famille affichent les deux.",
  },
  {
    q: "Où trouver le tarif d'un code LPP ?",
    a: "Chaque résultat du moteur et chaque page de famille affichent le tarif de responsabilité en vigueur, issu de la base officielle de l'Assurance maladie (version indiquée sur la page), avec la mention de l'accord préalable et des prises en charge sur devis. Seule la base officielle fait foi.",
  },
  {
    q: "Quel lien entre LPP et prescription de fauteuil roulant ?",
    a: "Les fauteuils roulants relèvent du Titre IV de la LPP. Depuis l'arrêté du 6 février 2025, leur prise en charge obéit à une nomenclature rénovée : catégories de VPH, prescripteurs habilités, adjonctions et forfaits — c'est précisément ce que couvre l'outil PRECONIA de préconisation VPH, et chaque code de référence du Titre IV a sa fiche.",
  },
];

/* Familles les plus recherchées : raccourcis vers leurs pages. */
const RACCOURCIS = ["4.5", "4.9", "1.2.2.6", "1.2.1.1", "1.2.1.2", "1.2.2.4", "1.2.2.2", "2.1.3", "2.1.6", "2.1.7", "2.3.7", "2.2.5.1", "1.3.1.7", "1.3.2.1", "1.1.3.1", "1.1.1.1", "1.1.5.1", "2.7.2.1"];

export default function CodeLppPage() {
  return (
    <div className="cc-page">
      <CodageHeader current="lpp" />
      <main className="pg-cascade mx-auto max-w-[880px] px-5 pb-16 pt-6">
        <CodageBreadcrumb current="Code LPP" />
        <h1 className="text-[26px] font-bold leading-[1.15] tracking-tight text-[#0c2740] sm:text-[34px]">
          Code LPP : recherche et liste des produits remboursables
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-ink-soft">
          Le moteur ci-dessous indexe les <b className="text-ink">{NB} codes en vigueur</b>{" "}de la{" "}
          <b className="text-ink">Liste des produits et prestations</b>{" "}(LPP, ou LPPR) au {AU} : tapez un code à 7
          chiffres, une désignation ou une marque pour obtenir le code, son tarif et l&apos;accord préalable — du pansement à
          l&apos;optique, jusqu&apos;aux fauteuils roulants du Titre IV.
        </p>

        <CodageEngineCard
          className="mt-6"
          initial="lpp"
          title="Rechercher un code LPP"
          sub={`${NB} codes en vigueur au ${AU} (${getLpp().version.replace("LPP — base ", "base officielle ")}) — désignations officielles, tarifs, accord préalable, codes fabricant.`}
        />

        <section id="parcourir" className="mt-8 scroll-mt-28">
          <h2 className="text-lg font-semibold tracking-tight text-[#0c2740]">Parcourir la LPP par famille</h2>
          <p className="mt-1 max-w-[75ch] text-[13.5px] leading-relaxed text-ink-soft">
            Les codes classés selon l&apos;arborescence officielle : titre, chapitre, section. Chaque famille liste ses codes avec leurs
            tarifs et leurs déclinaisons par fabricant.
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {RACCOURCIS.map((p) => getLpp().familles.get(p))
              .filter((f) => f?.page)
              .map((f) => (
                <li key={f!.path}>
                  <Link
                    href={hrefFamille(f!)}
                    className="inline-block rounded-full bg-white/85 px-3 py-1 text-[12.5px] font-medium text-[#0c2740] ring-1 ring-[#1d4e7c]/15 transition-colors hover:bg-[#e0f2fe]"
                  >
                    {f!.titre}
                  </Link>
                </li>
              ))}
          </ul>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[1, 2, 3, 4, 5].map((t) => {
              const arbre = getLpp();
              const titre = arbre.familles.get(String(t))!;
              const st = statsCodes(codesDeFamille(arbre, String(t)));
              const chapitres = titre.enfants.map((e) => arbre.familles.get(e)!).filter((f) => f.total > 0);
              return (
                <div key={t} className="cc-panel overflow-hidden">
                  <div className="h-[3px] bg-gradient-to-r from-[#1d4e7c] to-[#0ea5e9]" />
                  <div className="px-5 py-4">
                    <h3 className="text-[15px] font-semibold leading-snug">
                      <Link href={hrefTitre(t)} className="text-[#0c2740] underline-offset-2 hover:underline">
                        Titre {CHIFFRES_ROMAINS[t]} — {TITRES_LPP[String(t)]} <span className="text-[#0ea5e9]">→</span>
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-[12px] text-ink-soft">{st.total.toLocaleString("fr-FR")} codes en vigueur</p>
                    <ul className="mt-2 space-y-0.5 text-[13px] leading-snug">
                      {chapitres.map((c) => (
                        <li key={c.path}>
                          {c.page ? (
                            <Link href={hrefFamille(c)} className="text-[#1d4e7c] underline-offset-2 hover:underline">
                              {c.titre}
                            </Link>
                          ) : (
                            <span className="text-ink">{c.titre}</span>
                          )}
                          <span className="text-ink-soft"> · {c.total.toLocaleString("fr-FR")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <CarteNavy>
          <h2 className="text-lg font-semibold tracking-tight text-[#0c2740]">
            La LPP, liste des dispositifs remboursables
          </h2>
          <p className="mt-2 text-justify text-sm leading-relaxed text-ink-soft hyphens-auto" lang="fr">
            Instituée par l&apos;article L. 165-1 du code de la sécurité sociale, la{" "}
            <b className="text-ink">Liste des produits et prestations</b>{" "}conditionne la prise en
            charge des dispositifs médicaux par l&apos;Assurance maladie : un produit n&apos;est
            remboursable que s&apos;il est inscrit sur la liste, sous un{" "}
            <b className="text-ink">code à 7 chiffres</b>{" "}assorti d&apos;une désignation, de
            conditions de prescription et d&apos;un tarif de responsabilité. Elle s&apos;organise
            en cinq titres, des dispositifs pour traitements à domicile (Titre I) aux orthèses et
            prothèses externes (Titre II), dispositifs implantables (Titre III), véhicules pour
            handicapés physiques (Titre IV) et autres dispositifs invasifs (Titre V).
          </p>
          <h3 className="mt-5 text-[15px] font-semibold text-[#0c2740]">
            Le Titre IV : fauteuils roulants et VPH
          </h3>
          <p className="mt-2 text-justify text-sm leading-relaxed text-ink-soft hyphens-auto" lang="fr">
            Le Titre IV regroupe les <b className="text-ink">véhicules pour handicapés
            physiques</b>{" "}: fauteuils roulants manuels, électriques et verticalisateurs, poussettes,
            bases roulantes, cycles et scooters, adjonctions, location et réparations. Depuis l&apos;arrêté du
            6 février 2025, la prise en charge des VPH obéit à une nomenclature entièrement rénovée :
            catégories et classes, prescripteurs habilités, évaluation, adjonctions et forfaits de
            prestations — par exemple le code{" "}
            <Link href="/aide-codage/lpp/4592457" className="font-mono text-[13px] text-[#1d4e7c] underline underline-offset-2">
              4592457
            </Link>
            , fauteuil roulant manuel modulaire (FRM). Chaque code de référence du Titre IV a sa fiche ; pour
            construire une prescription complète, l&apos;outil <b className="text-ink">PRECONIA</b>{" "}guide le
            prescripteur pas à pas jusqu&apos;à la fiche récapitulative.
          </p>
          <p className="mt-3 text-justify text-sm leading-relaxed text-ink-soft hyphens-auto" lang="fr">
            Les tarifs affichés sont les tarifs de responsabilité de la base officielle de l&apos;Assurance
            maladie ({getLpp().version.replace("LPP — base ", "")}), qui seule fait foi ; ils servent de base au
            remboursement, le prix de vente pouvant être plafonné par un prix limite de vente.
          </p>
        </CarteNavy>

        <CarteNavy>
          <h2 className="text-lg font-semibold tracking-tight text-[#0c2740]">
            Questions fréquentes — LPP
          </h2>
          <div className="mt-2 divide-y divide-line-soft">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-2.5">
                <summary className="cursor-pointer list-none text-sm font-semibold text-ink transition-colors hover:text-[#0c2740]">
                  <span className="mr-1.5 inline-block text-[#0ea5e9] transition-transform group-open:rotate-90">
                    ›
                  </span>
                  {f.q}
                </summary>
                <p className="mt-1.5 pl-4 text-justify text-[13.5px] leading-relaxed text-ink-soft" lang="fr">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </CarteNavy>

        <h2 className="mt-8 text-lg font-semibold tracking-tight text-[#0c2740]">
          Aller plus loin
        </h2>
        <RelatedNavy
          links={[
            {
              href: "/aide-codage/ccam",
              title: "Code CCAM",
              desc: "Les actes techniques médicaux : structure du code, tarifs secteur 1 et accord préalable.",
            },
            {
              href: "/aide-codage/cim-10",
              title: "Code CIM-10",
              desc: "Les diagnostics du PMSI : catégories, chapitres et recherche en langage courant.",
            },
            {
              href: "/aide-codage/ngap",
              title: "NGAP",
              desc: "Les actes cliniques et les lettres clés : recherche en texte intégral des 154 articles.",
            },
            {
              href: "/prescription-fauteuil-roulant",
              title: "Prescription d'un fauteuil roulant",
              desc: "Les VPH de la LPP : qui prescrit selon la catégorie, parcours d'essais, accord préalable et documents officiels à remplir.",
            },
            {
              href: "/aide-codage",
              title: "Aide au codage — le moteur complet",
              desc: "Les quatre nomenclatures réunies dans une seule recherche instantanée.",
            },
          ]}
        />
        <CodageGuideFooter source="LPP, Assurance maladie ; base tarifaire officielle seule opposable" />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            codageJsonLd({ url: URL, name: TITLE, description: DESCRIPTION, breadcrumb: "Code LPP", faq: FAQ }),
          ),
        }}
      />
    </div>
  );
}
