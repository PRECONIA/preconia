import type { Metadata } from "next";
import Link from "next/link";
import { AuteurDate, Breadcrumb, Carte, FaqVph, RelatedLinks, seoPageJsonLd } from "@/components/preconia/SeoPageChrome";
import { AUTEUR_JSONLD } from "@/components/preconia/SignatureEncart";
import { SiteHeader } from "@/components/preconia/SiteHeader";
import { devices, prescribers } from "@/lib/data";
import { AUTEUR_VPH, DOCUMENTS_VPH, MAJ_GUIDES_VPH, MAJ_GUIDES_VPH_FR, PALIER_COURT } from "@/lib/guidesVph";

/* Guide de référence « prescription d'un fauteuil roulant » : qui prescrit selon la catégorie et
   le mode, parcours d'évaluation et d'essais, documents officiels à remplir, achat ou location,
   remboursement, renouvellement. Le tableau par catégorie est généré depuis data/devices.json
   (même source que le parcours guidé). La page d'accueil vise « aide à la prescription » (l'outil),
   ce guide vise « prescription fauteuil roulant » (l'information) : chacun renvoie à l'autre. */

const URL = "https://preconia.fr/prescription-fauteuil-roulant";
const TITLE = "Prescription fauteuil roulant : qui prescrit, parcours, remboursement (2026)";
const DESCRIPTION =
  "Prescrire un fauteuil roulant depuis la réforme VPH : qui peut prescrire selon la catégorie (médecin, MPR, ergothérapeute, kinésithérapeute), parcours d'évaluation et d'essais, documents officiels à remplir en ligne, achat ou location, accord préalable et remboursement.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/prescription-fauteuil-roulant" },
  keywords: [
    "prescription fauteuil roulant",
    "prescrire un fauteuil roulant",
    "qui peut prescrire un fauteuil roulant",
    "prescription fauteuil roulant électrique",
    "médecin généraliste prescription fauteuil roulant",
    "ordonnance fauteuil roulant",
    "fiche de préconisation VPH",
    "remboursement fauteuil roulant",
  ],
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "PRECONIA", type: "article", locale: "fr_FR" },
};

const H2 = "text-lg font-semibold tracking-tight";
const H3 = "mt-5 text-[15px] font-semibold tracking-tight text-ink";
const P = "mt-2 text-justify text-sm leading-relaxed text-ink-soft hyphens-auto";
const UL = "mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft";
const lien = "font-semibold text-petrol underline-offset-2 hover:underline";

const sansRef = (s: string) => s.replace(/\s*\((arrêté|LCD, arrêté)[^)]*\)\s*$/, "").replace(/\s*\((arrêté|LCD, arrêté)[^)]*\)/, "");
const liste = (codes: string[]) => codes.join(", ");
const DAP_ACHAT = devices.filter((d) => d.dap).map((d) => d.code);
const DAP_LLD = ["FRMP", "FRMV", "FREP", "FREV"];
const LLD = devices.filter((d) => d.modes.includes("LLD")).map((d) => d.code);
const LCD = devices.filter((d) => d.modes.includes("LCD")).map((d) => d.code);
const PALIER = (p: string) => devices.filter((d) => d.presc === p).map((d) => d.code);

const FAQ: { q: string; a: string }[] = [
  {
    q: "Un médecin généraliste peut-il prescrire un fauteuil roulant ?",
    a: `Oui, dans trois cas. À l'achat, pour les catégories ouvertes à tout médecin ou ergothérapeute (${liste(PALIER("large"))}) — le FRM impose toutefois la fiche d'évaluation des besoins et la fiche de préconisation. En location courte durée d'un fauteuil manuel (FMP, FMPR, FRM). Et pour un renouvellement à l'identique (même catégorie, même modèle ou sa nouvelle version, même configuration), même si la première prescription relevait d'une équipe pluridisciplinaire. Les autres catégories demandent un prescripteur compétent ou une équipe pluridisciplinaire.`,
  },
  {
    q: "Un kinésithérapeute peut-il prescrire un fauteuil roulant ?",
    a: "Seulement en location courte durée d'un fauteuil manuel (FMP, FMPR ou FRM). Il peut en revanche faire partie de l'équipe pluridisciplinaire qui réalise l'évaluation des besoins pour les catégories complexes, aux côtés d'un médecin MPR ou titulaire d'un DU d'appareillage.",
  },
  {
    q: "Un ergothérapeute peut-il prescrire un fauteuil roulant ?",
    a: "Oui. L'ergothérapeute figure à chaque palier : catégories simples, catégories réservées au prescripteur compétent (FRMC, FRMA, FRMP) et, au sein d'une équipe pluridisciplinaire, catégories complexes. Il peut aussi prescrire une location courte durée de fauteuil manuel et un renouvellement à l'identique.",
  },
  {
    q: "Qui peut prescrire un fauteuil roulant électrique ?",
    a: `À l'achat ou en location longue durée, les fauteuils électriques (FRE, FREP, FREV) relèvent du palier le plus restreint : ${sansRef(prescribers.pluri).replace(/^Médecin/, "médecin")}. Un essai préalable vérifie l'aptitude à la conduite, attestée par un certificat, et une demande d'accord préalable est requise. En location courte durée, le FRE est prescrit par un médecin MPR, un médecin titulaire d'un DU d'appareillage ou un ergothérapeute exerçant au sein d'une équipe pluridisciplinaire, avec un certificat d'aptitude à la conduite transmis à la CPAM.`,
  },
  {
    q: "Le fauteuil roulant est-il remboursé intégralement ?",
    a: "Depuis le 1er décembre 2025, les fauteuils roulants inscrits à la nomenclature VPH bénéficient d'une prise en charge intégrale par l'Assurance maladie, à condition de respecter le parcours : pièces à transmettre et, selon la catégorie, demande d'accord préalable. Une option absente de la nomenclature peut être prise en charge sur devis, sous conditions strictes.",
  },
  {
    q: "Tous les combien peut-on renouveler un fauteuil roulant ?",
    a: "À l'achat, le renouvellement est possible tous les 5 ans (3 ans avant 16 ans). Le renouvellement à l'identique peut être prescrit par un médecin généraliste ou un ergothérapeute. Après une location, un délai de carence d'un an s'applique avant toute nouvelle prise en charge, sauf épisode de soin dans une indication différente objectivé par une nouvelle prescription.",
  },
  {
    q: "Faut-il une demande d'accord préalable ?",
    a: `Cela dépend de la catégorie et du mode. À l'achat : ${liste(DAP_ACHAT)}. En location longue durée : ${liste(DAP_LLD)}. En location courte durée : le FRE uniquement. Une adjonction prise en charge sur devis exige aussi un accord préalable.`,
  },
];

export default function PrescriptionFauteuilRoulant() {
  const jsonLd = seoPageJsonLd({
    url: URL,
    name: TITLE,
    description: DESCRIPTION,
    breadcrumb: "Prescription d'un fauteuil roulant",
    author: AUTEUR_JSONLD,
    dateModified: MAJ_GUIDES_VPH,
    faq: FAQ,
  });

  return (
    <>
      <SiteHeader />
      <main className="pg-cascade relative z-10 mx-auto max-w-[880px] px-5 pb-16 pt-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Breadcrumb current="Prescription d'un fauteuil roulant" />

        <header>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-petrol">
            ▸ Guide pratique · Réforme VPH 2025
          </div>
          <h1 className="mt-2 text-3xl font-bold leading-[1.1] tracking-tight">
            Prescription d&apos;un fauteuil roulant : qui prescrit, quel parcours, quel remboursement
          </h1>
          <AuteurDate nom={AUTEUR_VPH.nom} qualite={AUTEUR_VPH.qualite} date={MAJ_GUIDES_VPH_FR} />
          <p className={P} lang="fr">
            Depuis le 1er décembre 2025, la{" "}
            <Link href="/nomenclature-vph-2025" className={lien}>
              nomenclature VPH 2025
            </Link>{" "}
            (arrêté du 6 février 2025) encadre la <b>prescription des fauteuils roulants</b>{" "}et des autres
            véhicules pour personnes handicapées : le prescripteur habilité, le parcours d&apos;évaluation et
            d&apos;essais et les pièces à transmettre varient selon la catégorie du fauteuil et le mode de prise en
            charge. Ce guide reprend ces règles, catégorie par catégorie, et donne accès aux documents officiels à
            remplir en ligne. Pour un patient donné, l&apos;
            <Link href="/preconia" className={lien}>
              aide à la prescription PRECONIA
            </Link>{" "}
            applique ces règles automatiquement.
          </p>
        </header>

        {/* en bref */}
        <div className="mt-5 rounded-2xl border border-petrol/25 bg-petrol-tint/35 px-5 py-4">
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-petrol">En bref</div>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-ink">
            <li>
              <b>Qui prescrit</b>{" "}: trois paliers selon la catégorie — tout médecin ou ergothérapeute, prescripteur
              compétent, ou équipe pluridisciplinaire.
            </li>
            <li>
              <b>Parcours</b>{" "}: évaluation des besoins, fiche de préconisation, essais, puis prescription définitive,
              pour les fauteuils modulaires, électriques, poussettes évolutives, cycles et scooters.
            </li>
            <li>
              <b>Mode</b>{" "}: achat (besoin de plus de 6 mois), location longue durée ({liste(LLD)}) ou location
              courte durée (moins de 3 mois : {liste(LCD)}).
            </li>
            <li>
              <b>Remboursement</b>{" "}: prise en charge intégrale, sous réserve des pièces à transmettre et, selon la
              catégorie, d&apos;un accord préalable.
            </li>
          </ul>
        </div>

        <Carte>
          <h2 className={H2}>Qui peut prescrire un fauteuil roulant ?</h2>
          <p className={P} lang="fr">
            Le palier de prescription dépend de la catégorie de fauteuil. À l&apos;achat et en location longue durée :
          </p>
          <ul className={UL}>
            <li>
              <b className="text-ink">Tout médecin ou ergothérapeute</b>{" "}— {liste(PALIER("large"))}.
            </li>
            <li>
              <b className="text-ink">Prescripteur compétent</b>{" "}— {liste(PALIER("spe"))} : {sansRef(prescribers.spe).replace(/^Médecin/, "médecin")}.
            </li>
            <li>
              <b className="text-ink">Équipe pluridisciplinaire</b>{" "}— {liste(PALIER("pluri"))} :{" "}
              {sansRef(prescribers.pluri).replace(/^Médecin/, "médecin")}. L&apos;équipe qui évalue les besoins réunit
              au minimum un médecin MPR ou titulaire d&apos;un DU d&apos;appareillage et un ergothérapeute ou un
              kinésithérapeute ayant une pratique des VPH, indépendants des fabricants, distributeurs et prestataires.
            </li>
          </ul>

          <div className="mt-4 overflow-x-auto rounded-xl border border-line-soft bg-white/70">
            <table className="w-full min-w-[640px] text-left text-[12.5px]">
              <caption className="sr-only">Prescripteur, fiches, accord préalable et modes par catégorie de fauteuil roulant</caption>
              <thead className="bg-petrol-tint/50 text-[11px] uppercase tracking-[0.08em] text-petrol-deep">
                <tr>
                  <th scope="col" className="px-3 py-2">Catégorie</th>
                  <th scope="col" className="px-3 py-2">Prescripteur (achat, LLD)</th>
                  <th scope="col" className="px-3 py-2">Fiches d&apos;évaluation et de préconisation</th>
                  <th scope="col" className="px-3 py-2">Accord préalable (achat)</th>
                  <th scope="col" className="px-3 py-2">Modes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {devices.map((d) => (
                  <tr key={d.code}>
                    <th scope="row" className="px-3 py-1.5 font-normal">
                      <span className="font-mono font-semibold text-petrol-deep">{d.code}</span>{" "}
                      <span className="text-ink-soft">{d.name}</span>
                    </th>
                    <td className="px-3 py-1.5 text-ink">{PALIER_COURT[d.presc]}</td>
                    <td className="px-3 py-1.5 text-ink-soft">
                      {d.fiche ? (d.eval === "equipe" ? "Oui — équipe pluridisciplinaire" : "Oui — prescripteur") : "Non"}
                    </td>
                    <td className="px-3 py-1.5 text-ink-soft">{d.dap ? "Oui" : "Non"}</td>
                    <td className="px-3 py-1.5 text-ink-soft">
                      {d.modes.map((m) => (m === "ACHAT" ? "Achat" : m)).join(" · ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-soft/80">
            LCD : location courte durée · LLD : location longue durée. Source : arrêté du 6 février 2025, données
            vérifiées contre la base de l&apos;Assurance maladie.
          </p>

          <h3 className={H3}>Location courte durée et renouvellement à l&apos;identique</h3>
          <ul className={UL}>
            <li>
              <b className="text-ink">Location courte durée d&apos;un fauteuil manuel</b>{" "}(FMP, FMPR, FRM) :{" "}
              médecin, ergothérapeute ou kinésithérapeute.
            </li>
            <li>
              <b className="text-ink">Location courte durée d&apos;un fauteuil électrique</b>{" "}(FRE) : médecin MPR,
              médecin titulaire d&apos;un DU d&apos;appareillage ou ergothérapeute exerçant au sein d&apos;une équipe
              pluridisciplinaire ; essai préalable et certificat d&apos;aptitude à la conduite transmis à la CPAM, avec
              demande d&apos;accord préalable.
            </li>
            <li>
              <b className="text-ink">Renouvellement à l&apos;identique</b>{" "}: médecin généraliste ou ergothérapeute,
              même si la première prescription relevait d&apos;une équipe pluridisciplinaire, à condition de reprendre
              la même catégorie, le même modèle (ou sa nouvelle version) et la même configuration.
            </li>
          </ul>
        </Carte>

        <Carte>
          <h2 className={H2}>Le parcours de prescription, étape par étape</h2>
          <p className={P} lang="fr">
            Pour les fauteuils modulaires et électriques, les poussettes évolutives, les cycles et les scooters, à
            l&apos;achat comme en location longue durée. Les FMP, FMPR, poussettes standards et bases roulantes
            relèvent d&apos;une prescription simple, sans fiche.
          </p>
          <ol className="mt-3 space-y-3">
            {[
              {
                t: "Évaluation des besoins",
                d: (
                  <>
                    Selon quatre critères (facteurs personnels, usage et activités, environnement, situation de santé),
                    avec <b>prise de mesures</b>{" "}obligatoire. Elle est réalisée par le prescripteur ou, pour les
                    catégories complexes, par l&apos;équipe pluridisciplinaire, et consignée dans la{" "}
                    <Link href="/fiche-evaluation-des-besoins-vph" className={lien}>
                      fiche d&apos;évaluation des besoins
                    </Link>
                    .
                  </>
                ),
              },
              {
                t: "Fiche de préconisation",
                d: (
                  <>
                    Rédigée sur la base de l&apos;évaluation : catégorie retenue, caractéristiques, mesures, adjonctions
                    et produits d&apos;aide à la posture. La{" "}
                    <Link href="/fiche-de-preconisation-vph" className={lien}>
                      fiche de préconisation
                    </Link>{" "}
                    est transmise au distributeur pour le choix des fauteuils à essayer.
                  </>
                ),
              },
              {
                t: "Essais",
                d: (
                  <>
                    Le distributeur propose 4 modèles conformes ; le patient en essaie au moins 2, réglés, puis, pour
                    les catégories modulaires, le fauteuil pré-choisi pendant 7 jours en conditions réelles (48 heures
                    minimum à sa demande expresse). L&apos;essai est consigné dans le{" "}
                    <Link href="/certificat-validation-essai-vph" className={lien}>
                      certificat de validation d&apos;essai
                    </Link>
                    . Pour un fauteuil électrique ou un scooter, un essai préalable en présence d&apos;une équipe
                    pluridisciplinaire vérifie d&apos;abord l&apos;aptitude à la conduite, attestée par un certificat.
                  </>
                ),
              },
              {
                t: "Prescription définitive",
                d: <>Établie après la phase d&apos;essai, lors d&apos;une consultation post-évaluation.</>,
              },
              {
                t: "Accord préalable et délivrance",
                d: (
                  <>
                    Demande d&apos;accord préalable au service médical de l&apos;Assurance maladie lorsque la catégorie
                    l&apos;exige, transmission des pièces, puis mise à disposition du fauteuil par le distributeur.
                  </>
                ),
              },
            ].map((e, i) => (
              <li key={e.t} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-petrol font-mono text-[13px] font-bold text-white">
                  {i + 1}
                </span>
                <div className="min-w-0 text-sm leading-relaxed text-ink-soft">
                  <b className="text-ink">{e.t}</b>
                  <div className="mt-0.5 text-justify hyphens-auto" lang="fr">
                    {e.d}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className={P} lang="fr">
            En location courte durée, le parcours est allégé : essai comparatif sans fiche d&apos;évaluation ni de
            préconisation, avec une dérogation d&apos;urgence possible pour les fauteuils non modulaires sur mention
            explicite de l&apos;ordonnance.
          </p>
        </Carte>

        <Carte>
          <h2 id="documents" className={`${H2} scroll-mt-44`}>
            Les documents officiels à remplir en ligne
          </h2>
          <p className={P} lang="fr">
            Les modèles officiels, à l&apos;identique, avec des champs de saisie ajoutés : ils se remplissent dans le
            navigateur, en parallèle du parcours, puis s&apos;impriment. L&apos;identité du patient et du prescripteur
            se complète à la main.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {DOCUMENTS_VPH.map((doc) => (
              <Link
                key={doc.slug}
                href={`/${doc.slug}`}
                className="group rounded-xl border border-petrol/25 bg-white/80 p-4 transition-colors hover:border-petrol"
              >
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-petrol">{doc.etape}</div>
                <div className="mt-1 text-sm font-semibold text-ink group-hover:text-petrol-deep">
                  {doc.court} <span className="text-petrol">→</span>
                </div>
                <div className="mt-1 text-[12px] leading-relaxed text-ink-soft">À remplir en ligne : mode d&apos;emploi et règles.</div>
              </Link>
            ))}
          </div>
        </Carte>

        <Carte>
          <h2 className={H2}>Achat, location courte ou longue durée</h2>
          <ul className={UL}>
            <li>
              <b className="text-ink">Achat</b>{" "}: incapacité permanente ou de longue durée (plus de 6 mois) ;
              renouvellement possible tous les 5 ans (3 ans avant 16 ans).
            </li>
            <li>
              <b className="text-ink">Location longue durée</b>{" "}({liste(LLD)}) : forfait trimestriel qui couvre
              pendant 5 ans le fauteuil, sa maintenance, ses réparations et son changement éventuel au sein de la
              catégorie ; demande d&apos;accord préalable pour {liste(DAP_LLD)}.
            </li>
            <li>
              <b className="text-ink">Location courte durée</b>{" "}({liste(LCD)}) : incapacité temporaire estimée à
              moins de 3 mois ; forfait hebdomadaire, réduit à partir de la 14e semaine, limité à 26 semaines
              consécutives par année glissante, avec option d&apos;achat au terme sur décision du prescripteur. Les
              adjonctions sont incluses dans le forfait.
            </li>
          </ul>
          <p className={P} lang="fr">
            Après le dernier forfait de location, un <b>délai de carence</b>{" "}d&apos;un an s&apos;applique avant
            toute nouvelle prise en charge, sauf épisode de soin dans une indication différente objectivé par une
            nouvelle prescription.
          </p>
        </Carte>

        <Carte>
          <h2 className={H2}>Remboursement : pièces à transmettre et accord préalable</h2>
          <p className={P} lang="fr">
            Pour les catégories soumises au parcours, le remboursement est conditionné à la transmission de{" "}
            <b>cinq pièces</b>{" "}: la fiche d&apos;évaluation des besoins, la fiche de préconisation, le certificat
            de validation d&apos;essai, le bon de commande ou le devis du distributeur, et la prescription définitive.
          </p>
          <p className={P} lang="fr">
            <b>Demande d&apos;accord préalable</b>{" "}: à l&apos;achat pour {liste(DAP_ACHAT)} ; en location longue
            durée pour {liste(DAP_LLD)} ; en location courte durée pour le FRE. Une adjonction absente de la
            nomenclature peut être prise en charge sur devis, pour les fauteuils modulaires et sportifs, avec accord
            préalable, mention manuscrite du prescripteur, essai en conditions réelles et confirmation écrite du
            patient.
          </p>
          <p className={P} lang="fr">
            Outre le fauteuil et ses adjonctions, la nomenclature prévoit des forfaits de positionnement (PAP A et
            B), de mise à disposition, de livraison sur prescription et de réparation : le{" "}
            <Link href="/preconia" className={lien}>
              parcours guidé
            </Link>{" "}
            les calcule avec leurs codes LPP.
          </p>
        </Carte>

        <FaqVph faq={FAQ} titre="Questions fréquentes sur la prescription d'un fauteuil roulant" />

        <div className="mt-5 rounded-2xl border border-petrol/30 bg-petrol-tint/40 p-5">
          <div className="text-[15px] font-semibold text-petrol-deep">Préparer une prescription avec PRECONIA</div>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Outil gratuit d&apos;aide à la prescription des fauteuils roulants : du profil fonctionnel à la catégorie
            LPPR, au prescripteur habilité, aux adjonctions et forfaits avec leurs codes LPP, jusqu&apos;à une fiche
            récapitulative exportable en PDF. Aucune donnée patient n&apos;est enregistrée.
          </p>
          <Link
            href="/preconia"
            className="pc-btn-primary mt-3 inline-flex items-center rounded-xl px-4 py-2 text-[13px] font-semibold text-white"
          >
            Ouvrir l&apos;aide à la prescription ↗
          </Link>
        </div>

        <RelatedLinks
          links={[
            {
              href: "/nomenclature-vph-2025",
              title: "Nomenclature VPH 2025",
              desc: "La réforme du remboursement des fauteuils roulants : catégories, modes, forfaits et dispositions transitoires.",
            },
            {
              href: "/preconia",
              title: "Aide à la prescription des fauteuils roulants",
              desc: "Parcours guidé, recherche dans la nomenclature LPPR, évaluation de cumul et fiche récapitulative.",
            },
          ]}
        />

        <p className="mt-6 text-[11px] leading-relaxed text-ink-soft/70" lang="fr">
          Rédigé par {AUTEUR_VPH.nom}, {AUTEUR_VPH.qualite.charAt(0).toLowerCase() + AUTEUR_VPH.qualite.slice(1)}.
          Contenu informatif à destination des professionnels de santé, adossé à l&apos;arrêté du 6 février 2025 ;
          aide à la décision non opposable — seuls les textes officiels font foi.
        </p>
      </main>
    </>
  );
}
