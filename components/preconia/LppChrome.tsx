/* Briques communes des pages LPP (titres, familles, codes du Titre IV) : fil d'Ariane à
   plusieurs niveaux, JSON-LD, ligne de code avec copie au clic, déclinaisons par fabricant.
   Rendu serveur ; la copie passe par le conteneur client CopieCodes (délégation). */

import Link from "next/link";
import {
  CHIFFRES_ROMAINS,
  aSaPage,
  famillePubliee,
  hrefFamille,
  hrefTitre,
  marqueFabricant,
  tarifTexte,
  type ArbreLpp,
  type CodeLpp,
  type FamilleLpp,
} from "@/lib/lppArbre";

const SITE = "https://preconia.fr";

export interface Etape {
  href: string;
  label: string;
}

/** Fil d'Ariane : Aide au codage / LPP / Titre … / familles… / page courante. */
export function filLpp(arbre: ArbreLpp, path: string | null, titre: number): Etape[] {
  const fil: Etape[] = [
    { href: "/aide-codage", label: "Aide au codage" },
    { href: "/aide-codage/lpp", label: "LPP" },
    { href: hrefTitre(titre), label: `Titre ${CHIFFRES_ROMAINS[titre]}` },
  ];
  const chaine: FamilleLpp[] = [];
  for (let p = path; p; p = arbre.familles.get(p)?.parent ?? null) {
    const f = arbre.familles.get(p);
    if (f && f.depth >= 2 && f.page) chaine.unshift(f);
  }
  for (const f of chaine) fil.push({ href: hrefFamille(f), label: f.titre });
  return fil;
}

export function FilLpp({ etapes, courant }: { etapes: Etape[]; courant: string }) {
  return (
    <nav aria-label="Fil d'Ariane" className="mb-4 text-[12px] leading-relaxed text-ink-soft">
      <Link href="/preconia" className="underline-offset-2 hover:text-[#0c2740] hover:underline">
        Accueil
      </Link>
      {etapes.map((e) => (
        <span key={e.href}>
          <span className="mx-1.5 text-ink-soft/50">/</span>
          <Link href={e.href} className="underline-offset-2 hover:text-[#0c2740] hover:underline">
            {e.label}
          </Link>
        </span>
      ))}
      <span className="mx-1.5 text-ink-soft/50">/</span>
      <span className="text-ink">{courant}</span>
    </nav>
  );
}

export function lppJsonLd({
  url,
  name,
  description,
  etapes,
  courant,
  terme,
  faq,
}: {
  url: string;
  name: string;
  description: string;
  etapes: Etape[];
  courant: string;
  terme?: { code: string; name: string };
  faq?: { q: string; a: string }[];
}) {
  const fil = [{ name: "Accueil", item: `${SITE}/preconia` }, ...etapes.map((e) => ({ name: e.label, item: `${SITE}${e.href}` })), { name: courant, item: url }];
  const graph: object[] = [
    {
      "@type": "MedicalWebPage",
      url,
      name,
      description,
      inLanguage: "fr",
      isPartOf: { "@type": "WebSite", name: "PRECONIA", url: SITE },
      audience: { "@type": "MedicalAudience", audienceType: "Professionnels de santé" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: fil.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, item: f.item })),
    },
  ];
  if (terme)
    graph.push({
      "@type": "DefinedTerm",
      termCode: terme.code,
      name: terme.name,
      inDefinedTermSet: { "@type": "DefinedTermSet", name: "LPP — Liste des produits et prestations remboursables", url: `${SITE}/aide-codage/lpp` },
    });
  if (faq?.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Pastille de code, copiée au clic (dans un conteneur CopieCodes). Classes CSS courtes
 *  (globals.css, « Pages LPP ») : une page de famille peut compter des centaines de lignes. */
export function BoutonCode({ code }: { code: string }) {
  return (
    <button type="button" data-copier={code} title="Copier le code" className="lpp-copie lpp-pastille">
      <span className="lpp-copie-code">{code}</span>
      <span className="lpp-copie-ok">✓ copié</span>
    </button>
  );
}

export function BadgeAp() {
  return (
    <span title="Prise en charge soumise à entente préalable de l'Assurance maladie" className="lpp-ap">
      Accord préalable
    </span>
  );
}

/** Déclinaisons par fabricant d'un code générique : marque + code copiable au clic. Balisage
 *  minimal (une famille peut en compter des centaines) : le code est un <b data-copier>. */
export function Fabricants({ gen, variantes }: { gen: CodeLpp; variantes: CodeLpp[] }) {
  return (
    <div className="mt-1.5">
      <div className="text-[11px] font-semibold text-ink-soft">
        {variantes.length} code{variantes.length > 1 ? "s" : ""} fabricant :
      </div>
      <ul className="lpp-fabs">
        {variantes.map((v) => (
          <li key={v.code} id={`c${v.code}`} title={v.label}>
            {marqueFabricant(v, gen)} <b data-copier={v.code}>{v.code}</b>
            {v.tarif !== gen.tarif && <i>{tarifTexte(v)}</i>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ligne d'un code : pastille copiable, désignation (lien si le code a sa page), accord
 *  préalable, tarif, et ses déclinaisons par fabricant le cas échéant. */
export function LigneCode({
  c,
  arbre,
  variantes,
  nbVariantes = 0,
}: {
  c: CodeLpp;
  arbre: ArbreLpp;
  variantes?: CodeLpp[];
  nbVariantes?: number;
}) {
  const gen = c.gen ? arbre.parCode.get(c.gen) : undefined;
  return (
    <li id={`c${c.code}`} className="lpp-ligne">
      <BoutonCode code={c.code} />
      <div className="lpp-libelle">
        {aSaPage(c) ? <Link href={`/aide-codage/lpp/${c.code}`}>{c.label}</Link> : c.label}
        {c.ap && <BadgeAp />}
        {gen && (
          <small>
            Code fabricant du générique <span className="font-mono">{gen.code}</span>
          </small>
        )}
        {variantes && variantes.length > 0 && <Fabricants gen={c} variantes={variantes} />}
        {!variantes?.length && nbVariantes > 0 && (
          <small>
            {aSaPage(c) ? (
              <Link href={`/aide-codage/lpp/${c.code}#fabricants`}>
                {nbVariantes} code{nbVariantes > 1 ? "s" : ""} fabricant →
              </Link>
            ) : (
              <>
                {nbVariantes} code{nbVariantes > 1 ? "s" : ""} fabricant (recherche par marque dans le moteur)
              </>
            )}
          </small>
        )}
      </div>
      <span className={c.devis ? "lpp-tarif lpp-devis" : "lpp-tarif"}>{tarifTexte(c)}</span>
    </li>
  );
}

/** Statistiques d'un ensemble de codes (intro des pages). */
export function statsCodes(codes: CodeLpp[]) {
  const tarifs = codes.filter((c) => !c.devis && c.tarif != null && c.tarif > 0).map((c) => c.tarif as number);
  return {
    total: codes.length,
    principaux: codes.filter((c) => !c.gen).length,
    fabricant: codes.filter((c) => c.gen).length,
    ap: codes.filter((c) => c.ap).length,
    devis: codes.filter((c) => c.devis).length,
    min: tarifs.length ? Math.min(...tarifs) : null,
    max: tarifs.length ? Math.max(...tarifs) : null,
  };
}

/** Codes d'une famille et de ses descendantes. */
export function codesDeFamille(arbre: ArbreLpp, path: string): CodeLpp[] {
  return arbre.codes.filter((c) => c.fam === path || c.fam.startsWith(path + "."));
}

/** Famille publiée la plus proche (réexport pratique pour les pages). */
export { famillePubliee };
