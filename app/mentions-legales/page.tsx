import type { Metadata } from "next";
import Link from "next/link";
import { Fiche, PageLegale, Section, lienTexte } from "@/components/preconia/PageLegale";
import { DEPOT_GITHUB, EDITEUR, HEBERGEUR, MESSAGERIE, NOM_EDITEUR } from "@/lib/editeur";

/* Mentions légales — loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique
   (LCEN), article 1-1 (créé par la loi n° 2024-449 du 21 mai 2024, dite SREN). Édition à titre non
   professionnel (II) : nom, dénomination et adresse de l'hébergeur (complétés de son téléphone, I, 4°),
   l'éditeur ayant communiqué ses éléments d'identification à l'hébergeur ; son nom et un contact sont
   publiés volontairement. Stockage de données traitées dans le cadre du service (I, 5°), droit de
   réponse (III). */

export const metadata: Metadata = {
  title: "Mentions légales — PRECONIA",
  description:
    "Mentions légales de PRECONIA (preconia.fr) : éditeur, directeur de la publication, hébergeur (OVH, France), propriété intellectuelle, responsabilité et droit de réponse.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <PageLegale
      surtitre="PRECONIA · Informations légales"
      titre="Mentions légales"
      chapo={
        <>
          Le site <b>preconia.fr</b> (« PRECONIA ») est un service gratuit d&apos;aide à la
          prescription, au codage et au calcul de scores destiné aux professionnels de santé. Ces
          mentions sont publiées en application de l&apos;article 1-1 de la loi n° 2004-575 du 21 juin
          2004 pour la confiance dans l&apos;économie numérique. Le traitement de vos données
          personnelles est décrit dans la page{" "}
          <Link href="/donnees-personnelles" className={lienTexte}>
            Données personnelles
          </Link>
          .
        </>
      }
    >
      <Section id="editeur" titre="1. Éditeur du site">
        <Fiche
          lignes={[
            ["Éditeur", NOM_EDITEUR],
            [
              "Courriel",
              <a key="m" href={`mailto:${EDITEUR.email}`} className={lienTexte}>
                {EDITEUR.email}
              </a>,
            ],
            [
              "Formulaire",
              <Link key="c" href="/contact" className={lienTexte}>
                preconia.fr/contact
              </Link>,
            ],
          ]}
        />
        <p>
          PRECONIA est édité à titre non professionnel, gratuit, sans publicité ni contrepartie
          commerciale. Conformément à l&apos;article 1-1, II de la loi pour la confiance dans
          l&apos;économie numérique, l&apos;éditeur a communiqué ses éléments d&apos;identification
          personnelle à l&apos;hébergeur mentionné ci-dessous.
        </p>
      </Section>

      <Section id="publication" titre="2. Directeur de la publication">
        <p>
          {NOM_EDITEUR}, joignable par le courriel ou le formulaire ci-dessus.
        </p>
      </Section>

      <Section id="hebergement" titre="3. Hébergement">
        <Fiche
          lignes={[
            ["Hébergeur", <>{HEBERGEUR.nom}, {HEBERGEUR.forme}, {HEBERGEUR.rcs}</>],
            ["Adresse", HEBERGEUR.adresse],
            ["Téléphone", HEBERGEUR.telephone],
            [
              "Site",
              <a key="o" href={HEBERGEUR.site} className={lienTexte} rel="noopener noreferrer">
                ovhcloud.com
              </a>,
            ],
            ["Centre de données", HEBERGEUR.centre],
          ]}
        />
        <p>
          Le site, ses journaux techniques et sa mesure d&apos;audience sont hébergés sur ce serveur, en
          France.
        </p>
        <p>
          <b className="text-ink">Stockage des messages de contact.</b> Les messages adressés à{" "}
          {EDITEUR.email} sont stockés par le service de messagerie {MESSAGERIE.service} :{" "}
          {MESSAGERIE.societe}, {MESSAGERIE.adresse}.
        </p>
      </Section>

      <Section id="propriete" titre="4. Propriété intellectuelle">
        <p>
          La conception, les textes, les illustrations, les logos et l&apos;organisation de PRECONIA
          sont la propriété de l&apos;éditeur. Le code source est consultable publiquement sur{" "}
          <a href={DEPOT_GITHUB} className={lienTexte} rel="noopener noreferrer">
            GitHub
          </a>{" "}
          à des fins de transparence et de vérification ; sa consultation ne vaut pas licence de
          réutilisation. Toute reproduction ou réutilisation, totale ou partielle, demande
          l&apos;accord préalable de l&apos;éditeur.
        </p>
        <p>
          Les nomenclatures et textes officiels repris par PRECONIA (LPP, CCAM, NGAP, CIM-10, CSAR,
          arrêtés publiés au Journal officiel) restent ceux de leurs auteurs et éditeurs —
          Assurance maladie, Agence technique de l&apos;information sur l&apos;hospitalisation (ATIH),
          Organisation mondiale de la santé, Légifrance — et sont cités avec leur source. Les échelles et
          scores restent la propriété de leurs auteurs ; leurs publications d&apos;origine sont citées
          sur chaque fiche.
        </p>
      </Section>

      <Section id="responsabilite" titre="5. Responsabilité">
        <p>
          PRECONIA est une <b className="text-ink">aide à la décision non opposable</b> destinée aux
          professionnels de santé. Il ne remplace ni l&apos;examen clinique, ni l&apos;évaluation
          pluridisciplinaire, ni l&apos;essai en conditions réelles, ni les textes officiels, qui seuls
          font foi. Malgré le soin apporté à sa mise à jour (voir{" "}
          <Link href="/conformite" className={lienTexte}>
            Conformité &amp; traçabilité
          </Link>
          ), des erreurs ou des retards de mise à jour restent possibles : merci de les signaler par la
          page{" "}
          <Link href="/contact" className={lienTexte}>
            contact
          </Link>
          .
        </p>
        <p>
          Les liens vers d&apos;autres sites (Légifrance, Assurance maladie, ATIH, éditeurs
          d&apos;échelles…) sont fournis à titre d&apos;information ; leurs contenus et leurs
          pratiques en matière de données relèvent de leurs éditeurs respectifs.
        </p>
      </Section>

      <Section id="droit-de-reponse" titre="6. Droit de réponse">
        <p>
          Toute personne nommée ou désignée sur PRECONIA dispose d&apos;un droit de réponse, sans
          préjudice des demandes de correction ou de suppression. La demande est adressée au directeur
          de la publication (coordonnées ci-dessus) dans les trois mois suivant la mise en ligne du
          contenu concerné (LCEN, art. 1-1, III).
        </p>
      </Section>

      <Section id="droit-applicable" titre="7. Droit applicable">
        <p>Les présentes mentions et l&apos;utilisation de PRECONIA sont régies par le droit français.</p>
      </Section>
    </PageLegale>
  );
}
